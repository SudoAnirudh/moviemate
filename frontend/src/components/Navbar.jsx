import { Film } from 'lucide-react'
import { NavLink, Link } from 'react-router-dom'

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
      isActive
        ? 'border-blue-600 text-blue-600'
        : 'border-transparent text-slate-600 hover:text-slate-900'
    }`

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display font-bold text-lg text-slate-900">
          <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
            <Film className="w-4 h-4" />
          </span>
          MovieMate
        </Link>
        <nav className="flex items-center gap-4">
          <NavLink to="/" end className={linkClass}>
            Library
          </NavLink>
          <NavLink to="/add" className={linkClass}>
            Add Title
          </NavLink>
          <NavLink to="/analytics" className={linkClass}>
            Analytics &amp; AI
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
