import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Sparkles, Trash2 } from 'lucide-react'
import { deleteItem, draftAiReview, fetchAnalytics, fetchItem, updateItem } from '../api/client'
import StarRating from '../components/StarRating'

export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [estimate, setEstimate] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [drafting, setDrafting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([fetchItem(id), fetchAnalytics()])
      .then(([itemData, analytics]) => {
        setItem(itemData)
        const est = (analytics.completion_estimates || []).find((e) => e.id === Number(id))
        setEstimate(est || null)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage('')
    setError('')
    try {
      const updated = await updateItem(id, {
        status: item.status,
        episodes_watched: Number(item.episodes_watched) || 0,
        rating: item.rating,
        notes: item.notes || '',
        review: item.review || '',
      })
      setItem(updated)
      setMessage('Changes saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDraftAi = async () => {
    if (!item.notes?.trim()) {
      setError('Add brief notes first so AI can draft your review.')
      return
    }
    setDrafting(true)
    setError('')
    try {
      const res = await draftAiReview({
        title: item.title,
        media_type: item.media_type,
        rating: item.rating,
        notes: item.notes.trim(),
      })
      setItem((prev) => ({ ...prev, review: res.review }))
    } catch (err) {
      setError(err.message)
    } finally {
      setDrafting(false)
    }
  }

  const handleDelete = async () => {
    await deleteItem(id)
    navigate('/')
  }

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading title...</div>
  if (!item) return <div className="p-8 text-sm text-red-600">{error || 'Item not found.'}</div>

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" /> Back to Library
        </Link>
        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDelete}
              className="px-3 py-1 text-xs font-medium rounded bg-red-600 text-white"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-1 text-xs rounded border border-slate-200 text-slate-600"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 mb-6">
        <h1 className="font-display font-bold text-2xl text-slate-900">{item.title}</h1>
        <p className="text-sm text-slate-600 mt-1">
          {item.director} · {item.genre} · {item.platform}
        </p>

        {estimate && estimate.episodes_left > 0 && (
          <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-100 text-sm text-blue-900">
            At your current pace ({estimate.pace_eps_per_week} eps/week), you have{' '}
            <strong>{estimate.episodes_left} episodes left</strong> — estimated{' '}
            <strong>~{estimate.estimated_days} days</strong> to finish.
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        {message && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            {message}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              value={item.status}
              onChange={(e) => setItem({ ...item, status: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              <option value="wishlist">Wishlist</option>
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          {item.media_type === 'tv_show' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Episodes Watched (of {item.total_episodes})
              </label>
              <input
                type="number"
                min={0}
                max={item.total_episodes}
                value={item.episodes_watched}
                onChange={(e) => setItem({ ...item, episodes_watched: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Rating</label>
          <StarRating
            size="lg"
            value={item.rating}
            onChange={(val) => setItem({ ...item, rating: val })}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Rough Notes</label>
          <textarea
            rows={2}
            value={item.notes || ''}
            onChange={(e) => setItem({ ...item, notes: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-medium text-slate-700">Review</label>
            <button
              type="button"
              disabled={drafting}
              onClick={handleDraftAi}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              <Sparkles className="w-3.5 h-3.5" /> {drafting ? 'Drafting...' : 'Draft Review with AI'}
            </button>
          </div>
          <textarea
            rows={3}
            value={item.review || ''}
            onChange={(e) => setItem({ ...item, review: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
