'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function updateOrderStatus(orderId: string, newStatus: 'confirmed' | 'rejected') {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            // ИСПРАВЛЕНО
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch { }
        }
      }
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()

  if (!profile?.organization_id) throw new Error('No organization')

  const { error } = await supabase
    .from('orders')
    .update({ status: newStatus })
    .eq('id', orderId)
    .eq('supplier_organization_id', profile.organization_id)

  if (error) {
    console.error('Update Error:', error)
    throw new Error('Failed to update order')
  }

  revalidatePath('/dashboard/orders')
  revalidatePath('/orders')
}