import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const SECTIONS: { title: string; body: string }[] = [
  {
    title: '14-day refund window',
    body: 'You may request a refund within 14 days of purchase. Because every title is a digital download, refunds are available provided the game has not been substantially downloaded or played (generally under 2 hours of playtime).',
  },
  {
    title: 'How to request a refund',
    body: 'Open your order history on your account page, choose the order, and select “Request refund”. Tell us briefly what went wrong — the more detail, the faster we can help.',
  },
  {
    title: 'How refunds are issued',
    body: 'Approved refunds are returned to your original payment method via PayPal. Depending on your bank, funds typically appear within 5–10 business days.',
  },
  {
    title: 'Non-refundable cases',
    body: 'Purchases fall outside the policy once a title has been significantly played, after the 14-day window has passed, or where we detect fraud or abuse of the refund system.',
  },
  {
    title: 'Pre-orders',
    body: 'You can cancel a pre-order for a full refund at any time before the game unlocks. After release, the standard 14-day policy applies.',
  },
]

export default function Refunds() {
  useDocumentTitle('Refund Policy')
  return (
    <div>
      <PageHeader
        eyebrow="Policy"
        title="Refund Policy"
        subtitle="Straightforward, customer-first refunds. Here’s exactly how it works."
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {SECTIONS.map((s, i) => (
            <section key={s.title} className="border-l-2 border-brand/60 pl-5">
              <h2 className="text-lg font-semibold text-white">
                {i + 1}. {s.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/60">{s.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-10 text-sm text-white/50">
          Questions about a specific order?{' '}
          <Link to="/contact" className="text-brand hover:underline">
            Contact our support team
          </Link>
          .
        </p>
        <p className="mt-6 text-xs text-white/30">
          This policy is provided for a demo storefront and is not legal advice.
        </p>
      </div>
    </div>
  )
}
