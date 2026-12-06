import Layout from '../components/Layout'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'

export default function CheckoutResult() {
  const { kind, status } = useParams()
  const [search] = useSearchParams()
  const [verified, setVerified] = useState<'loading' | 'confirmed' | 'pending' | 'cancelled' | 'error'>('loading')
  useEffect(() => {
    if (status === 'cancel') { setVerified('cancelled'); return }
    const id = search.get('session_id')
    if (!id) { setVerified('error'); return }
    void fetch(`/api/stripe/checkout-status?session_id=${encodeURIComponent(id)}`)
      .then(async response => ({ response, data: await response.json() }))
      .then(({ response, data }) => {
        if (!response.ok) setVerified('error')
        else if (data.payment_status === 'paid' && data.status === 'complete') setVerified('confirmed')
        else setVerified('pending')
      })
      .catch(() => setVerified('error'))
  }, [search, status])
  const title = verified === 'cancelled'
    ? 'Checkout cancelled'
    : verified === 'confirmed'
      ? 'Payment confirmed'
      : verified === 'pending'
        ? 'Payment status pending'
        : verified === 'error'
          ? 'Status could not be verified'
          : 'Verifying checkout'
  return (
    <Layout>
      <section className="contact-hero"><div className="container"><span className="kicker">STRIPE TEST MODE · {kind}</span><h1>{title}</h1>
        {verified === 'confirmed' && <p>Your completed Checkout Session was verified server-side. No real charge is expected in Test Mode.</p>}
        {verified === 'pending' && <p>The Checkout Session is not yet confirmed. Await webhook or payment-processor confirmation.</p>}
        {verified === 'cancelled' && <p>The hosted checkout was cancelled. No confirmation has been displayed.</p>}
        {verified === 'error' && <p>The session could not be verified. Do not treat this browser redirect as proof of payment.</p>}
        {verified === 'loading' && <p>Checking Stripe session status securely…</p>}
      </div></section>
    </Layout>
  )
}
