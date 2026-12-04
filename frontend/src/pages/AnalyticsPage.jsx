import { useEffect, useState } from 'react'
import { Plus, Sparkles } from 'lucide-react'
import { createItem, fetchAnalytics, getRecommendations } from '../api/client'
import WatchChart from '../components/WatchChart'

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null)
  const [recs, setRecs] = useState([])
  const [recSource, setRecSource] = useState('')
  const [loadingRecs, setLoadingRecs] = useState(false)
  const [addedTitles, setAddedTitles] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    fetchAnalytics()
      .then(setAnalytics)
      .catch((err) => setError(err.message))
  }, [])

  const handleRecommend = async () => {
    setLoadingRecs(true)
    setError('')
    try {
      const data = await getRecommendations()
      setRecs(data.recommendations || [])
      setRecSource(data.source)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingRecs(false)
    }
  }

  const handleAddWishlist = async (rec) => {
    await createItem({
      title: rec.title,
      director: rec.director,
      media_type: rec.media_type,
      genre: rec.genre,
      platform: rec.platform,
      status: 'wishlist',
      episodes_watched: 0,
      total_episodes: rec.total_episodes || 1,
    })
    setAddedTitles((prev) => ({ ...prev, [rec.title]: true }))
  }

  if (!analytics) {
    return <div className="p-8 text-sm text-slate-500">{error || 'Loading analytics...'}</div>
  }

  const { totals, weekly_watch_time, completion_estimates } = analytics
  const hours30d = (totals.minutes_30d / 60).toFixed(1)

  return (
    <div className="space-y-8">
      <h1 className="font-display font-bold text-2xl text-slate-900">Analytics &amp; AI Picks</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-y border-slate-200 py-5">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Total Titles</p>
          <p className="font-display font-bold text-3xl text-slate-900 mt-1">{totals.total_items}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Completed</p>
          <p className="font-display font-bold text-3xl text-emerald-600 mt-1">{totals.completed}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Hours Watched (30d)</p>
          <p className="font-display font-bold text-3xl text-blue-600 mt-1">{hours30d}h</p>
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Weekly Watch Time</h2>
        <WatchChart data={weekly_watch_time} />
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display font-semibold text-lg text-slate-900 mb-3">
          Estimated Completion Time (Watching TV Shows)
        </h2>
        {completion_estimates.length === 0 ? (
          <p className="text-sm text-slate-500">No active TV shows in "Watching" status.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <th className="py-2 pr-4">Show</th>
                  <th className="py-2 pr-4">Episodes Left</th>
                  <th className="py-2 pr-4">Your Pace</th>
                  <th className="py-2">Est. Finish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {completion_estimates.map((e) => (
                  <tr key={e.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">{e.title}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{e.episodes_left}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{e.pace_eps_per_week} eps/wk</td>
                    <td className="py-2.5 font-medium text-blue-700">~{e.estimated_days} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display font-semibold text-lg text-slate-900">AI Recommendations</h2>
            <p className="text-sm text-slate-600">Tailored picks based on your completed and high-rated titles.</p>
          </div>
          <button
            type="button"
            disabled={loadingRecs}
            onClick={handleRecommend}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" /> {loadingRecs ? 'Analyzing...' : 'Get AI Recommendations'}
          </button>
        </div>

        {recs.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            {recs.map((rec) => (
              <div key={rec.title} className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                    <span>{rec.genre}</span>
                    <span>{rec.platform}</span>
                  </div>
                  <h3 className="font-display font-semibold text-base text-slate-900">{rec.title}</h3>
                  <p className="text-xs text-slate-500 mb-2">{rec.director}</p>
                  <p className="text-sm text-slate-600">{rec.reason}</p>
                </div>
                <button
                  type="button"
                  disabled={addedTitles[rec.title]}
                  onClick={() => handleAddWishlist(rec)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:bg-emerald-600"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {addedTitles[rec.title] ? 'Added to Wishlist' : 'Add to Wishlist'}
                </button>
              </div>
            ))}
          </div>
        )}
        {recSource && (
          <p className="text-xs text-slate-400 mt-3">
            Source: {recSource === 'llm' ? 'Gemini LLM' : 'Taste-matching fallback engine'}
          </p>
        )}
      </section>
    </div>
  )
}
