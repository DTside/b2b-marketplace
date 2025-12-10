import { createProduct } from './actions'
import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react' // Импорт иконки

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="p-8 max-w-2xl mx-auto min-h-screen bg-slate-50">
      
      {/* --- КНОПКА НАЗАД --- */}
      <div className="mb-6">
        <Link 
          href="/dashboard/products" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition font-medium"
        >
          <ArrowLeft size={20} />
          Назад до списку товарів
        </Link>
      </div>
      {/* ------------------- */}

      <h1 className="text-3xl font-bold mb-6 text-slate-900">Додати новий товар</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      <form action={createProduct} className="flex flex-col gap-5 bg-white p-8 rounded-xl shadow border border-slate-200">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Назва товару</label>
          <input name="name" type="text" required className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Артикул (SKU)</label>
          <input name="sku" type="text" required className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Опис</label>
          <textarea name="description" rows={4} className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" />
        </div>

        <button type="submit" className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition shadow-md">
          Зберегти товар
        </button>
      </form>
    </div>
  )
}