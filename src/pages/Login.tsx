import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'
import AuthShell from '../components/AuthShell'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  useDocumentTitle('Log in')
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation() as { state?: { from?: { pathname: string } } }
  const redirectTo = location.state?.from?.pathname ?? '/account'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const e: typeof errors = {}
    if (!EMAIL_RE.test(form.email)) e.email = 'Enter a valid email address.'
    if (!form.password) e.password = 'Enter your password.'
    return e
  }

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    setFormError(null)
    const v = validate()
    setErrors(v)
    if (Object.keys(v).length) return

    setSubmitting(true)
    try {
      await login(form.email, form.password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your Endgame account."
      footer={
        <>
          New here?{' '}
          <Link to="/signup" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {formError}
          </div>
        )}

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-white/80">Email</span>
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={inputClass(errors.email)}
            placeholder="you@example.com"
          />
          {errors.email && <span className="mt-1 block text-xs text-red-400">{errors.email}</span>}
        </label>

        <label className="block">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-medium text-white/80">Password</span>
            <Link to="/forgot-password" className="text-xs text-brand hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className={inputClass(errors.password)}
            placeholder="••••••••"
          />
          {errors.password && (
            <span className="mt-1 block text-xs text-red-400">{errors.password}</span>
          )}
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-4 rounded-lg bg-ink-900 p-3 text-center text-xs text-white/40">
        Demo account: <span className="text-white/70">demo@endgame.store</span> /{' '}
        <span className="text-white/70">demo123</span>
      </p>
    </AuthShell>
  )
}

function inputClass(error?: string) {
  return `w-full rounded-lg border bg-ink-900 px-3 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-1 ${
    error
      ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500'
      : 'border-white/10 focus:border-brand focus:ring-brand'
  }`
}
