import { createRfp } from './actions'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function CreateRfpPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-8 flex justify-center">
      <div className="w-full max-w-2xl">
        
        {/* --- КНОПКА НАЗАД --- */}
        <div className="mb-6">
          <Link 
            href="/rfp" 
            className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 transition font-medium"
          >
            <ArrowLeft size={20} />
            Назад до тендерів
          </Link>
        </div>
        {/* ------------------- */}

        <div className="bg-white p-8 rounded-xl shadow border border-slate-200">
          <h1 className="text-2xl font-bold mb-6 text-slate-900">Створити Тендер (Запит)</h1>
          
          <form action={createRfp} className="flex flex-col gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Що потрібно закупити?</label>
              <input 
                name="title" 
                type="text" 
                required 
                placeholder="Наприклад: Поставка офісного паперу, 500 пачок"
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Детальний опис та умови</label>
              <textarea 
                name="description" 
                rows={5} 
                required 
                placeholder="Вкажіть терміни, вимоги до якості, регіон доставки..."
                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <button className="bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition shadow-md">
              Опублікувати Запит
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}