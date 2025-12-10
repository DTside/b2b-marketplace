import Link from 'next/link'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { deleteProduct } from './actions' // Импортируем экшен удаления (создадим ниже)

export default async function ProductsListPage() {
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

  // ВАЖНО: Фильтруем товары строго по supplier_id = моя организация
  const { data: products, error } = await supabase
    .from('products')
    .select('id, name, sku, base_price, created_at')
    .eq('supplier_id', profile.organization_id) // <--- ВОТ ЭТОГО НЕ ХВАТАЛО
    .order('created_at', { ascending: false })

  return (
    <div className="p-8 max-w-5xl mx-auto min-h-screen bg-slate-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-900">Мои Товары ({products?.length || 0})</h1>
        <Link 
          href="/dashboard/products/new" 
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          + Добавить товар
        </Link>
      </div>

      {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg">Ошибка: {error.message}</div>}

      <div className="bg-white shadow border border-slate-200 rounded-xl overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Название</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Артикул</th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">Базовая цена</th>
              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {products?.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                  {product.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono">
                  {product.sku}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold">
                  {Number(product.base_price).toLocaleString()} ₴
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium flex justify-end gap-3">
                  {/* Кнопка Редактировать */}
                  <Link 
                    href={`/dashboard/products/${product.id}`}
                    className="text-blue-600 hover:text-blue-900 border border-blue-200 hover:bg-blue-50 px-3 py-1 rounded"
                  >
                    Изменить
                  </Link>

                  {/* Кнопка Удалить */}
                  <form action={deleteProduct.bind(null, product.id)}>
                    <button 
                      className="text-red-600 hover:text-red-900 border border-red-200 hover:bg-red-50 px-3 py-1 rounded"
                      // Простой JS confirm не работает в form action напрямую красиво, но для MVP пойдет
                    >
                      Удалить
                    </button>
                  </form>
                </td>
              </tr>
            ))}
            {products?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                  У вас пока нет товаров.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}