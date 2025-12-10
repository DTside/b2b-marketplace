// src/components/Footer.tsx
import Link from 'next/link'
import { Facebook, Instagram, Linkedin, Twitter, Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Колонка 1: Бренд */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold">
                B
              </div>
              <span className="text-xl font-bold text-slate-900">B2B Portal</span>
            </div>
            <p className="text-slate-500 text-sm mb-4">
              Сучасна платформа для автоматизації оптових закупівель та тендерів в Україні.
            </p>
            <div className="flex gap-4">
              <Link href="#" className="text-slate-400 hover:text-blue-600 transition">
                <Linkedin size={20} />
              </Link>
              <Link href="#" className="text-slate-400 hover:text-blue-600 transition">
                <Facebook size={20} />
              </Link>
              <Link href="#" className="text-slate-400 hover:text-blue-600 transition">
                <Twitter size={20} />
              </Link>
            </div>
          </div>

          {/* Колонка 2: Навігація */}
          <div>
            <h3 className="font-bold text-slate-900 mb-4">Платформа</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li><Link href="/" className="hover:text-blue-600 transition">Каталог товарів</Link></li>
              <li><Link href="/rfp" className="hover:text-blue-600 transition">Тендери (RFP)</Link></li>
              <li><Link href="/login" className="hover:text-blue-600 transition">Вхід / Реєстрація</Link></li>
              <li><Link href="/dashboard" className="hover:text-blue-600 transition">Кабінет постачальника</Link></li>
            </ul>
          </div>

          {/* Колонка 3: Компанія */}
          <div>
  <h3 className="font-bold text-slate-900 mb-4">Клієнтам</h3>
  <ul className="space-y-2 text-sm text-slate-600">
    <li><Link href="/about" className="hover:text-blue-600 transition">Про нас</Link></li>
    <li><Link href="/terms" className="hover:text-blue-600 transition">Умови використання</Link></li>
    <li><Link href="/privacy" className="hover:text-blue-600 transition">Політика конфіденційності</Link></li>
    <li><Link href="/faq" className="hover:text-blue-600 transition">Допомога (FAQ)</Link></li>
  </ul>
</div>

          {/* Колонка 4: Контакти */}
          <div>
            <h3 className="font-bold text-slate-900 mb-4">Контакти</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-slate-400 shrink-0 mt-0.5" />
                <span>м. Київ, вул. Хрещатик, 1</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-slate-400 shrink-0" />
                <span>+380 (44) 123-45-67</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-slate-400 shrink-0" />
                <span>support@b2b-portal.ua</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} B2B Portal. Всі права захищені.
          </p>
          <div className="flex items-center gap-2 text-sm text-slate-500">
             <span>🇺🇦 Зроблено в Україні</span>
          </div>
        </div>
      </div>
    </footer>
  )
}