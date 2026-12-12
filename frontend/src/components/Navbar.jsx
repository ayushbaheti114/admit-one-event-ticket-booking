import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import Logo from './Logo'

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? 'bg-ink text-white' : 'text-ink/70 hover:bg-white'}`

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const initial = user?.name?.[0]?.toUpperCase()

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to="/" aria-label="Admit One home"><Logo /></Link>
        <nav className="flex flex-wrap items-center gap-1" aria-label="Main">
          <NavLink to="/" end className={linkClass}>Events</NavLink>
          <NavLink to="/bookings" className={linkClass}>My bookings</NavLink>
          {isAdmin && <NavLink to="/admin" className={linkClass}>Manage events</NavLink>}
          <span className="mx-2 hidden items-center gap-2 sm:flex">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-stub text-sm font-extrabold text-ink" aria-hidden>{initial}</span>
            <span className="text-sm font-semibold text-ink/70">{user?.name}{isAdmin && <span className="ml-1.5 rounded-full bg-ultra-soft px-2 py-0.5 text-xs font-bold text-ultra-dark">Admin</span>}</span>
          </span>
          <button className="btn-ghost !py-2" onClick={() => { logout(); navigate('/login') }}>Log out</button>
        </nav>
      </div>
    </header>
  )
}
