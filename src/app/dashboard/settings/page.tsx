import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { updateCompanySettings } from './actions'
import Link from 'next/link'
// Добавляем ArrowLeft
import { Building2, Save, ArrowLeft } from 'lucide-react'

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>
}) {
  const { success } = await searchParams
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll() { return cookieStore.getAll() } } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
  
  const { data: org } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', profile?.organization_id)
    .single()

  if (!org) return <div>Організацію не знайдено</div>

  return (
    <div className="p-8 max-w-2xl mx-auto min-h-screen bg-slate-50">
      
      {/* --- КНОПКА НАЗАД --- */}
      <div className="mb-6">
        <Link 
          href="/dashboard" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition font-medium"
        >
          <ArrowLeft size={20} />
          Назад на Дашборд
        </Link>
      </div>
      {/* ------------------- */}

      <div className="mb-6 flex items-center gap-3">
         <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
            <Building2 size={24} />
         </div>
         <div>
            <h1 className="text-2xl font-bold text-slate-900">Налаштування компанії</h1>
            <p className="text-slate-500 text-sm">Керування профілем та реквізитами</p>
         </div>
      </div>

      {success && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 border border-green-200 rounded-lg flex items-center gap-2">
           <Save size={16} /> Дані успішно збережено!
        </div>
      )}

      <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
        <form action={updateCompanySettings} className="flex flex-col gap-6">
          {/* ... ОСТАЛЬНОЙ КОД ФОРМЫ ОСТАЕТСЯ БЕЗ ИЗМЕНЕНИЙ ... */}
          {/* Просто скопируйте внутренности формы из прошлого файла, если нужно, но главное - добавить блок Link сверху */}
          
          {/* Логотип */}
          <div className="flex items-center gap-6">
             <div className="h-24 w-24 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center overflow-hidden relative shrink-0">
                {org.logo_url ? (
                  <img src={org.logo_url} alt="Logo" className="h-full w-full object-cover" />
                ) : (
                  <Building2 size={32} className="text-slate-300" />
                )}
             </div>
             <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700 mb-2">Логотип компанії</label>
                <div className="relative">
                   <input 
                     name="logo" 
                     type="file" 
                     accept="image/*"
                     className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                   />
                </div>
             </div>
          </div>

          <div className="h-px bg-slate-100 my-2"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Назва організації</label>
                <input name="name" type="text" defaultValue={org.name} required className="w-full px-4 py-2 rounded-lg border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500" />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ЄДРПОУ (Locked)</label>
                <input value={org.inn} disabled className="w-full px-4 py-2 rounded-lg border border-slate-200 bg-gray-50 text-gray-500" />
             </div>
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Телефон</label>
                <input name="phone" type="text" defaultValue={org.phone || ''} className="w-full px-4 py-2 rounded-lg border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500" />
             </div>
             <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input name="email" type="email" defaultValue={org.email || ''} className="w-full px-4 py-2 rounded-lg border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500" />
             </div>
             <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Адреса</label>
                <textarea name="address" rows={2} defaultValue={org.address || ''} className="w-full px-4 py-2 rounded-lg border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500" />
             </div>
          </div>

          <div className="flex gap-4 pt-4">
             <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition flex items-center gap-2 shadow-md">
                <Save size={18} /> Зберегти
             </button>
          </div>
        </form>
      </div>
    </div>
  )
}