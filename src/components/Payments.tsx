import { useEffect, useState } from 'react'
import { ArrowRight, CalendarClock, CreditCard } from 'lucide-react'

type Product = {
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

export default function Payments() {
  const [subscriptions, setSubscriptions] = useState<Product[]>([])
  const [payments, setPayments] = useState<Product[]>([])
  const [mode, setMode] = useState<'test' | 'live'>('test')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    void fetch('/api/stripe/products')
      .then(async response => ({ response, data: await response.json() }))
      .then(({ response, data }) => {
        if (!response.ok) throw new Error(data.error || 'Stripe catalog unavailable.')
        setSubscriptions(data.subscriptions || [])
        setPayments(data.payments || [])
        setMode(data.mode || 'test')
      })
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Stripe catalog unavailable.'))
  }, [])

  const checkout = async (product: Product) => {
    setBusy(product.price_id)
    setError('')
    try {
      const endpoint = product.recurring ? '/api/stripe/checkout/subscription' : '/api/stripe/checkout/payment'
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price_id: product.price_id }),
      })
      const data = await response.json()
      if (!response.ok || !data.url) throw new Error(data.error || 'Checkout could not be opened.')
      window.location.assign(data.url)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Checkout could not be opened.')
    } finally {
      setBusy('')
    }
  }

  const formatPrice = (product: Product) => new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: product.currency.toUpperCase(),
  }).format(product.unit_amount / 100)

  const interval = (product: Product) => {
    const count = product.interval_count && product.interval_count > 1 ? `${product.interval_count} ` : ''
    return `${count}${product.interval || 'billing'}`
  }

  return (
    <div className="payments">
      {error && <div className="payment-error" role="alert">{error}</div>}
      <section className="section payment-section" id="subscriptions">
        <div className="container">
          <div className="section-heading">
            <div><span className="kicker">05 / SUBSCRIPTIONS</span><h2>Keep momentum.<br />Choose a plan.</h2></div>
            <div className="mode-badge">{mode === 'test' ? 'Stripe Test Mode' : 'Stripe Live Mode'}</div>
          </div>
          {subscriptions.length ? (
            <div className="payment-grid">
              {subscriptions.map(product => (
                <article className="payment-card" key={product.price_id}>
                  <div className="payment-card-icon"><CalendarClock /></div>
                  <span className="payment-kind">Subscription · {interval(product)}</span>
                  <h3>{product.name}</h3>
                  {product.description && <p>{product.description}</p>}
                  <div className="payment-price">{formatPrice(product)}<small> / {interval(product)}</small></div>
                  {product.trial_period_days && <div className="trial-label">{product.trial_period_days}-day trial</div>}
                  <button className="button primary" disabled={busy === product.price_id} onClick={() => checkout(product)}>
                    {busy === product.price_id ? 'Opening checkout…' : 'Subscribe now'} <ArrowRight size={16} />
                  </button>
                  <small className="billing-note">Recurring billing. Cancel according to the Stripe subscription terms.</small>
                </article>
              ))}
            </div>
          ) : <div className="payment-empty">No approved recurring plans are configured for this website yet.</div>}
        </div>
      </section>
      <section className="section payment-section payment-section-alt" id="purchases">
        <div className="container">
          <div className="section-heading">
            <div><span className="kicker">06 / ONE-TIME PURCHASES</span><h2>Choose a result.<br />Pay once.</h2></div>
            <div className="mode-badge">{mode === 'test' ? 'Stripe Test Mode' : 'Stripe Live Mode'}</div>
          </div>
          {payments.length ? (
            <div className="payment-grid">
              {payments.map(product => (
                <article className="payment-card" key={product.price_id}>
                  <div className="payment-card-icon"><CreditCard /></div>
                  <span className="payment-kind">One-time purchase</span>
                  <h3>{product.name}</h3>
                  {product.description && <p>{product.description}</p>}
                  <div className="payment-price">{formatPrice(product)}</div>
                  <button className="button primary" disabled={busy === product.price_id} onClick={() => checkout(product)}>
                    {busy === product.price_id ? 'Opening checkout…' : 'Buy now'} <ArrowRight size={16} />
                  </button>
                  <small className="billing-note">One-time charge. No recurring subscription is created.</small>
                </article>
              ))}
            </div>
          ) : <div className="payment-empty">No approved one-time purchases are configured for this website yet.</div>}
        </div>
      </section>
    </div>
  )
}
