import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { createItem, draftAiReview } from '../api/client'
import StarRating from '../components/StarRating'
import TmdbSearch from '../components/TmdbSearch'

export default function AddItemPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    director: '',
    media_type: 'movie',
    genre: 'Sci-Fi',
    platform: 'Netflix',
    status: 'wishlist',
    episodes_watched: 0,
    total_episodes: 1,
    rating: null,
    notes: '',
    review: '',
    poster_url: '',
    tmdb_id: null,
  })
  const [saving, setSaving] = useState(false)
  const [drafting, setDrafting] = useState(false)
  const [error, setError] = useState('')

  const handleTmdbSelect = (r) => {
    setForm((prev) => ({
      ...prev,
      title: r.title,
      director: r.director,
      media_type: r.media_type,
      genre: r.genre,
      total_episodes: r.total_episodes,
      poster_url: r.poster_url || '',
      tmdb_id: r.tmdb_id,
    }))
  }

  const handleDraftAi = async () => {
    if (!form.title.trim() || !form.notes.trim()) {
      setError('Enter a title and brief notes first to draft a review.')
      return
    }
    setError('')
    setDrafting(true)
    try {
      const res = await draftAiReview({
        title: form.title.trim(),
        media_type: form.media_type,
        rating: form.rating,
        notes: form.notes.trim(),
      })
      setForm((prev) => ({ ...prev, review: res.review }))
    } catch (err) {
      setError(err.message)
    } finally {
      setDrafting(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const epWatched = Number(form.episodes_watched) || 0
    const totEp = form.media_type === 'movie' ? 1 : Math.max(1, Number(form.total_episodes) || 1)
    if (form.media_type === 'tv_show' && epWatched > totEp) {
      setError('Episodes watched cannot exceed total episodes.')
      return
    }

    setSaving(true)
    try {
      await createItem({
        ...form,
        title: form.title.trim(),
        director: form.director.trim(),
        genre: form.genre.trim(),
        platform: form.platform.trim(),
        episodes_watched: epWatched,
        total_episodes: totEp,
        poster_url: form.poster_url.trim() || null,
      })
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-display font-bold text-2xl text-slate-900 mb-6">Add Movie or TV Show</h1>

      <TmdbSearch onSelect={handleTmdbSelect} />

      <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Director / Creator *</label>
            <input
              required
              type="text"
              value={form.director}
              onChange={(e) => setForm({ ...form, director: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
            <select
              value={form.media_type}
              onChange={(e) => setForm({ ...form, media_type: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              <option value="movie">Movie</option>
              <option value="tv_show">TV Show</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Genre *</label>
            <input
              required
              list="genre-options"
              value={form.genre}
              onChange={(e) => setForm({ ...form, genre: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
            <datalist id="genre-options">
              <option value="Sci-Fi" />
              <option value="Drama" />
              <option value="Thriller" />
              <option value="Comedy" />
              <option value="Action" />
              <option value="Documentary" />
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Platform *</label>
            <select
              value={form.platform}
              onChange={(e) => setForm({ ...form, platform: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              <option value="Netflix">Netflix</option>
              <option value="Prime Video">Prime Video</option>
              <option value="Apple TV+">Apple TV+</option>
              <option value="JioHotstar">JioHotstar</option>
              <option value="MUBI">MUBI</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              <option value="wishlist">Wishlist</option>
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {form.media_type === 'tv_show' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Episodes Watched</label>
                <input
                  type="number"
                  min={0}
                  value={form.episodes_watched}
                  onChange={(e) => setForm({ ...form, episodes_watched: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Total Episodes</label>
                <input
                  type="number"
                  min={1}
                  value={form.total_episodes}
                  onChange={(e) => setForm({ ...form, total_episodes: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
            </>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Rating</label>
          <StarRating
            size="lg"
            value={form.rating}
            onChange={(val) => setForm({ ...form, rating: val })}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Rough Notes (optional)</label>
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Jot down quick thoughts to turn into a review..."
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
            value={form.review}
            onChange={(e) => setForm({ ...form, review: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-3">
          <Link to="/" className="px-4 py-2 text-sm text-slate-600 hover:text-slate-900">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Title'}
          </button>
        </div>
      </form>
    </div>
  )
}
