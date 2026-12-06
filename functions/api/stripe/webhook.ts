interface Env {
  STRIPE_WEBHOOK_SECRET?: string
  STRIPE_MODE?: string
}

const processedEvents = new Set<string>()

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const secret = env.STRIPE_WEBHOOK_SECRET
  if (!secret || secret.includes('REPLACE_WITH')) return json({ error: 'Webhook signing secret is not configured.' }, 503)
  const signature = request.headers.get('stripe-signature')
  if (!signature) return json({ error: 'Missing Stripe signature.' }, 400)
  const rawBody = await request.text()
  if (!await verifyStripeSignature(rawBody, signature, secret)) return json({ error: 'Invalid Stripe signature.' }, 400)
  let event: any
  try { event = JSON.parse(rawBody) } catch { return json({ error: 'Invalid webhook payload.' }, 400) }
  if (!event?.id || !event?.type) return json({ error: 'Invalid webhook event.' }, 400)
  if (processedEvents.has(event.id)) return json({ received: true, duplicate: true })
  processedEvents.add(event.id)
  const supported = new Set([
    'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted', 'customer.subscription.trial_will_end',
    'invoice.paid', 'invoice.payment_failed', 'invoice.payment_action_required',
    'checkout.session.completed', 'checkout.session.expired', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed',
    'payment_intent.succeeded', 'payment_intent.payment_failed', 'charge.refunded',
  ])
  if (supported.has(event.type)) {
    console.log('Stripe webhook accepted', event.type, event.id)
  }
  return json({ received: true })
}

async function verifyStripeSignature(payload: string, header: string, secret: string) {
  const parts = Object.fromEntries(header.split(',').map(item => {
    const separator = item.indexOf('=')
    return separator > -1 ? [item.slice(0, separator), item.slice(separator + 1)] : [item, '']
  }))
  const timestamp = parts.t
  const signatures = header.split(',').map(item => item.trim()).filter(item => item.startsWith('v1=')).map(item => item.slice(3))
  if (!timestamp || !signatures.length) return false
  const age = Math.abs(Date.now() / 1000 - Number(timestamp))
  if (!Number.isFinite(age) || age > 300) return false
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${payload}`))
  const actual = Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('')
  return signatures.some(expected => timingSafeEqual(actual, expected))
}

function timingSafeEqual(left: string, right: string) {
  if (left.length !== right.length) return false
  let mismatch = 0
  for (let i = 0; i < left.length; i++) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i)
  return mismatch === 0
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
}
