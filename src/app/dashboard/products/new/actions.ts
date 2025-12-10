// src/app/dashboard/products/new/actions.ts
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
        setAll(cookiesToSet) { try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } catch {} },
      },
    }
  )
}

export async function createProduct(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 1. Проверяем, что юзер привязан к организации и имеет роль 'admin'
  const { data: profile } = await supabase
    .from('profiles')
    .select('organization_id, user_role')
    .eq('id', user.id)
    .single()

  // Жесткая проверка: должен быть админом, привязанным к организации
  if (!profile || profile.user_role !== 'admin' || !profile.organization_id) {
    return redirect('/dashboard/products/new?error=Только администраторы могут добавлять товары.')
  }

  // 2. Сбор данных
  const name = formData.get('name') as string
  const sku = formData.get('sku') as string
  const description = formData.get('description') as string

  // 3. Создание товара
  const { error } = await supabase
    .from('products')
    .insert({
      name,
      sku,
      description,
      supplier_id: profile.organization_id, // Важно: привязываем к организации юзера
    })

  if (error) {
    // ВАЖНО: Смотрите сюда в терминал VS Code, когда ошибка произойдет
    console.error('SERVER ACTION ERROR:', error) 
    return redirect(`/dashboard/products/new?error=${error.message}`)
  }

  revalidatePath('/dashboard/products')
  redirect('/dashboard/products') // Редирект на список товаров
}