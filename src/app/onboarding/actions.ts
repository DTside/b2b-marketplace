'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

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
          } catch {}
        },
      },
    }
  )
}

export async function createOrganization(formData: FormData) {
  const supabase = await createClient()

  // 1. Получаем текущего юзера
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const name = formData.get('companyName') as string
  const inn = formData.get('inn') as string

  // 2. Создаем организацию
  const { data: org, error: orgError } = await supabase
    .from('organizations')
    .insert({
      name,
      inn,
      is_supplier: true 
    })
    .select()
    .single()

  if (orgError) {
    console.error('Org Error:', orgError)
    return redirect('/onboarding?error=Ошибка создания компании (возможно ИНН занят)')
  }

  // 3. Обновляем профиль пользователя
  const { error: profileError } = await supabase
    .from('profiles')
    .update({
      organization_id: org.id,
      user_role: 'admin'
    })
    .eq('id', user.id)

  if (profileError) {
    console.error('Profile Error:', profileError)
    return redirect('/onboarding?error=Не удалось привязать профиль')
  }

  revalidatePath('/', 'layout')
  redirect('/')
}