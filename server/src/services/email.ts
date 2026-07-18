import { isProd } from '../config/env'

// Email delivery stub. No provider is wired up yet, so emails are logged to the
// server console. To send real email in production, install a provider (e.g.
// nodemailer + SMTP, SendGrid, Postmark, Resend) and implement `send()` below,
// then set emailConfigured() to reflect it.

export const emailConfigured = () => false // flip to true once a provider is wired

interface Mail {
  to: string
  subject: string
  text: string
}

async function send(mail: Mail): Promise<void> {
  // TODO(production): deliver via your email provider here.
  // Until then, log so the flow is observable in development.
  console.log(`\n  ✉  [email:${emailConfigured() ? 'sent' : 'stub'}] to=${mail.to} — ${mail.subject}`)
  if (!isProd) console.log(`     ${mail.text}\n`)
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  await send({
    to,
    subject: 'Reset your Endgame password',
    text: `We received a request to reset your password.\nReset it here (valid for 1 hour): ${resetUrl}\nIf you didn't request this, you can safely ignore this email.`,
  })
}
