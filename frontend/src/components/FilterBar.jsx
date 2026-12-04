import { Search, X } from 'lucide-react'

export default function FilterBar({ filters, genres, platforms, onChange, onReset }) {
  const hasActive = Boolean(
    filters.search || filters.status || filters.platform || filters.genre || filters.media_type
  )

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search title or director..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => onChange('status', e.target.value)}
          className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
        >
          <option value="">All Statuses</option>
          <option value="watching">Watching</option>
          <option value="completed">Completed</option>
          <option value="wishlist">Wishlist</option>
        </select>

        <select
          value={filters.platform}
          onChange={(e) => onChange('platform', e.target.value)}
          className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
        >
          <option value="">All Platforms</option>
          {platforms.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <select
          value={filters.genre}
          onChange={(e) => onChange('genre', e.target.value)}
          className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <select
          value={`${filters.sort}:${filters.order}`}
          onChange={(e) => {
            const [sort, order] = e.target.value.split(':')
            onChange('sortOrder', { sort, order })
          }}
          className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
        >
          <option value="updated_at:desc">Recently Updated</option>
          <option value="rating:desc">Highest Rated</option>
          <option value="title:asc">Title A-Z</option>
        </select>
      </div>

      {hasActive && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
          >
            <X className="w-3.5 h-3.5" /> Clear Filters
          </button>
        </div>
      )}
    </div>
  )
}
