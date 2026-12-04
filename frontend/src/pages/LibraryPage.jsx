import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { fetchItems, updateItem } from '../api/client'
import FilterBar from '../components/FilterBar'
import MediaCard from '../components/MediaCard'

const INITIAL_FILTERS = {
  search: '',
  status: '',
  platform: '',
  genre: '',
  media_type: '',
  sort: 'updated_at',
  order: 'desc',
}

export default function LibraryPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [items, setItems] = useState([])
  const [allMeta, setAllMeta] = useState({ genres: [], platforms: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(filters.search), 250)
    return () => clearTimeout(t)
  }, [filters.search])

  const queryFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    fetchItems(queryFilters)
      .then((data) => {
        if (!active) return
        setItems(data)
        if (!debouncedSearch && !filters.status && !filters.platform && !filters.genre) {
          const g = [...new Set(data.map((i) => i.genre))].sort()
          const p = [...new Set(data.map((i) => i.platform))].sort()
          setAllMeta({ genres: g, platforms: p })
        }
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [queryFilters])

  const handleFilterChange = (key, value) => {
    if (key === 'sortOrder') {
      setFilters((prev) => ({ ...prev, sort: value.sort, order: value.order }))
    } else {
      setFilters((prev) => ({ ...prev, [key]: value }))
    }
  }

  const handleIncrementEpisode = async (item) => {
    const nextEp = Math.min(item.total_episodes, item.episodes_watched + 1)
    const patch = { episodes_watched: nextEp }
    if (nextEp === item.total_episodes && item.status !== 'completed') {
      patch.status = 'completed'
    }
    const updated = await updateItem(item.id, patch)
    setItems((prev) => prev.map((x) => (x.id === item.id ? updated : x)))
    if (patch.status === 'completed') {
      setToast(`${item.title} marked Completed!`)
      setTimeout(() => setToast(''), 3000)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <h1 className="font-display font-bold text-2xl text-slate-900">My Collection</h1>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-200 text-slate-700">
            {items.length}
          </span>
        </div>
        <Link
          to="/add"
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> Add Title
        </Link>
      </div>

      {toast && (
        <div className="mb-4 px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      <FilterBar
        filters={filters}
        genres={allMeta.genres}
        platforms={allMeta.platforms}
        onChange={handleFilterChange}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      {error && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, idx) => (
            <div key={idx} className="h-52 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="text-slate-600 text-sm mb-3">No titles match your filters.</p>
          <button
            type="button"
            onClick={() => setFilters(INITIAL_FILTERS)}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-900 text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              onIncrementEpisode={handleIncrementEpisode}
            />
          ))}
        </div>
      )}
    </div>
  )
}
