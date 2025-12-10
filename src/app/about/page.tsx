// src/app/about/page.tsx
import { Building2, Users, Target, ShieldCheck } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-8 py-12 min-h-screen">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">Про B2B Portal</h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Ми будуємо цифрову екосистему, де український бізнес може знаходити надійних партнерів, проводити прозорі тендери та автоматизувати закупівлі.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-12 mb-16">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Наша Місія</h2>
          <p className="text-slate-600 leading-relaxed mb-6">
            Наша мета — спростити ланцюги постачання для українських підприємств. Ми віримо, що закупівлі мають бути прозорими, швидкими та безпечними.
            B2B Portal об'єднує тисячі постачальників та замовників на одній платформі, усуваючи бюрократію та телефонні дзвінки.
          </p>
          <div className="flex gap-4">
             <div className="flex flex-col gap-2 p-4 bg-blue-50 rounded-xl border border-blue-100 flex-1">
                <Target className="text-blue-600" />
                <span className="font-bold text-slate-900">Ефективність</span>
             </div>
             <div className="flex flex-col gap-2 p-4 bg-green-50 rounded-xl border border-green-100 flex-1">
                <ShieldCheck className="text-green-600" />
                <span className="font-bold text-slate-900">Надійність</span>
             </div>
          </div>
        </div>
        <div className="bg-slate-100 rounded-2xl p-8 flex items-center justify-center">
           <Building2 size={120} className="text-slate-300" />
        </div>
      </div>

      <div className="border-t border-slate-200 pt-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-8 text-center">Чому обирають нас?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
            <Users className="text-blue-600 mb-4" size={32} />
            <h3 className="font-bold text-lg mb-2">Перевірені компанії</h3>
            <p className="text-sm text-slate-500">Всі учасники проходять перевірку ЄДРПОУ.</p>
          </div>
          <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
            <Target className="text-blue-600 mb-4" size={32} />
            <h3 className="font-bold text-lg mb-2">Тендерна система</h3>
            <p className="text-sm text-slate-500">Отримуйте найкращі ціни через відкриті торги.</p>
          </div>
          <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
            <ShieldCheck className="text-blue-600 mb-4" size={32} />
            <h3 className="font-bold text-lg mb-2">Документообіг</h3>
            <p className="text-sm text-slate-500">Автоматична генерація рахунків та договорів.</p>
          </div>
        </div>
      </div>
    </div>
  )
}