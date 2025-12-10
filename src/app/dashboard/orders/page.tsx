// src/app/dashboard/orders/page.tsx
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { updateOrderStatus } from './actions'
import DownloadInvoiceBtn from '@/components/DownloadInvoiceBtn'

export default async function SupplierOrdersPage() {
  // Добавляем await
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

  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      *,
      supplier:organizations!supplier_organization_id (name, inn),
      buyer:organizations!buyer_organization_id (name, inn),
      items:order_items (
        quantity,
        price_at_purchase,
        product:products (name, sku)
      )
    `)
    .eq('supplier_organization_id', profile.organization_id)
    .order('created_at', { ascending: false })

  if (error) console.error(error)

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen bg-slate-50">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Входящие Заказы (Sales)</h1>

      <div className="space-y-6">
        {orders?.map((order: any) => (
          <div key={order.id} className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 flex justify-between items-center border-b border-gray-100">
              <div>
                <span className="font-bold text-gray-700">Заказ от {new Date(order.created_at).toLocaleDateString()}</span>
                <div className="text-sm text-gray-500">Покупатель: {order.buyer?.name} (ИНН: {order.buyer?.inn})</div>
              </div>
              <div className="flex items-center gap-4">
                 <span className="font-bold text-xl">{Number(order.total_amount).toLocaleString()} ₴</span>
                 <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase
                    ${order.status === 'new' ? 'bg-blue-100 text-blue-800' : 
                      order.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
                 `}>
                    {order.status}
                 </span>
              </div>
            </div>

            <div className="p-6">
              <table className="min-w-full text-sm mb-4">
                <thead>
                   <tr className="text-left text-gray-400 border-b">
                     <th className="pb-2">Товар</th>
                     <th className="pb-2">SKU</th>
                     <th className="pb-2">Кол-во</th>
                     <th className="pb-2">Цена</th>
                   </tr>
                </thead>
                <tbody>
                  {order.items.map((item: any) => (
                    <tr key={item.product.sku} className="border-b border-gray-50 last:border-0">
                      <td className="py-2 font-medium">{item.product.name}</td>
                      <td className="py-2 text-gray-500">{item.product.sku}</td>
                      <td className="py-2">{item.quantity} шт</td>
                      <td className="py-2">{item.price_at_purchase} ₴</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-gray-100 items-center">
                <DownloadInvoiceBtn order={order} />

                {order.status === 'new' && (
                  <>
                    <form action={updateOrderStatus.bind(null, order.id, 'rejected')}>
                        <button className="px-4 py-2 text-red-600 hover:bg-red-50 rounded font-medium transition">
                        Отклонить
                        </button>
                    </form>
                    <form action={updateOrderStatus.bind(null, order.id, 'confirmed')}>
                        <button className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium shadow-sm transition">
                        Подтвердить заказ
                        </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {orders?.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            У вас пока нет входящих заказов.
          </div>
        )}
      </div>
    </div>
  )
}