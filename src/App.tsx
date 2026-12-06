import { Routes, Route } from 'react-router-dom'
import { lazy, Suspense, useEffect } from 'react'

const Landing = lazy(() => import('./pages/Landing'))
const LegalPage = lazy(() => import('./pages/LegalPage'))
const Contact = lazy(() => import('./pages/Contact'))
const CheckoutResult = lazy(() => import('./pages/CheckoutResult'))

export default function App() {
  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth'
  }, [])
  return (
    <Suspense fallback={<div className="page-loading">Loading…</div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="/refund" element={<LegalPage type="refund" />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/checkout/:kind/:status" element={<CheckoutResult />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </Suspense>
  )
}
