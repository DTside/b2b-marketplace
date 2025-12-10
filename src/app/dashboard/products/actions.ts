'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) { try { cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } catch { } }
      }
    }
  )
}

// Удаление товара
export async function deleteProduct(productId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()

  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', productId)
    .eq('supplier_id', profile?.organization_id) // Защита: удаляем только свои

  if (error) {
    console.error('Delete Error:', error)
    // В реальном приложении лучше вернуть ошибку через state
  }

  revalidatePath('/dashboard/products')
  revalidatePath('/') // Обновляем и главный каталог
}

// Обновление товара (понадобится ниже)
export async function updateProduct(productId: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()

  const name = formData.get('name') as string
  const base_price = parseFloat(formData.get('price') as string)
  const description = formData.get('description') as string
  const stock_qty = parseInt(formData.get('stock') as string) // <--- Добавили считывание

  const { error } = await supabase
    .from('products')
    .update({ name, base_price, description, stock_qty }) // <--- Добавили в update
    .eq('id', productId)
    .eq('supplier_id', profile?.organization_id)

  if (error) {
     console.error('Update Error:', error)
     return redirect(`/dashboard/products/${productId}?error=Ошибка обновления`)
  }

  revalidatePath('/dashboard/products')
  revalidatePath('/')
  redirect('/dashboard/products')
}