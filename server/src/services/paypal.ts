import { env } from '../config/env'
import { ApiError } from '../utils/ApiError'

// Server-side PayPal REST integration. The server creates and captures orders
// itself (using the secret), so payment is verified before any order is
// fulfilled — the client is never trusted to confirm a payment.

export const paypalConfigured = () =>
  Boolean(env.PAYPAL_CLIENT_ID && env.PAYPAL_SECRET)

async function accessToken(): Promise<string> {
  const creds = Buffer.from(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_SECRET}`).toString('base64')
  const res = await fetch(`${env.PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${creds}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })
  if (!res.ok) throw new ApiError(502, 'Could not authenticate with PayPal.')
  const json = (await res.json()) as { access_token: string }
  return json.access_token
}

/** Create a PayPal order for a given USD amount. Returns the PayPal order id. */
export async function createPaypalOrder(amountUsd: number): Promise<string> {
  const token = await accessToken()
  const res = await fetch(`${env.PAYPAL_API_BASE}/v2/checkout/orders`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [{ amount: { currency_code: 'USD', value: amountUsd.toFixed(2) } }],
    }),
  })
  const json = (await res.json()) as { id?: string }
  if (!res.ok || !json.id) throw new ApiError(502, 'Could not create PayPal order.')
  return json.id
}

interface CaptureResult {
  completed: boolean
  amount: number | null
  payerEmail: string | null
}

/** Capture a previously-approved PayPal order and report the verified amount. */
export async function capturePaypalOrder(paypalOrderId: string): Promise<CaptureResult> {
  const token = await accessToken()
  const res = await fetch(`${env.PAYPAL_API_BASE}/v2/checkout/orders/${paypalOrderId}/capture`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  })
  const json = (await res.json()) as any
  if (!res.ok) throw new ApiError(502, 'PayPal capture failed.')

  const capture = json?.purchase_units?.[0]?.payments?.captures?.[0]
  return {
    completed: json?.status === 'COMPLETED' && capture?.status === 'COMPLETED',
    amount: capture?.amount?.value ? Number(capture.amount.value) : null,
    payerEmail: json?.payer?.email_address ?? null,
  }
}
