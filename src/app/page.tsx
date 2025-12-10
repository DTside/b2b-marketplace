import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCatalogForUser } from '@/utils/pricing'
import ProductCard from '@/components/ProductCard'
import SearchInput from '@/components/SearchInput'
// Додали іконки для статистики
import { LayoutDashboard, Package, ShoppingCart, FileText, LogOut, ArrowRight, Store, Settings, TrendingUp, Clock } from 'lucide-react'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch { }
        }
      }
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  let catalog: any[] = []
  let myOrgId = null
  // Дані для статистики (заглушки для візуалу, пізніше можна підтягнути реальні)
  const stats = { activeRfp: 0, pendingOrders: 0 }

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', user.id)
      .single()

    myOrgId = profile?.organization_id

    if (myOrgId) {
      catalog = await getCatalogForUser(supabase, myOrgId, q)
      
      // Отримуємо реальну статистику для покупця
      const { count: rfpCount } = await supabase.from('rfp_requests').select('*', { count: 'exact', head: true }).eq('buyer_organization_id', myOrgId).eq('status', 'open')
      const { count: orderCount } = await supabase.from('orders').select('*', { count: 'exact', head: true }).eq('buyer_organization_id', myOrgId).eq('status', 'new')
      stats.activeRfp = rfpCount || 0
      stats.pendingOrders = orderCount || 0

    } else {
      redirect('/onboarding')
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Навігація */}
      <nav className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm px-6 py-4 flex justify-between items-center shadow-sm">
        
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="h-9 w-9 bg-gradient-to-br from-slate-900 to-slate-700 rounded-xl flex items-center justify-center text-white shadow-md">
            <Store size={20} />
          </div>
          <h1 className="text-xl font-bold text-slate-900 hidden sm:block tracking-tight">
            B2B Portal
          </h1>
        </Link>

        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 font-medium hidden lg:inline bg-slate-100 px-3 py-1 rounded-full">{user.email}</span>

            {/* Меню Постачальника */}
            <div className="flex items-center gap-1 border-r border-slate-200 pr-4 mr-2">
                <Link href="/dashboard" className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Дашборд постачальника">
                  <LayoutDashboard size={22} strokeWidth={1.5} />
                </Link>
                <Link href="/dashboard/products" className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Товари">
                  <Package size={22} strokeWidth={1.5} />
                </Link>
                <Link href="/dashboard/orders" className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Продажі">
                  <ShoppingCart size={22} strokeWidth={1.5} />
                </Link>
                <Link href="/dashboard/settings" className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition" title="Налаштування компанії">
                   <Settings size={22} strokeWidth={1.5} />
                </Link>
            </div>

            {/* Меню Покупця (з текстом для ясності) */}
             <div className="flex items-center gap-2">
                <Link href="/rfp" className="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-blue-600 bg-white border border-slate-200 hover:border-blue-300 px-4 py-2 rounded-lg transition shadow-sm">
                   <FileText size={18} strokeWidth={2} className="text-blue-500" />
                   <span className="hidden md:inline">Тендери</span>
                </Link>

                <Link href="/orders" className="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-blue-600 bg-white border border-slate-200 hover:border-blue-300 px-4 py-2 rounded-lg transition shadow-sm">
                   <Package size={18} strokeWidth={2} className="text-blue-500" />
                   <span className="hidden md:inline">Мої закупівлі</span>
                </Link>
             </div>


            <form action={async () => {
              'use server'
              const cookieStore = await cookies()
              const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
                cookies: {
                  getAll() { return cookieStore.getAll() },
                  setAll(c) { try { c.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } catch { } }
                }
              })
              await supabase.auth.signOut()
              redirect('/login')
            }}>
              <button className="flex items-center gap-2 text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg text-sm transition font-medium ml-2" title="Вийти">
                <LogOut size={20} strokeWidth={1.5} />
              </button>
            </form>
          </div>
        ) : (
          <Link href="/login" className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-xl text-sm font-bold transition flex items-center gap-2 shadow-lg shadow-slate-200/50">
            Увійти в кабінет <ArrowRight size={18} />
          </Link>
        )}
      </nav>

      <div className="max-w-7xl mx-auto p-8">
        {!user ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <h2 className="text-5xl font-black mb-6 text-slate-900 tracking-tight leading-tight">
              Ваш надійний <span className="text-blue-600">B2B</span> партнер
            </h2>
            <p className="text-slate-500 max-w-xl text-xl mb-10 leading-relaxed">
              Єдина платформа для управління корпоративними закупівлями, проведення тендерів та роботи з постачальниками.
            </p>
            <Link href="/login" className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-500/30 hover:scale-105 active:scale-95">
               Почати роботу зараз
            </Link>
          </div>
        ) : (
          <div>
            {/* --- НОВИЙ БЛОК: Статистика Покупця --- */}
            <div className="mb-10">
               <h2 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">Вітаємо, колего! 👋</h2>
               <p className="text-slate-500 mb-6">Огляд вашої закупівельної діяльності.</p>
               
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Картка 1: Тендери */}
                  <Link href="/rfp" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition group">
                     <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition">
                           <TrendingUp size={24} />
                        </div>
                        <span className="flex h-3 w-3 relative">
                          {stats.activeRfp > 0 && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>}
                          <span className={`relative inline-flex rounded-full h-3 w-3 ${stats.activeRfp > 0 ? 'bg-blue-500' : 'bg-slate-300'}`}></span>
                        </span>
                     </div>
                     <div className="text-3xl font-black text-slate-900 mb-1">{stats.activeRfp}</div>
                     <div className="text-sm font-bold text-slate-500 group-hover:text-blue-600 transition">Активні тендери →</div>
                  </Link>

                  {/* Картка 2: Замовлення в обробці */}
                  <Link href="/orders" className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition group">
                     <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl group-hover:bg-amber-500 group-hover:text-white transition">
                           <Clock size={24} />
                        </div>
                     </div>
                     <div className="text-3xl font-black text-slate-900 mb-1">{stats.pendingOrders}</div>
                     <div className="text-sm font-bold text-slate-500 group-hover:text-amber-600 transition">Замовлення на узгодженні →</div>
                  </Link>

                  {/* Картка 3: Всього товарів */}
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-2xl border border-slate-800 shadow-sm text-white">
                     <div className="flex justify-between items-start mb-4">
                        <div className="p-3 bg-white/10 rounded-xl">
                           <Store size={24} className="text-white" />
                        </div>
                     </div>
                     <div className="text-3xl font-black mb-1">{catalog.length}</div>
                     <div className="text-sm font-medium text-slate-300">Доступних позицій у каталозі</div>
                  </div>
               </div>
            </div>
            {/* -------------------------------------- */}

            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 border-t border-slate-100 pt-8">
              <div>
                 <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Каталог товарів</h2>
                 <p className="text-slate-500 text-sm mt-1 font-medium">
                    {q ? `Результати пошуку: "${q}"` : 'Всі доступні позиції від постачальників'}
                 </p>
              </div>
              <SearchInput />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {catalog.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {catalog.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 bg-white/50 backdrop-blur-sm rounded-3xl border-2 border-dashed border-slate-200 text-center">
                <div className="bg-slate-100 p-5 rounded-full mb-6">
                   <Package size={40} className="text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Нічого не знайдено</h3>
                <p className="text-slate-500 mb-8 max-w-md mx-auto">На жаль, за вашим запитом товарів не знайдено. Спробуйте змінити параметри пошуку.</p>
                {q ? (
                  <Link href="/" className="bg-slate-900 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-800 transition shadow-md">
                    Скинути пошук
                  </Link>
                ) : (
                  <p className="text-sm text-slate-400 bg-slate-100 px-4 py-2 rounded-full">Чекаємо, поки постачальники додадуть товари.</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}