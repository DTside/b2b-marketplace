// src/app/orders/page.tsx
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import DownloadInvoiceBtn from '@/components/DownloadInvoiceBtn'

export default async function OrdersPage() {
  // Добавляем await
  const cookieStore = await cookies()
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('organization_id')
    .eq('id', user.id)
    .single()

  if (!profile?.organization_id) redirect('/onboarding')

  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id, 
      created_at, 
      total_amount, 
      status,
      supplier:organizations!supplier_organization_id (name, inn),
      buyer:organizations!buyer_organization_id (name, inn),
      items:order_items (
        quantity,
        price_at_purchase,
        product:products (name, sku)
      )
    `)
    .eq('buyer_organization_id', profile.organization_id)
    .order('created_at', { ascending: false })

  if (error) console.error(error)

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'new': return 'bg-blue-100 text-blue-800'
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
      switch(status) {
        case 'new': return 'На согласовании'
        case 'confirmed': return 'Подтвержден'
        case 'rejected': return 'Отклонен'
        default: return status
      }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-slate-900">История Заказов</h1>
            <Link href="/" className="text-blue-600 hover:underline">← Назад в каталог</Link>
        </div>

        <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Дата</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Поставщик</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Сумма</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Статус</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Документы</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders?.map((order: any) => (
                <tr key={order.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {order.supplier?.name || 'Неизвестно'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-900">
                    {Number(order.total_amount).toLocaleString()} ₴
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {order.status === 'confirmed' && (
                       <DownloadInvoiceBtn order={order} />
                    )}
                  </td>
                </tr>
              ))}
              {orders?.length === 0 && (
                <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">Вы еще ничего не заказывали.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  )
}