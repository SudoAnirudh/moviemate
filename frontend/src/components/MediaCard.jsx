import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Film, Tv, Plus } from 'lucide-react'
import StarRating from './StarRating'

const STATUS_BADGE = {
  watching: 'bg-amber-100 text-amber-700',
  completed: 'bg-emerald-100 text-emerald-700',
  wishlist: 'bg-indigo-100 text-indigo-700',
}

export default function MediaCard({ item, onIncrementEpisode }) {
  const [busy, setBusy] = useState(false)
  const isTv = item.media_type === 'tv_show'
  const pct = item.total_episodes > 0
    ? Math.min(100, Math.round((item.episodes_watched / item.total_episodes) * 100))
    : 0

  const handlePlusOne = async () => {
    if (busy || item.episodes_watched >= item.total_episodes) return
    setBusy(true)
    try {
      await onIncrementEpisode(item)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between hover:border-slate-300 transition-colors">
      <div>
        <div className="flex items-start gap-3">
          {item.poster_url ? (
            <img
              src={item.poster_url}
              alt={item.title}
              className="w-14 h-20 object-cover rounded-lg border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-14 h-20 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center shrink-0">
              {isTv ? <Tv className="w-5 h-5" /> : <Film className="w-5 h-5" />}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${STATUS_BADGE[item.status] || 'bg-slate-100 text-slate-700'}`}>
                {item.status}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {isTv ? 'TV Show' : 'Movie'}
              </span>
            </div>
            <h3 className="font-display font-semibold text-base text-slate-900 mt-1.5 truncate">
              {item.title}
            </h3>
            <p className="text-sm text-slate-600 truncate">{item.director}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {item.genre}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {item.platform}
              </span>
            </div>
          </div>
        </div>

        {isTv && (
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
              <span>Ep {item.episodes_watched} / {item.total_episodes}</span>
              <button
                type="button"
                disabled={busy || item.episodes_watched >= item.total_episodes}
                onClick={handlePlusOne}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-3 h-3" /> 1 Ep
              </button>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {item.rating ? (
            <StarRating value={item.rating} />
          ) : (
            <span className="text-xs text-slate-400">Unrated</span>
          )}
        </div>
        <Link
          to={`/item/${item.id}`}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 shrink-0"
        >
          Edit / Review
        </Link>
      </div>
    </article>
  )
}
