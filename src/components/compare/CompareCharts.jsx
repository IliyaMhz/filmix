import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const COLORS = ['#ff6b35', '#5b9dff']
const compact = new Intl.NumberFormat('fa-IR', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

function Chart({ title, data, titles }) {
  return (
    <figure className="chart-card">
      <figcaption>{title}</figcaption>
      <div dir="ltr">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={data}>
            <CartesianGrid stroke="rgba(255,255,255,0.07)" vertical={false} />
            <XAxis dataKey="name" stroke="#a7afbf" />
            <YAxis stroke="#a7afbf" tickFormatter={compact.format} width={60} />
            <Tooltip
              formatter={(value) => compact.format(value)}
              cursor={{ fill: 'rgba(255,255,255,0.04)' }}
              contentStyle={{ background: '#111827', border: 0, direction: 'rtl' }}
            />
            <Legend />
            {titles.map((name, i) => (
              <Bar
                key={i}
                dataKey={i === 0 ? 'a' : 'b'}
                name={name}
                fill={COLORS[i]}
                radius={[6, 6, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  )
}

function CompareCharts({ movies }) {
  const [a, b] = movies
  const titles = [a.title, b.title]
  const row = (name, get) => ({ name, a: get(a), b: get(b) })
  const both = (get) => get(a) > 0 && get(b) > 0

  const money = [
    ['بودجه', (m) => m.budget],
    ['فروش', (m) => m.revenue],
  ]
    .filter(([, get]) => both(get))
    .map(([name, get]) => row(name, get))

  const charts = [
    both((m) => m.vote_count) && ['امتیاز', [row('امتیاز', (m) => m.vote_average)]],
    ['محبوبیت (شاخص TMDB)', [row('محبوبیت', (m) => m.popularity)]],
    ['تعداد رأی', [row('رأی', (m) => m.vote_count)]],
    money.length > 0 && ['مالی (دلار)', money],
  ].filter(Boolean)

  return (
    <div className="chart-grid">
      {charts.map(([title, data]) => (
        <Chart key={title} title={title} data={data} titles={titles} />
      ))}
    </div>
  )
}

export default CompareCharts