import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatNumber } from '../../utils/format.js'

function StatChart({ title, data, horizontal = false }) {
  const category = { dataKey: 'name', type: 'category', stroke: '#a7afbf' }
  const number = {
    type: 'number',
    stroke: '#a7afbf',
    allowDecimals: false,
    tickFormatter: formatNumber,
  }

  return (
    <figure className="chart-card">
      <figcaption>{title}</figcaption>
      <div dir="ltr" aria-hidden="true">
        <ResponsiveContainer width="100%" height={horizontal ? 340 : 260}>
          <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'}>
            <CartesianGrid stroke="rgba(255,255,255,0.07)" />
            {horizontal ? (
              <>
                <XAxis {...number} />
                <YAxis {...category} width={90} />
              </>
            ) : (
              <>
                <XAxis {...category} />
                <YAxis {...number} width={32} />
              </>
            )}
            <Tooltip
              formatter={(value) => [formatNumber(value), 'تعداد']}
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              contentStyle={{ background: '#111827', border: 0, direction: 'rtl' }}
            />
            <Bar dataKey="value" fill="#ff6b35" radius={4} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {data.map((item) => (
          <li key={item.name}>
            {item.name}: {formatNumber(item.value)}
          </li>
        ))}
      </ul>
    </figure>
  )
}

export default StatChart