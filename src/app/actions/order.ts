'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { getCatalogForUser } from '@/utils/pricing'

type CreateOrderParams = {
  productId: string
  quantity: number
  supplierId: string
}

export async function createQuickOrder({ productId, quantity, supplierId }: CreateOrderParams) {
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

  // 1. Проверяем авторизацию
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: profile } = await supabase.from('profiles').select('organization_id').eq('id', user.id).single()
  if (!profile?.organization_id) throw new Error('No organization')

  // 2. Получаем актуальную цену (через наш Pricing Engine)
  // Мы должны убедиться, что цена правильная, и что товар вообще существует
  const catalog = await getCatalogForUser(supabase, profile.organization_id)
  const product = catalog.find((p) => p.id === productId)
  
  if (!product) throw new Error('Товар не найден или недоступен')
  
  const finalPrice = product.final_price
  const totalAmount = finalPrice * quantity

  // 3. Вызываем SQL-транзакцию (RPC)
  // Она проверит остаток, спишет его и создаст заказ одной операцией.
  const { data: orderId, error } = await supabase.rpc('create_order_transaction', {
    p_buyer_id: profile.organization_id,
    p_supplier_id: supplierId,
    p_product_id: productId,
    p_qty: quantity,
    p_price: finalPrice,
    p_total: totalAmount
  })

  if (error) {
    console.error('Order Transaction Error:', error)
    // Если ошибка "Not enough stock available" (мы прописали её в SQL), передаем её клиенту
    if (error.message.includes('Not enough stock')) {
      throw new Error('На складе недостаточно товара для выполнения заказа')
    }
    throw new Error('Ошибка при создании заказа: ' + error.message)
  }

  return { success: true, orderId }
}