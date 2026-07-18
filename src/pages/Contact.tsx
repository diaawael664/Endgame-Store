import { useState } from 'react'
import { CheckCircle2, Mail, MessageSquare, User } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

interface Errors {
  name?: string
  email?: string
  message?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Contact() {
  useDocumentTitle('Contact')
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [sent, setSent] = useState(false)

  const validate = (f: typeof form): Errors => {
    const e: Errors = {}
    if (f.name.trim().length < 2) e.name = 'Please enter your name.'
    if (!EMAIL_RE.test(f.email)) e.email = 'Enter a valid email address.'
    if (f.message.trim().length < 10) e.message = 'Please write at least 10 characters.'
    return e
  }

  const update = (key: keyof typeof form, value: string) => {
    const next = { ...form, [key]: value }
    setForm(next)
    if (touched[key]) setErrors(validate(next))
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const v = validate(form)
    setErrors(v)
    setTouched({ name: true, email: true, message: true })
    if (Object.keys(v).length === 0) {
      // Demo: no backend endpoint yet — simulate a successful send.
      setSent(true)
    }
  }

  if (sent) {
    return (
      <div>
        <PageHeader eyebrow="Support" title="Contact" />
        <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
          <h2 className="mt-4 text-2xl font-bold text-white">Message sent</h2>
          <p className="mt-2 text-white/60">
            Thanks, {form.name.split(' ')[0] || 'there'} — we’ve received your message and will reply
            to {form.email} within 1–2 business days.
          </p>
          <button
            type="button"
            onClick={() => {
              setForm({ name: '', email: '', message: '' })
              setTouched({})
              setSent(false)
            }}
            className="mt-6 rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/5"
          >
            Send another
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Support"
        title="Contact"
        subtitle="Questions, feedback, or a problem with an order? Send us a message."
      />
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 lg:px-8">
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <Field
            label="Name"
            icon={<User className="h-4 w-4" />}
            error={errors.name}
          >
            <input
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              placeholder="Your name"
              className={inputClass(errors.name)}
            />
          </Field>

          <Field label="Email" icon={<Mail className="h-4 w-4" />} error={errors.email}>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              placeholder="you@example.com"
              className={inputClass(errors.email)}
            />
          </Field>

          <Field label="Message" icon={<MessageSquare className="h-4 w-4" />} error={errors.message}>
            <textarea
              value={form.message}
              onChange={(e) => update('message', e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, message: true }))}
              placeholder="How can we help?"
              rows={6}
              className={inputClass(errors.message)}
            />
          </Field>

          <button
            type="submit"
            className="w-full rounded-lg bg-brand px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-brand-dark"
          >
            Send message
          </button>
        </form>
      </div>
    </div>
  )
}

function inputClass(error?: string) {
  return `w-full rounded-lg border bg-ink-800 px-3 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-1 ${
    error
      ? 'border-red-500/60 focus:border-red-500 focus:ring-red-500'
      : 'border-white/10 focus:border-brand focus:ring-brand'
  }`
}

function Field({
  label,
  icon,
  error,
  children,
}: {
  label: string
  icon: React.ReactNode
  error?: string
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-white/80">
        <span className="text-white/40">{icon}</span>
        {label}
      </span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-400">{error}</span>}
    </label>
  )
}
