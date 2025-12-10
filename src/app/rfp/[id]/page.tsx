import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { submitOffer, acceptOffer } from './actions' // Убедитесь, что actions.ts сохранен!
import Link from 'next/link'

export default async function RfpDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  // Ждем параметры (для Next.js 15)
  const { id } = await params
  
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: myProfile } = await supabase
    .from('profiles')
    .select('organization_id')
    .eq('id', user.id)
    .single()

  const { data: rfp } = await supabase
    .from('rfp_requests')
    .select('*, buyer:organizations!buyer_organization_id(name)')
    .eq('id', id)
    .single()

  if (!rfp) return <div className="p-8">Тендер не найден</div>

  const { data: offers } = await supabase
    .from('rfp_offers')
    .select('*, supplier:organizations!supplier_organization_id(name)')
    .eq('rfp_request_id', id)
    .order('price', { ascending: true })

  const isBuyer = rfp.buyer_organization_id === myProfile?.organization_id
  const myExistingOffer = !isBuyer ? offers?.find(o => o.supplier_organization_id === myProfile?.organization_id) : null
  const isClosed = rfp.status === 'closed'
  const winnerOffer = offers?.find(o => o.status === 'accepted')

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-4xl mx-auto">
        <Link href="/rfp" className="text-sm text-slate-500 hover:underline mb-4 inline-block">← Назад к списку</Link>
        
        {/* Карточка Тендера */}
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 mb-8">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold text-slate-900">{rfp.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-bold uppercase ${rfp.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
              {rfp.status === 'open' ? 'Активен' : 'Закрыт'}
            </span>
          </div>
          
          <div className="text-slate-500 mb-6 pb-6 border-b border-slate-100">
            Заказчик: <span className="font-bold text-slate-700">{rfp.buyer?.name}</span>
          </div>

          <div className="prose max-w-none text-slate-800 mb-6">
            <p className="whitespace-pre-wrap">{rfp.description}</p>
          </div>

          {isClosed && winnerOffer && (
             <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex items-center gap-3">
                <div className="text-2xl">🏆</div>
                <div>
                   <div className="font-bold text-green-900">Победитель выбран!</div>
                   <div className="text-green-800">
                      Компания <strong>{winnerOffer.supplier?.name}</strong> с ценой {winnerOffer.price} ₴
                   </div>
                </div>
             </div>
          )}
        </div>

        {/* --- ЗОНА ЗАКАЗЧИКА --- */}
        {isBuyer && (
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              Полученные предложения ({offers?.length})
            </h2>
            <div className="space-y-4">
              {offers?.map((offer) => {
                 const isWinner = offer.status === 'accepted'
                 return (
                  <div key={offer.id} className={`p-6 rounded-xl border shadow-sm flex justify-between items-center transition
                      ${isWinner ? 'bg-green-50 border-green-300 ring-2 ring-green-500' : 'bg-white border-blue-100'}
                  `}>
                    <div>
                      <div className="font-bold text-lg text-slate-800">
                        {offer.supplier?.name}
                        {isWinner && <span className="ml-2 text-xs bg-green-600 text-white px-2 py-0.5 rounded">ВЫБРАН</span>}
                      </div>
                      <p className="text-slate-600 mt-1">{offer.comment}</p>
                      <div className="text-xs text-slate-400 mt-2">Дата: {new Date(offer.created_at).toLocaleString()}</div>
                    </div>
                    
                    <div className="text-right flex flex-col items-end gap-3">
                      <div className="text-2xl font-bold text-green-600">{Number(offer.price).toLocaleString()} ₴</div>
                      
                      {!isClosed && rfp.status === 'open' && (
                        <form action={acceptOffer.bind(null, offer.id, rfp.id, offer.supplier_organization_id, offer.price)}>
                          <button className="bg-slate-900 hover:bg-slate-700 text-white px-4 py-2 rounded text-sm font-medium transition shadow-sm">
                            Принять предложение
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                 )
              })}
            </div>
          </div>
        )}

        {/* --- ЗОНА ПОСТАВЩИКА --- */}
        {!isBuyer && (
          <div>
            {isClosed ? (
               <div className="text-center py-8 text-slate-500 bg-gray-100 rounded-xl">
                 Тендер завершен. Прием заявок закрыт.
               </div>
            ) : myExistingOffer ? (
              <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl">
                <h3 className="text-blue-800 font-bold text-lg mb-2">✅ Вы сделали предложение</h3>
                <p className="text-blue-700">Ваша цена: <strong>{myExistingOffer.price} ₴</strong></p>
                <p className="text-sm text-blue-600 mt-2">Ожидайте решения заказчика.</p>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-xl shadow-lg border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-6">Подать Коммерческое Предложение</h2>
                <form action={submitOffer.bind(null, id)} className="flex flex-col gap-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Ваша цена (UAH)</label>
                    <input name="price" type="number" step="0.01" required placeholder="0.00" className="w-full px-4 py-2 rounded-lg border border-slate-300 font-bold text-slate-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Комментарий</label>
                    <textarea name="comment" rows={3} className="w-full px-4 py-2 rounded-lg border border-slate-300" />
                  </div>
                  <button className="bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition">
                    Отправить
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}