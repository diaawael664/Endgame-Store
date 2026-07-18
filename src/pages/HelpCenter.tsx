import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const FAQ: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: 'Orders',
    items: [
      {
        q: 'How do I receive my game after buying?',
        a: 'Every title on Endgame is a digital download. Once your payment is confirmed, the game is added to your account library instantly and a confirmation is shown on screen.',
      },
      {
        q: 'Where can I find my purchased games?',
        a: 'Sign in and open your account page. Your owned games live under the “Library” tab. (Account and library features arrive in a later phase of this build.)',
      },
      {
        q: 'I didn’t get a confirmation — what now?',
        a: 'Check your order history on your account page. If a charge went through but the order is missing, contact us and we’ll resolve it.',
      },
    ],
  },
  {
    group: 'Refunds',
    items: [
      {
        q: 'What is your refund window?',
        a: 'You can request a refund within 14 days of purchase, provided the title has not been substantially downloaded or played. See the full policy on the Refunds page.',
      },
      {
        q: 'How long do refunds take?',
        a: 'Approved refunds are returned to your original payment method, typically within 5–10 business days depending on your bank or PayPal.',
      },
    ],
  },
  {
    group: 'Account',
    items: [
      {
        q: 'How do I create an account?',
        a: 'Use the Sign up button in the header. You’ll need a valid email and a password of at least 8 characters.',
      },
      {
        q: 'I forgot my password.',
        a: 'Password reset is on the roadmap. For now, reach out via the Contact page and we’ll help you recover access.',
      },
    ],
  },
  {
    group: 'Payments',
    items: [
      {
        q: 'What payment methods do you accept?',
        a: 'Checkout is handled securely through PayPal, which also lets you pay with most major credit and debit cards without a PayPal account.',
      },
      {
        q: 'Is my payment information secure?',
        a: 'Yes. Payments are processed entirely by PayPal — Endgame never sees or stores your card details.',
      },
    ],
  },
]

export default function HelpCenter() {
  useDocumentTitle('Help Center')
  return (
    <div>
      <PageHeader
        eyebrow="Support"
        title="Help Center"
        subtitle="Answers to the most common questions about orders, refunds, accounts and payments."
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-10">
          {FAQ.map((section) => (
            <section key={section.group}>
              <h2 className="mb-4 font-podium text-xl font-bold uppercase tracking-wide text-white">
                {section.group}
              </h2>
              <div className="space-y-3">
                {section.items.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-xl border border-white/10 bg-ink-800 [&_svg]:open:rotate-180"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 text-sm font-medium text-white">
                      {item.q}
                      <ChevronDown className="h-4 w-4 shrink-0 text-white/50 transition-transform" />
                    </summary>
                    <p className="px-4 pb-4 text-sm leading-relaxed text-white/60">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-white/10 bg-ink-900 p-6 text-center">
          <p className="text-white/70">Still need a hand?</p>
          <Link
            to="/contact"
            className="mt-3 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Contact support
          </Link>
        </div>
      </div>
    </div>
  )
}
