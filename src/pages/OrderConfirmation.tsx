import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Download } from 'lucide-react'
import type { Order } from '../types'
import * as api from '../lib/api'
import { formatPrice, formatDate } from '../lib/format'
import { LoadingState, ErrorState } from '../components/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function OrderConfirmation() {
  useDocumentTitle('Order confirmed')
  const { id } = useParams<{ id: string }>()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setError(null)
    setOrder(null)
    if (!id) return
    api
      .getOrder(id)
      .then((res) => setOrder(res.data))
      .catch((e) => setError(e.message))
  }
  useEffect(load, [id])

  if (error) return <ErrorState message={error} onRetry={load} />
  if (!order) return <LoadingState label="Loading your order…" />

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-400" />
        <h1 className="mt-4 font-podium text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl">
          Order confirmed
        </h1>
        <p className="mt-2 text-white/60">
          Thanks for your purchase! Your games are now in your library.
        </p>
      </div>

      <div className="mt-8 rounded-xl border border-white/10 bg-ink-800 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 text-sm">
          <div>
            <div className="text-white/40">Order</div>
            <div className="font-mono text-white">#{order.id.slice(-8).toUpperCase()}</div>
          </div>
          <div className="text-right">
            <div className="text-white/40">Date</div>
            <div className="text-white">{formatDate(order.createdAt)}</div>
          </div>
          <div className="text-right">
            <div className="text-white/40">Status</div>
            <span className="inline-block rounded bg-emerald-500/20 px-2 py-0.5 text-xs font-semibold text-emerald-300">
              {order.status}
            </span>
          </div>
        </div>

        <ul className="divide-y divide-white/5">
          {order.items.map((it) => (
            <li key={it.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-white">{it.title}</div>
                {it.quantity > 1 && <div className="text-xs text-white/40">Qty {it.quantity}</div>}
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-white">{formatPrice(it.price * it.quantity)}</span>
                <button
                  type="button"
                  onClick={() => alert('In production this would start the game download.')}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/5"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="flex justify-between border-t border-white/10 pt-4 text-base font-semibold text-white">
          <span>Total paid</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          to="/account"
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          View my library
        </Link>
        <Link
          to="/browse"
          className="rounded-lg border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/5"
        >
          Keep shopping
        </Link>
      </div>
    </div>
  )
}
