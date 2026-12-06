interface Env {
  STRIPE_SECRET_KEY?: string
  STRIPE_MODE?: string
}

type PublicProduct = {
  id: string
  name: string
  description: string | null
  image: string | null
  lookup_key: string | null
  recurring: boolean
  interval: string | null
  interval_count: number | null
  trial_period_days: number | null
  price_id: string
  unit_amount: number
  currency: string
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const key = env.STRIPE_SECRET_KEY
  if (!key || key.includes('REPLACE_WITH')) return json({ error: 'Stripe Test Mode is not configured.', mode: 'test' }, 503)

  try {
    const products = await listAll(env, '/v1/products', 'data')
    const prices = await listAll(env, '/v1/prices', 'data')
    const approvedProducts = new Map(
      products
        .filter((product: any) => product.active && product.metadata?.website_approved === 'true')
        .map((product: any) => [product.id, product])
    )
    const subscriptions: PublicProduct[] = []
    const payments: PublicProduct[] = []

    for (const price of prices) {
      if (!price.active) continue
      const productId = typeof price.product === 'string' ? price.product : price.product?.id
      const product = approvedProducts.get(productId)
      if (!product || typeof price.unit_amount !== 'number') continue
      const publicPrice: PublicProduct = {
        id: product.id,
        name: product.name,
        description: product.description || null,
        image: Array.isArray(product.images) && product.images.length ? product.images[0] : null,
        lookup_key: price.lookup_key || null,
        recurring: Boolean(price.recurring),
        interval: price.recurring?.interval || null,
        interval_count: price.recurring?.interval_count || null,
        trial_period_days: price.metadata?.trial_period_days ? Number(price.metadata.trial_period_days) : null,
        price_id: price.id,
        unit_amount: price.unit_amount,
        currency: price.currency,
      }
      if (price.recurring) subscriptions.push(publicPrice)
      else payments.push(publicPrice)
    }
    subscriptions.sort((a, b) => a.unit_amount - b.unit_amount)
    payments.sort((a, b) => a.unit_amount - b.unit_amount)
    return json({ mode: env.STRIPE_MODE === 'live' ? 'live' : 'test', subscriptions, payments })
  } catch (error) {
    console.error('Stripe catalog error', error)
    return json({ error: 'The Stripe catalog is temporarily unavailable.' }, 502)
  }
}

async function listAll(env: Env, endpoint: string, key: string): Promise<any[]> {
  const output: any[] = []
  let startingAfter: string | undefined
  do {
    const params = new URLSearchParams({ limit: '100', active: 'true' })
    if (startingAfter) params.set('starting_after', startingAfter)
    const response = await fetch(`https://api.stripe.com${endpoint}?${params}`, {
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
    })
    if (!response.ok) throw new Error(`Stripe ${endpoint} returned ${response.status}`)
    const data: any = await response.json()
    const rows = Array.isArray(data[key]) ? data[key] : []
    output.push(...rows)
    startingAfter = data.has_more && rows.length ? rows[rows.length - 1].id : undefined
  } while (startingAfter)
  return output
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}
