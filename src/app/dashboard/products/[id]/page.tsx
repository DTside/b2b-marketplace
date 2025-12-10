// src/app/dashboard/products/[id]/page.tsx
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { updateProduct } from '../actions' // Импорт из папки выше
import Link from 'next/link'

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()

  // Получаем товар, чтобы заполнить форму
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .eq('supplier_id', profile?.organization_id) // Защита: редактируем только свои
    .single()

  if (!product) return <div className="p-8">Товар не найден или у вас нет прав.</div>

  return (
    <div className="p-8 max-w-2xl mx-auto min-h-screen bg-slate-50">
      <div className="mb-6">
         <Link href="/dashboard/products" className="text-sm text-slate-500 hover:underline">← Назад к списку</Link>
         <h1 className="text-3xl font-bold mt-2 text-slate-900">Редактировать товар</h1>
      </div>

      <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
        <form action={updateProduct.bind(null, product.id)} className="flex flex-col gap-6">
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Название товара</label>
            <input 
              name="name" 
              defaultValue={product.name}
              type="text" 
              required 
              className="w-full px-4 py-2 rounded-lg border border-slate-300 font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Артикул (SKU) — Нельзя менять</label>
            <input 
              value={product.sku}
              disabled
              className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Базовая цена (UAH)</label>
            <input 
              name="price" 
              defaultValue={product.base_price}
              type="number" 
              step="0.01"
              required 
              className="w-full px-4 py-2 rounded-lg border border-slate-300 text-lg font-bold"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Остаток на складе (шт)</label>
            <input 
              name="stock" 
              defaultValue={product.stock_qty || 0}
              type="number" 
              min="0"
              required 
              className="w-full px-4 py-2 rounded-lg border border-slate-300 font-medium"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Описание</label>
            <textarea 
              name="description" 
              defaultValue={product.description || ''}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="pt-4 flex gap-4">
             <button className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
               Сохранить изменения
             </button>
             <Link href="/dashboard/products" className="px-6 py-3 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700">
               Отмена
             </Link>
          </div>
        </form>
      </div>
    </div>
  )
}