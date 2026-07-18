import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ApiError } from '../lib/api'
import AuthShell from '../components/AuthShell'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Returns 0–4 strength plus a label; used for the live meter.
function scorePassword(pw: string): { score: number; label: string } {
  let score = 0
  if (pw.length >= 8) score++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++
  if (/\d/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
  return { score, label: labels[score] }
}

export default function Signup() {
  useDocumentTitle('Sign up')
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const strength = useMemo(() => scorePassword(form.password), [form.password])

  const validate = () => {
    const e: typeof errors = {}
    if (form.name.trim().length < 2) e.name = 'Please enter your name.'
    if (!EMAIL_RE.test(form.email)) e.email = 'Enter a valid email address.'
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters.'
    else if (strength.score < 2)
      e.password = 'Add a mix of upper/lowercase letters and numbers.'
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
      await register(form.name.trim(), form.email, form.password)
      navigate('/account', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors?.length) {
        const fe: typeof errors = {}
        err.fieldErrors.forEach((f) => {
          if (f.field in form) fe[f.field as keyof typeof errors] = f.message
        })
        setErrors(fe)
      }
      setFormError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const barColor = ['bg-red-500', 'bg-red-500', 'bg-amber-500', 'bg-emerald-500', 'bg-emerald-400'][
    strength.score
  ]

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join Endgame — it only takes a moment."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Log in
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
          <span className="mb-1.5 block text-sm font-medium text-white/80">Name</span>
          <input
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass(errors.name)}
            placeholder="Your name"
          />
          {errors.name && <span className="mt-1 block text-xs text-red-400">{errors.name}</span>}
        </label>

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
          <span className="mb-1.5 block text-sm font-medium text-white/80">Password</span>
          <input
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className={inputClass(errors.password)}
            placeholder="At least 8 characters"
          />
          {form.password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full ${
                      i < strength.score ? barColor : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
              <span className="mt-1 block text-xs text-white/50">Strength: {strength.label}</span>
            </div>
          )}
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
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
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
