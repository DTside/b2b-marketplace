/* src/components/DownloadInvoiceBtn.tsx */
'use client'

import { PDFDownloadLink } from '@react-pdf/renderer'
import { InvoiceDocument } from './InvoiceDocument'
import { useEffect, useState } from 'react'

export default function DownloadInvoiceBtn({ order }: { order: any }) {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) return null // Не рендерим на сервере, чтобы избежать ошибок гидратации

  return (
    <PDFDownloadLink
      document={<InvoiceDocument order={order} />}
      fileName={`invoice_${order.id.slice(0, 8)}.pdf`}
      className="bg-gray-800 hover:bg-gray-900 text-white text-xs px-3 py-2 rounded transition flex items-center gap-2"
    >
      {/* @ts-ignore */}
      {({ blob, url, loading, error }) =>
        loading ? 'Генерация PDF...' : '📄 Скачать Счет (PDF)'
      }
    </PDFDownloadLink>
  )
}