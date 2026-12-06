interface Env { STRIPE_SECRET_KEY?: string }

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.STRIPE_SECRET_KEY || env.STRIPE_SECRET_KEY.includes('REPLACE_WITH')) return json({ error: 'Stripe Test Mode is not configured.' }, 503)
  const id = new URL(request.url).searchParams.get('session_id')
  if (!id || !/^cs_(test_|live_)?[A-Za-z0-9]+$/.test(id)) return json({ error: 'A valid Checkout Session ID is required.' }, 400)
  try {
    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(id)}?expand[]=subscription&expand[]=payment_intent`, {
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
    })
    const session: any = await response.json()
    if (!response.ok) return json({ error: 'The Checkout Session could not be verified.' }, 404)
    return json({
      id: session.id,
      mode: session.mode,
      status: session.status,
      payment_status: session.payment_status,
      customer_email: session.customer_details?.email || null,
    })
  } catch (error) {
    console.error('Stripe session verification error', error)
    return json({ error: 'The Checkout Session could not be verified.' }, 502)
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
}
