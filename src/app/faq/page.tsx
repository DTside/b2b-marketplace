// src/app/faq/page.tsx
import { HelpCircle } from 'lucide-react'

export default function FAQPage() {
  const faqs = [
    {
      q: "Як зареєструвати компанію?",
      a: "Після реєстрації особистого акаунту ви будете автоматично перенаправлені на сторінку створення організації. Вам знадобиться вказати назву та ЄДРПОУ."
    },
    {
      q: "Скільки коштує користування?",
      a: "На етапі бета-тестування користування базовим функціоналом платформи (каталог, замовлення) є безкоштовним."
    },
    {
      q: "Як створити тендер?",
      a: "Перейдіть у розділ «Тендери» у верхньому меню та натисніть кнопку «+ Розмістити запит». Опишіть, що вам потрібно, і очікуйте пропозицій від постачальників."
    },
    {
      q: "Який формат документів ви використовуєте?",
      a: "Система автоматично генерує Рахунки-фактури (Invoice) у форматі PDF, які можна завантажити зі сторінки замовлення."
    },
    {
      q: "Чи перевіряєте ви контрагентів?",
      a: "Ми проводимо базову перевірку існування ЄДРПОУ, але рекомендуємо самостійно перевіряти надійність партнерів перед великими угодами."
    }
  ]

  return (
    <div className="max-w-4xl mx-auto px-8 py-12 min-h-screen">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-blue-50 rounded-full mb-4">
           <HelpCircle size={32} className="text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Поширені запитання</h1>
        <p className="text-slate-500">Знайдіть відповіді на популярні питання щодо роботи платформи</p>
      </div>

      <div className="grid gap-6">
        {faqs.map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <h3 className="text-lg font-bold text-slate-900 mb-2">{item.q}</h3>
            <p className="text-slate-600 leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 p-8 bg-slate-100 rounded-2xl text-center">
        <h3 className="font-bold text-slate-900 mb-2">Не знайшли відповіді?</h3>
        <p className="text-slate-600 mb-4">Напишіть нашій службі підтримки, ми допоможемо.</p>
        <a href="mailto:support@b2b-portal.ua" className="inline-block bg-slate-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-slate-800 transition">
          Написати в підтримку
        </a>
      </div>
    </div>
  )
}