'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

type ChartProps = {
  data: {
    date: string
    amount: number
  }[]
}

export default function SalesChart({ data }: ChartProps) {
  return (
    <div className="h-[300px] w-full bg-white p-4 rounded-xl shadow-sm border border-slate-200">
      <h3 className="text-lg font-bold text-slate-700 mb-4">Динамика выручки (за 30 дней)</h3>
      
      {data.length === 0 ? (
        <div className="h-full flex items-center justify-center text-slate-400">
          Нет данных о продажах за этот период
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12, fill: '#64748B' }} 
              axisLine={false} 
              tickLine={false} 
            />
            <YAxis 
              tick={{ fontSize: 12, fill: '#64748B' }} 
              axisLine={false} 
              tickLine={false}
              tickFormatter={(value) => `${value} ₴`} // Форматируем ось Y
            />
            <Tooltip 
              cursor={{ fill: '#F1F5F9' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value: number) => [`${value.toLocaleString()} ₴`, 'Выручка']}
            />
            <Bar 
              dataKey="amount" 
              fill="#2563EB" // Синий цвет
              radius={[4, 4, 0, 0]} 
              barSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}