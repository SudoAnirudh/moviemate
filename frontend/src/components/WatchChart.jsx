import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function WatchChart({ data = [] }) {
  const hasActivity = data.some((d) => d.minutes > 0)

  if (!hasActivity) {
    return (
      <div className="h-[280px] flex items-center justify-center text-sm text-slate-500">
        Log an episode or complete a movie to see your weekly watch-time trend.
      </div>
    )
  }

  return (
    <div className="w-full h-[280px]">
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#475569' }} />
          <YAxis tick={{ fontSize: 12, fill: '#475569' }} unit="m" />
          <Tooltip
            formatter={(value) => [`${value} mins`, 'Watch Time']}
            contentStyle={{ borderRadius: '8px', borderColor: '#E2E8F0', fontSize: '13px' }}
          />
          <Bar dataKey="minutes" fill="#2563EB" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
