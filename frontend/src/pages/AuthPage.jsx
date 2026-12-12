import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import HeroTicket from '../components/HeroTicket'
import Logo from '../components/Logo'

// Credentials created by `python -m app.seed`, offered as one-click fill for quick demos.
const DEMOS = [
  { label: 'Try as user', email: 'demo@admitone.dev', password: 'Demo@12345' },
  { label: 'Try as admin', email: 'admin@admitone.dev', password: 'Admin@12345' },
]

/** One form component serves both /login and /register. */
export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (isRegister) await register(form)
      else await login({ email: form.email, password: form.password })
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white md:flex">
        <Logo className="text-white" />
        <div>
          <HeroTicket className="mb-10 w-full max-w-md -rotate-3" />
          <h1 className="max-w-md text-5xl font-extrabold leading-[1.02]">
            {isRegister ? 'Create your account and grab a seat.' : 'Welcome back. Your seat is waiting.'}
          </h1>
          <p className="mt-4 max-w-sm text-white/70">Book in two taps. Cancel any time before the event starts.</p>
        </div>
        <p className="text-sm text-white/45">Concerts - conferences - sports - theatre</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-ticket sm:p-8" aria-label={isRegister ? 'Register' : 'Log in'}>
          <Logo className="mb-6 md:hidden" />
          <h2 className="mb-5 text-3xl font-extrabold">{isRegister ? 'Create account' : 'Log in'}</h2>
          {isRegister && (
            <div className="mb-4">
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" className="field" required autoComplete="name" value={form.name} onChange={set('name')} />
            </div>
          )}
          <div className="mb-4">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" className="field" required autoComplete="email" value={form.email} onChange={set('email')} />
          </div>
          <div className="mb-5">
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" className="field" required minLength={isRegister ? 8 : undefined}
              autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} />
            {isRegister && <p className="mt-1.5 text-xs text-ink/55">At least 8 characters.</p>}
          </div>
          {error && <p role="alert" className="mb-4 rounded-xl bg-coral-soft px-3 py-2 text-sm font-semibold text-coral">{error}</p>}
          <button className="btn-primary w-full !py-3" disabled={busy}>{busy ? 'One moment...' : isRegister ? 'Create account' : 'Log in'}</button>

          {!isRegister && (
            <div className="mt-5 rounded-2xl bg-paper p-3">
              <p className="mb-2 text-xs font-semibold text-ink/60">Demo accounts (after running the seed script)</p>
              <div className="flex gap-2">
                {DEMOS.map((d) => (
                  <button key={d.label} type="button" className="btn-ghost flex-1 !py-2"
                    onClick={() => setForm({ ...form, email: d.email, password: d.password })}>{d.label}</button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-5 text-center text-sm text-ink/65">
            {isRegister ? 'Already have an account?' : 'New to Admit One?'}{' '}
            <Link className="font-semibold text-ultra underline-offset-2 hover:underline" to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}
