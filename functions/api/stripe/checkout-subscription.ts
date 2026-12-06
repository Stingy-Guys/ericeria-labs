interface Env {
  STRIPE_SECRET_KEY?: string
  STRIPE_MODE?: string
  APP_URL?: string
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  return createSession(request, env, 'subscription')
}

async function createSession(request: Request, env: Env, mode: 'subscription' | 'payment') {
  if (!env.STRIPE_SECRET_KEY || env.STRIPE_SECRET_KEY.includes('REPLACE_WITH')) {
    return json({ error: 'Stripe Test Mode is not configured.' }, 503)
  }
  let body: { price_id?: string }
  try { body = await request.json() } catch { return json({ error: 'Invalid JSON request.' }, 400) }
  if (!body.price_id || !/^price_[A-Za-z0-9]+$/.test(body.price_id)) return json({ error: 'A valid Stripe price ID is required.' }, 400)

  try {
    const priceResponse = await fetch(`https://api.stripe.com/v1/prices/${encodeURIComponent(body.price_id)}?expand[]=product`, {
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
    })
    if (!priceResponse.ok) return json({ error: 'The selected price was not found.' }, 404)
    const price: any = await priceResponse.json()
    if (!price.active) return json({ error: 'The selected price is not active.' }, 400)
    const product = typeof price.product === 'object' ? price.product : null
    if (!product?.active || product.metadata?.website_approved !== 'true') return json({ error: 'The selected product is not approved for this website.' }, 400)
    if (mode === 'subscription' ? !price.recurring : Boolean(price.recurring)) {
      return json({ error: 'The selected price does not match this checkout type.' }, 400)
    }

    const appUrl = (env.APP_URL || 'https://mumtaz.ai').replace(/\/$/, '')
    const params = new URLSearchParams({
      mode,
      'ui_mode': 'hosted_page',
      success_url: `${appUrl}/checkout/${mode}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/${mode}/cancel`,
      'line_items[0][price]': price.id,
      'line_items[0][quantity]': '1',
      billing_address_collection: 'auto',
      payment_method_collection: 'always',
      allow_promotion_codes: 'false',
    })
    const sessionResponse = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params,
    })
    const session: any = await sessionResponse.json()
    if (!sessionResponse.ok || !session.url) {
      console.error('Stripe checkout error', sessionResponse.status)
      return json({ error: 'Stripe could not create the checkout session.' }, 502)
    }
    return json({ url: session.url })
  } catch (error) {
    console.error('Stripe checkout exception', error)
    return json({ error: 'The checkout service is temporarily unavailable.' }, 502)
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}
