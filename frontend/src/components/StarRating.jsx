import { Star } from 'lucide-react'

export default function StarRating({ value, onChange, size = 'sm' }) {
  const iconSize = size === 'lg' ? 'w-5 h-5' : 'w-4 h-4'
  return (
    <div className="inline-flex items-center gap-1" aria-label={`Rating ${value || 0} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const active = (value || 0) >= star
        if (!onChange) {
          return (
            <Star
              key={star}
              className={`${iconSize} ${active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
            />
          )
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(value === star ? null : star)}
            className="p-0.5 rounded hover:scale-110 transition-transform"
            title={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              className={`${iconSize} ${active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
            />
          </button>
        )
      })}
    </div>
  )
}
