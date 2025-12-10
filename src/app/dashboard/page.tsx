import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import SalesChart from '@/components/SalesChart'

export default async function DashboardHome() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
  if (!profile?.organization_id) redirect('/onboarding')

  // 1. Загружаем подтвержденные заказы за последние 30 дней
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { data: orders } = await supabase
    .from('orders')
    .select('created_at, total_amount')
    .eq('supplier_organization_id', profile.organization_id)
    .eq('status', 'confirmed') // Считаем только реальные деньги
    .gte('created_at', thirtyDaysAgo.toISOString())
    .order('created_at', { ascending: true })

  // 2. Агрегируем данные по дням (JS)
  // Превращаем список заказов в структуру: { "10.12": 5000, "11.12": 12000 }
  const salesMap: Record<string, number> = {}

  orders?.forEach((order) => {
    const date = new Date(order.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'numeric' }) // "10.12"
    salesMap[date] = (salesMap[date] || 0) + Number(order.total_amount)
  })

  // Превращаем обратно в массив для графика
  const chartData = Object.keys(salesMap).map((date) => ({
    date,
    amount: salesMap[date]
  }))

  // 3. Считаем общую выручку
  const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total_amount), 0) || 0

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen bg-slate-50">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Обзор бизнеса</h1>
      <p className="text-slate-500 mb-8">Статистика за последние 30 дней</p>

      {/* KPI Карточки */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="text-sm text-slate-500 font-medium mb-1">Общая выручка</div>
          <div className="text-3xl font-bold text-green-600">{totalRevenue.toLocaleString()} ₴</div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="text-sm text-slate-500 font-medium mb-1">Всего заказов</div>
          <div className="text-3xl font-bold text-blue-600">{orders?.length || 0}</div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex flex-col justify-center items-start">
           <Link href="/dashboard/orders" className="text-blue-600 hover:underline font-medium">
             Перейти к заказам →
           </Link>
           <Link href="/dashboard/products" className="text-blue-600 hover:underline font-medium mt-2">
             Управление товарами →
           </Link>
        </div>
      </div>

      {/* График */}
      <SalesChart data={chartData} />
    </div>
  )
}