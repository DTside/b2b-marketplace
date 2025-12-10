import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Footer from "@/components/Footer"; // <--- Імпорт Футера

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "B2B Portal - Оптовий маркетплейс",
  description: "Система закупівель та тендерів для бізнесу",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col`}>
        {/* Фоновий візерунок (додає глибини) */}
        <div className="fixed inset-0 z-[-1] bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        {/* Основний контент розтягується (flex-1), щоб притиснути футер */}
        <div className="flex-1">
          {children}
        </div>

        {/* Футер тепер завжди знизу */}
        <Footer />
        
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}