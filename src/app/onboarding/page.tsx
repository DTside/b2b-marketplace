// src/app/onboarding/page.tsx
import { createOrganization } from './actions'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function OnboardingPage({
  searchParams,
}: {
  // Типизируем как Promise
  searchParams: Promise<{ error?: string }>
}) {
  // Обязательно ждем параметры
  const { error } = await searchParams

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )
  const { data: { user } } = await supabase.auth.getUser()
  
  if (user) {
      const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
      if (profile?.organization_id) {
          redirect('/')
      }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow-lg border border-slate-200">
        <h1 className="text-3xl font-bold mb-2 text-slate-900">Добро пожаловать</h1>
        <p className="text-slate-500 mb-8">
          Для работы в B2B портале необходимо создать профиль вашей организации.
        </p>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <form action={createOrganization} className="flex flex-col gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Название Юридического Лица
            </label>
            <input
              name="companyName"
              type="text"
              required
              placeholder="ООО Ромашка"
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              ИНН
            </label>
            <input
              name="inn"
              type="text"
              required
              placeholder="1234567890"
              className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none transition"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition duration-200"
          >
            Создать Организацию
          </button>
        </form>
      </div>
    </div>
  )
}