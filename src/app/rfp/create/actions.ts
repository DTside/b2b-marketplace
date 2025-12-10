// src/app/rfp/create/actions.ts
'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function createRfp(formData: FormData) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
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

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
  
  if (!profile?.organization_id) throw new Error('No organization')

  const title = formData.get('title') as string
  const description = formData.get('description') as string

  const { error } = await supabase.from('rfp_requests').insert({
    buyer_organization_id: profile.organization_id,
    title,
    description,
    status: 'open'
  })

  if (error) {
    console.error('RFP Create Error:', error)
    return redirect('/rfp/create?error=Ошибка создания заявки')
  }

  redirect('/rfp') // После успеха идем в список тендеров
}