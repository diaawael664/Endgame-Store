import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js'
import { AlertCircle, Loader2, Lock } from 'lucide-react'
import { useCart } from '../context/CartContext'
import * as api from '../lib/api'
import { ApiError } from '../lib/api'
import PageHeader from '../components/PageHeader'
import { LoadingState } from '../components/StateViews'
import { formatPrice } from '../lib/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID as string | undefined

export default function Checkout() {
  useDocumentTitle('Checkout')
  const { cart, clear, loading: cartLoading } = useCart()
  const navigate = useNavigate()
  const [status, setStatus] = useState<'idle' | 'processing' | 'error' | 'cancelled'>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const [config, setConfig] = useState<{ paypal: boolean; simulateEnabled: boolean } | null>(null)

  useEffect(() => {
    api
      .getPaymentConfig()
      .then((res) => setConfig(res.data))
      .catch(() => setConfig({ paypal: false, simulateEnabled: false }))
  }, [])

  // Wait for the cart to load before deciding it's empty (avoids redirecting a
  // logged-in user who deep-links / refreshes /checkout before the cart loads).
  if (cartLoading) return <LoadingState label="Loading checkout…" />
  if (cart.items.length === 0 && status !== 'processing') {
    return <Navigate to="/cart" replace />
  }

  const total = cart.subtotal

  const goToOrder = async (orderId: string) => {
    await clear()
    navigate(`/order/${orderId}`, { replace: true })
  }

  const fail = (msg: string) => {
    setStatus('error')
    setMessage(msg)
  }

  // Free carts and (in dev) the simulate button both use the server's record path.
  const finalizeFree = async () => {
    setStatus('processing')
    setMessage(null)
    try {
      const res = await api.simulateOrder()
      await goToOrder(res.data.id)
    } catch (err) {
      fail(err instanceof ApiError ? err.message : 'We couldn’t record your order.')
    }
  }

  const canUsePaypal = config?.paypal && Boolean(PAYPAL_CLIENT_ID)

  return (
    <div>
      <PageHeader eyebrow="Secure checkout" title="Checkout" />

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Payment */}
          <div className="order-2 lg:order-1">
            <div className="rounded-xl border border-white/10 bg-ink-800 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Lock className="h-4 w-4 text-emerald-400" />
                Payment
              </h2>

              {message && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {message}
                </div>
              )}
              {status === 'cancelled' && (
                <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
                  Payment cancelled — your cart is still here whenever you’re ready.
                </div>
              )}

              {status === 'processing' ? (
                <div className="flex items-center gap-3 py-8 text-white/70">
                  <Loader2 className="h-5 w-5 animate-spin text-brand" />
                  Finalizing your order…
                </div>
              ) : total === 0 ? (
                <button
                  type="button"
                  onClick={finalizeFree}
                  className="mt-5 w-full rounded-lg bg-brand px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brand-dark"
                >
                  Complete order — free
                </button>
              ) : config === null ? (
                <LoadingState label="Loading payment options…" />
              ) : canUsePaypal ? (
                <div className="mt-5">
                  <PayPalScriptProvider
                    options={{ clientId: PAYPAL_CLIENT_ID!, currency: 'USD', intent: 'capture' }}
                  >
                    <PayPalButtons
                      style={{ layout: 'vertical', color: 'gold', shape: 'rect', label: 'paypal' }}
                      // Server creates the order for the server-computed total.
                      createOrder={async () => {
                        const res = await api.createPaypalOrder()
                        return res.data.paypalOrderId
                      }}
                      // Server captures + verifies the payment, then records the order.
                      onApprove={async (data) => {
                        setStatus('processing')
                        setMessage(null)
                        try {
                          const res = await api.capturePaypalOrder(data.orderID!)
                          await goToOrder(res.data.id)
                        } catch (err) {
                          fail(
                            err instanceof ApiError
                              ? err.message
                              : 'We couldn’t confirm your payment. If you were charged, contact support.',
                          )
                        }
                      }}
                      onCancel={() => setStatus('cancelled')}
                      onError={() => fail('PayPal reported an error. Please try again.')}
                    />
                  </PayPalScriptProvider>
                  <p className="mt-3 text-center text-xs text-white/40">
                    Sandbox mode — payments are created and captured on the server.
                  </p>
                </div>
              ) : config.simulateEnabled ? (
                // Dev: no PayPal configured — allow simulating so the flow is testable.
                <div className="mt-5">
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
                    PayPal isn’t configured. Add sandbox{' '}
                    <code className="rounded bg-black/30 px-1">VITE_PAYPAL_CLIENT_ID</code> (frontend)
                    and <code className="rounded bg-black/30 px-1">PAYPAL_CLIENT_ID</code>/
                    <code className="rounded bg-black/30 px-1">PAYPAL_SECRET</code> (server) to enable
                    live payments.
                  </div>
                  <button
                    type="button"
                    onClick={finalizeFree}
                    className="mt-4 w-full rounded-lg bg-brand px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brand-dark"
                  >
                    Simulate successful payment (dev)
                  </button>
                </div>
              ) : (
                <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  Payments are temporarily unavailable. Please try again later.
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="order-1 lg:order-2">
            <div className="rounded-xl border border-white/10 bg-ink-800 p-5">
              <h2 className="text-lg font-semibold text-white">Order review</h2>
              <ul className="mt-4 space-y-3">
                {cart.items.map((it) => (
                  <li key={it.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-white/80">
                      {it.game.title}
                      {it.quantity > 1 && <span className="text-white/40"> × {it.quantity}</span>}
                    </span>
                    <span className="shrink-0 text-white">{formatPrice(it.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-white/10 pt-4 text-base font-semibold text-white">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
