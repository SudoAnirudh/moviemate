import { useState } from 'react'
import { Search, Sparkles } from 'lucide-react'
import { searchTmdb } from '../api/client'

export default function TmdbSearch({ onSelect }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [note, setNote] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setNote('')
    try {
      const data = await searchTmdb(query.trim())
      setResults(data.results || [])
      if (data.source === 'fallback' && (!data.results || data.results.length === 0)) {
        setNote('TMDB API key not configured. Enter details manually below.')
      } else if (data.results.length === 0) {
        setNote('No TMDB matches found. Enter details manually below.')
      }
    } catch (err) {
      setNote(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-blue-600" />
        <h2 className="font-display font-semibold text-sm text-slate-900">
          Quick-Fill from TMDB
        </h2>
      </div>
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search movie or TV show (e.g., Severance, Inception)..."
          className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
        >
          <Search className="w-4 h-4" /> {loading ? 'Searching...' : 'Search TMDB'}
        </button>
      </form>

      {note && <p className="text-xs text-slate-500 mt-2">{note}</p>}

      {results.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 border border-slate-200 rounded-lg">
          {results.map((r) => (
            <li key={`${r.media_type}-${r.tmdb_id}`} className="p-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {r.poster_url && (
                  <img src={r.poster_url} alt={r.title} className="w-8 h-12 object-cover rounded" />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{r.title}</p>
                  <p className="text-xs text-slate-500 truncate">
                    {r.director} · {r.genre} · {r.media_type === 'tv_show' ? `${r.total_episodes} eps` : 'Movie'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelect(r)
                  setResults([])
                }}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 shrink-0"
              >
                Use This
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
