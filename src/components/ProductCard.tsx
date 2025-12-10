'use client'

import { useState, useTransition } from 'react'
import { createQuickOrder } from '@/app/actions/order'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner' // Красивые уведомления
import { ShoppingCart, Package, Check, AlertCircle, Loader2 } from 'lucide-react' // Иконки

type ProductProps = {
  product: {
    id: string
    name: string
    sku: string
    base_price: number
    final_price: number
    is_special_price: boolean
    supplier_id: string
    stock_qty: number
  }
}

export default function ProductCard({ product }: ProductProps) {
  const [qty, setQty] = useState(1)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const isOutOfStock = !product.stock_qty || product.stock_qty < 1

  const handleOrder = () => {
    if (qty > product.stock_qty) {
      toast.error('Ошибка количества', {
        description: `На складе доступно всего ${product.stock_qty} шт.`
      })
      return
    }

    // Запускаем процесс заказа
    startTransition(async () => {
      // Используем toast.promise для красивой анимации загрузки
      const promise = createQuickOrder({
        productId: product.id,
        quantity: qty,
        supplierId: product.supplier_id
      })

      toast.promise(promise, {
        loading: 'Оформляем заказ...',
        success: () => {
          setQty(1)
          router.refresh()
          return `Заказ на ${product.name} оформлен!`
        },
        error: (err) => `Ошибка: ${err.message}`
      })
    })
  }

  return (
    <div className={`
      group relative flex flex-col justify-between h-full bg-white rounded-2xl p-5 
      transition-all duration-300 border border-slate-100
      ${isOutOfStock ? 'opacity-70 grayscale-[0.5]' : 'hover:shadow-xl hover:shadow-slate-200/50 hover:-translate-y-1'}
    `}>
      
      {/* Бейджи (Спеццена / Нет в наличии) */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 items-end">
        {isOutOfStock && (
          <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
            <AlertCircle size={10} /> Нет на складе
          </span>
        )}
        {product.is_special_price && !isOutOfStock && (
          <span className="bg-gradient-to-r from-emerald-400 to-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm shadow-green-500/30">
            🔥 Спеццена
          </span>
        )}
      </div>

      {/* Информация о товаре */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2 text-slate-400 text-xs font-mono uppercase tracking-wide">
          <Package size={12} />
          <span>{product.sku}</span>
        </div>
        
        <h3 className="font-bold text-lg text-slate-800 leading-tight mb-3 group-hover:text-blue-600 transition-colors">
          {product.name}
        </h3>

        {/* Индикатор склада */}
        <div className="flex items-center gap-2 text-sm">
           <div className={`h-2 w-2 rounded-full ${isOutOfStock ? 'bg-red-400' : 'bg-green-500'}`}></div>
           <span className={`${isOutOfStock ? 'text-red-500' : 'text-slate-500'}`}>
             {isOutOfStock ? 'Нет в наличии' : `${product.stock_qty} шт. доступно`}
           </span>
        </div>
      </div>

      {/* Цена и Действия */}
      <div className="mt-auto pt-4 border-t border-slate-50">
        <div className="flex items-end gap-2 mb-4">
          <span className={`text-2xl font-bold ${product.is_special_price ? 'text-emerald-600' : 'text-slate-900'}`}>
            {Number(product.final_price).toLocaleString()} ₴
          </span>
          {product.is_special_price && (
            <span className="text-sm text-slate-400 line-through mb-1">
              {Number(product.base_price).toLocaleString()} ₴
            </span>
          )}
          <span className="text-xs text-slate-400 mb-1 ml-auto">за шт.</span>
        </div>

        <div className="flex gap-2">
            <div className="relative w-20">
              <input 
                  type="number" 
                  min="1" 
                  max={product.stock_qty}
                  value={qty}
                  disabled={isOutOfStock || isPending}
                  onChange={(e) => setQty(parseInt(e.target.value) || 1)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 text-center text-sm font-bold focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>

            <button 
                onClick={handleOrder}
                disabled={isPending || isOutOfStock}
                className={`
                  flex-1 flex items-center justify-center gap-2 rounded-xl text-sm font-bold text-white shadow-lg transition-all
                  ${isOutOfStock 
                    ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-blue-500/30 active:scale-95'
                  }
                `}
            >
                {isPending ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : isOutOfStock ? (
                  'Закончился'
                ) : (
                  <>
                    <ShoppingCart size={18} />
                    В заказ
                  </>
                )}
            </button>
        </div>
      </div>
    </div>
  )
}