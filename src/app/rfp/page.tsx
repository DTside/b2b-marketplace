import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import Link from 'next/link'

export default async function RfpListPage() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )

  // 1. Получаем текущего пользователя и его организацию
  const { data: { user } } = await supabase.auth.getUser()
  let myOrgId = null

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('organization_id')
      .eq('id', user.id)
      .single()
    myOrgId = profile?.organization_id
  }

  // 2. Получаем тендеры
  const { data: requests } = await supabase
    .from('rfp_requests')
    .select('*, buyer:organizations!buyer_organization_id(name)')
    .eq('status', 'open')
    .order('created_at', { ascending: false })

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-5xl mx-auto">
        
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Биржа Запросов (RFP)</h1>
            <p className="text-slate-500 mt-1">Открытые заявки на закупку от компаний</p>
          </div>
          <Link href="/rfp/create" className="bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700 font-medium shadow-sm transition">
            + Разместить запрос
          </Link>
        </div>

        <div className="grid gap-4">
          {requests?.map((rfp) => {
            // Проверяем: это мой тендер?
            const isMine = myOrgId && rfp.buyer_organization_id === myOrgId

            return (
              <div 
                key={rfp.id} 
                className={`p-6 rounded-xl shadow-sm border transition group ${
                  isMine ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200 hover:shadow-md'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                     <h2 className="text-xl font-bold text-blue-600 mb-1">
                       {rfp.title} 
                       {isMine && <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full uppercase">Мой</span>}
                     </h2>
                     <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                       <span className="font-medium text-slate-700">🏢 {rfp.buyer?.name}</span>
                       <span>•</span>
                       <span>{new Date(rfp.created_at).toLocaleDateString()}</span>
                     </div>
                     <p className="text-slate-600 line-clamp-2">{rfp.description}</p>
                  </div>
                  
                  {/* Меняем кнопку в зависимости от роли */}
                  <Link 
                     href={`/rfp/${rfp.id}`} 
                     className={`text-sm px-4 py-2 rounded-lg transition inline-block font-medium ${
                       isMine 
                         ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm' // Кнопка для владельца
                         : 'border border-slate-300 text-slate-600 hover:bg-slate-50' // Кнопка для поставщика
                     }`}
                  >
                    {isMine ? '📥 Смотреть предложения →' : 'Предложить цену'}
                  </Link>
                </div>
              </div>
            )
          })}

          {requests?.length === 0 && (
            <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
              <p className="text-slate-500">Сейчас нет открытых заявок.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}