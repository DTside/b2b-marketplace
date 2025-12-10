// src/utils/pricing.ts
import { SupabaseClient } from '@supabase/supabase-js'

export type ProductWithPrice = {
  id: string
  name: string
  sku: string
  base_price: number
  description: string | null
  supplier_id: string
  stock_qty: number
  final_price: number 
  is_special_price: boolean
}

// Добавляем аргумент search
export async function getCatalogForUser(
  supabase: SupabaseClient, 
  organizationId: string, 
  search?: string 
) {
  // 1. Строим запрос
  let query = supabase
    .from('products')
    .select('id, name, sku, base_price, description, supplier_id, stock_qty')

  // Если есть поиск — фильтруем (ilike — регистронезависимый поиск)
  if (search) {
    query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`)
  }

  const { data: products } = await query

  if (!products || products.length === 0) return []

  // 2. Загружаем "спеццены" (только для найденных товаров)
  const productIds = products.map(p => p.id)
  
  const { data: specialPrices } = await supabase
    .from('contract_prices')
    .select('product_id, price')
    .eq('buyer_organization_id', organizationId)
    .in('product_id', productIds) // Оптимизация: ищем цены только для того, что нашли

  const priceMap = new Map<string, number>()
  specialPrices?.forEach((item) => {
    priceMap.set(item.product_id, item.price)
  })

  // 3. Собираем итоговый каталог
  const catalog: ProductWithPrice[] = products.map((p) => {
    const specialPrice = priceMap.get(p.id)
    
    return {
      ...p,
      stock_qty: p.stock_qty || 0,
      final_price: specialPrice ?? p.base_price, 
      is_special_price: specialPrice !== undefined
    }
  })

  return catalog
}