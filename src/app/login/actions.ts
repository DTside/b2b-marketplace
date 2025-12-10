'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Функция стала асинхронной
async function createClient() {
  // Вызов cookies() с await
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Здесь все хорошо, т.к. cookieStore уже разрешен
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Игнорируем ошибку
          }
        },
      },
    }
  )
}

export async function login(formData: FormData) {
  const supabase = await createClient() // <--- Вызываем с await
  // ... (остальной код не меняется)
  
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    // Для отладки
    console.log('Login Error:', error.message)
    redirect('/login?error=Could not authenticate user')
  }

  revalidatePath('/', 'layout')
  redirect('/')
}

export async function signup(formData: FormData) {
  const supabase = await createClient() // <--- Вызываем с await
  // ... (остальной код не меняется)
  
  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    console.log('Signup Error:', error.message)
    redirect('/login?error=Could not create user')
  }

  revalidatePath('/', 'layout')
  redirect('/')
}