'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// Хелпер для создания клиента
async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
            } catch { }
          }
      }
    }
  )
}

// 1. Отправка предложения
export async function submitOffer(rfpId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
  if (!profile?.organization_id) throw new Error('No organization')

  const price = parseFloat(formData.get('price') as string)
  const comment = formData.get('comment') as string

  const { error } = await supabase.from('rfp_offers').insert({
    rfp_request_id: rfpId,
    supplier_organization_id: profile.organization_id,
    price,
    comment,
    status: 'pending'
  })

  if (error) {
    console.error('Offer Error:', error)
    throw new Error('Не удалось отправить предложение')
  }

  revalidatePath(`/rfp/${rfpId}`)
}

// 2. Принятие предложения (ЭТА ФУНКЦИЯ ОБЯЗАТЕЛЬНА)
export async function acceptOffer(offerId: string, rfpId: string, supplierId: string, price: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
  
  // Обновляем статус оффера
  const { error: offerError } = await supabase
    .from('rfp_offers')
    .update({ status: 'accepted' })
    .eq('id', offerId)

  if (offerError) throw new Error('Ошибка обновления оффера')

  // Закрываем тендер
  await supabase
    .from('rfp_requests')
    .update({ status: 'closed' })
    .eq('id', rfpId)

  // Создаем заказ
  await supabase
    .from('orders')
    .insert({
      buyer_organization_id: profile?.organization_id,
      supplier_organization_id: supplierId,
      total_amount: price,
      status: 'confirmed'
    })

  revalidatePath(`/rfp/${rfpId}`)
  revalidatePath('/orders')
}