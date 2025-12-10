// src/app/dashboard/settings/actions.ts
'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function updateCompanySettings(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
  if (!profile?.organization_id) throw new Error('No organization')

  const name = formData.get('name') as string
  const phone = formData.get('phone') as string
  const address = formData.get('address') as string
  const email = formData.get('email') as string
  const file = formData.get('logo') as File // Получаем файл

  let logo_url = undefined;

  // Если пользователь выбрал файл - загружаем его
  if (file && file.size > 0) {
    const fileName = `${profile.organization_id}-${Date.now()}.png`
    
    const { error: uploadError } = await supabase.storage
      .from('logos')
      .upload(fileName, file, { upsert: true })

    if (uploadError) {
      console.error('Upload Error:', uploadError)
    } else {
      // Получаем публичную ссылку
      const { data: { publicUrl } } = supabase.storage.from('logos').getPublicUrl(fileName)
      logo_url = publicUrl
    }
  }

  // Обновляем данные компании
  const updates: any = { name, phone, address, email }
  if (logo_url) updates.logo_url = logo_url // Обновляем лого только если загрузили новое

  const { error } = await supabase
    .from('organizations')
    .update(updates)
    .eq('id', profile.organization_id)

  if (error) {
    console.error('Update Error:', error)
    return redirect('/dashboard/settings?error=Ошибка обновления')
  }

  revalidatePath('/', 'layout') // Обновляем вообще всё, чтобы лого появилось везде
  redirect('/dashboard/settings?success=true')
}