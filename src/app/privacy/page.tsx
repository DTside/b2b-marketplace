// src/app/privacy/page.tsx
export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-8 py-12 min-h-screen">
      <h1 className="text-3xl font-bold text-slate-900 mb-2">Політика конфіденційності</h1>
      <p className="text-slate-500 mb-8">Діє з: 01 січня 2025</p>

      <div className="space-y-8 text-slate-700 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">1. Збір даних</h2>
          <p>
            Ми збираємо наступні типи інформації:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Інформацію про компанію (назва, реквізити, контакти);</li>
            <li>Персональні дані представників (email, телефон);</li>
            <li>Історію замовлень та комерційних пропозицій.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">2. Використання інформації</h2>
          <p>
            Зібрані дані використовуються для:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-1">
            <li>Надання послуг доступу до платформи;</li>
            <li>Генерації документів (рахунки, накладні);</li>
            <li>Зв'язку між контрагентами.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">3. Захист даних</h2>
          <p>
            Ми вживаємо всіх необхідних технічних заходів для захисту ваших даних від несанкціонованого доступу. Паролі зберігаються у зашифрованому вигляді.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">4. Передача третім особам</h2>
          <p>
            Ми не передаємо ваші дані третім особам, за винятком випадків, передбачених законодавством України.
          </p>
        </section>
      </div>
    </div>
  )
}