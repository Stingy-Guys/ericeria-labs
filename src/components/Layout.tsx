import { Link, useLocation } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="ERICERIA LABS home">
      <span className="brand-mark">E</span>
      <span>ERICERIA <b>LABS</b></span>
    </Link>
  )
}

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll(); window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [location.pathname])
  const nav = location.pathname === '/' ? [
    ['Capabilities', '#capabilities'], ['Assistant', '#assistant'], ['How it works', '#how'], ['FAQ', '#faq']
  ] : [['Home', '/'], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Contact', '/contact']]
  return (
    <header className={scrolled ? 'header scrolled' : 'header'}>
      <div className="container nav-wrap">
        <Brand />
        <nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
          {nav.map(([label, href]) => href.startsWith('#')
            ? <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>
            : <Link key={href} to={href} onClick={() => setOpen(false)}>{label}</Link>)}
          <Link className="nav-cta" to="/contact">Talk to us <ArrowUpRight size={15} /></Link>
        </nav>
        <button className="menu-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle navigation">
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Brand />
          <p>Practical intelligence for better questions, clearer decisions, and focused work.</p>
        </div>
        <div><b>Explore</b><Link to="/#capabilities">Capabilities</Link><Link to="/#assistant">Assistant</Link><Link to="/#how">How it works</Link></div>
        <div><b>Company</b><Link to="/contact">Contact</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/refund">Refunds</Link></div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} ERICERIA LABS CO., LTD.</span>
        <span>Independent AI experience · Demonstration mode</span>
      </div>
    </footer>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  return <><Header /><main>{children}</main><Footer /></>
}
