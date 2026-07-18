import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader2 } from 'lucide-react'
import * as api from '../lib/api'
import { ApiError } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import AuthShell from '../components/AuthShell'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function ResetPassword() {
  useDocumentTitle('Set a new password')
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const { refresh } = useAuth()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!token) {
    return (
      <AuthShell
        title="Invalid reset link"
        footer={
          <Link to="/forgot-password" className="font-semibold text-brand hover:underline">
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-white/60">
          This password reset link is missing its token. Please request a new one.
        </p>
      </AuthShell>
    )
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const errs: typeof errors = {}
    if (password.length < 8) errs.password = 'Password must be at least 8 characters.'
    if (confirm !== password) errs.confirm = 'Passwords don’t match.'
    setErrors(errs)
    if (Object.keys(errs).length) return

    setSubmitting(true)
    try {
      await api.resetPassword(token, password)
      await refresh() // the reset logs the user in (cookie set); reflect it
      navigate('/account', { replace: true })
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : 'Something went wrong. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password you don’t use elsewhere."
      footer={
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Back to log in
        </Link>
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
          <span className="mb-1.5 block text-sm font-medium text-white/80">New password</span>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            className={inputClass(errors.password)}
          />
          {errors.password && (
            <span className="mt-1 block text-xs text-red-400">{errors.password}</span>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-white/80">Confirm password</span>
          <input
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter your password"
            className={inputClass(errors.confirm)}
          />
          {errors.confirm && <span className="mt-1 block text-xs text-red-400">{errors.confirm}</span>}
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Saving…' : 'Reset password'}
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
