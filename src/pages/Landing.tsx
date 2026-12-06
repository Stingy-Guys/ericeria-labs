import Layout from '../components/Layout'
import { motion } from 'framer-motion'
import { ArrowRight, BrainCircuit, Languages, Code2, Search, Sparkles, ShieldCheck, Zap } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'

const Chat = lazy(() => import('../components/Chat'))
const Payments = lazy(() => import('../components/Payments'))

function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let frame = 0
    const duration = 900
    const started = performance.now()
    const tick = (now: number) => {
      const progress = Math.min((now - started) / duration, 1)
      setCount(Math.round(value * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <>{count}{suffix}</>
}

export default function Landing() {
  const [activeFaq, setActiveFaq] = useState(0)
  const faqs = [
    ['What can the assistant help with?', 'It supports general questions, explanations, writing, summarization, translation, basic calculations, and coding help.'],
    ['Is this connected to a live AI model now?', 'Yes. The assistant uses xAI through the secure Cloudflare Pages backend configured for this website.'],
    ['What happens to conversation history?', 'Conversation history is stored locally in your browser. You can clear or start a new conversation at any time.'],
    ['Can I use the assistant on mobile?', 'Yes. The interface adapts to mobile viewports and includes a full-screen chat mode.'],
  ]

  return (
    <Layout>
      <section className="hero">
        <div className="hero-grid" />
        <div className="orb hero-orb"><span /></div>
        <motion.div className="container hero-content" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }}>
          <div className="eyebrow"><span /> Artificial intelligence · Human direction</div>
          <h1>Think further.<br /><em>Create clearly.</em></h1>
          <p className="hero-lead">A focused AI experience for questions, learning, writing, analysis, and the work between ideas.</p>
          <div className="hero-actions">
            <a className="button primary" href="#assistant">Start a conversation <ArrowRight size={17} /></a>
            <a className="button secondary" href="#capabilities">Explore capabilities</a>
          </div>
          <div className="hero-proof">
            <div><b><Counter value={24} suffix="/7" /></b><span>Always available</span></div>
            <div><b><Counter value={40} suffix="+" /></b><span>Language-ready</span></div>
            <div><b><Counter value={100} suffix="%" /></b><span>Private by design</span></div>
          </div>
        </motion.div>
      </section>

      <section className="section intro" id="capabilities">
        <div className="container">
          <div className="section-heading">
            <div><span className="kicker">01 / ASSISTANT</span><h2>One conversation.<br />Many directions.</h2></div>
            <p>Move from a rough question to a useful result with an interface designed around clarity, context, and momentum.</p>
          </div>
          <div className="feature-grid">
            {[
              [Languages, 'Multilingual', 'Communicate across languages and transform text with context in mind.'],
              [Search, 'Research support', 'Structure questions, compare concepts, and surface useful next steps.'],
              [Code2, 'Coding guidance', 'Explain code, inspect issues, and turn requirements into practical snippets.'],
              [Sparkles, 'Creative work', 'Develop ideas, reshape drafts, and explore original directions.'],
            ].map(([Icon, title, text], i) => (
              <motion.article className="feature-card" key={title as string} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 280 }}>
                <span className="card-index">0{i + 1}</span>
                <div className="feature-icon">{(() => { const C = Icon as typeof Languages; return <C /> })()}</div>
                <h3>{title as string}</h3><p>{text as string}</p><span className="card-link">Explore <ArrowRight size={14} /></span>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="section chat-section">
        <div className="container">
          <Suspense fallback={<div className="chat-loading">Loading assistant…</div>}><Chat /></Suspense>
        </div>
      </section>

      <Suspense fallback={<div className="payments-loading">Loading Test Mode checkout…</div>}><Payments /></Suspense>

      <section className="section insights">
        <div className="container">
          <div className="section-heading">
            <div><span className="kicker">02 / INSIGHTS</span><h2>See the shape<br />of a conversation.</h2></div>
            <p>Illustrative interface visualizations show how assistance can make patterns and choices easier to understand.</p>
          </div>
          <div className="chart-grid">
            <article className="chart-card wide">
              <div className="chart-head"><div><span>ILLUSTRATIVE TREND</span><h3>Assistance flow</h3></div><b>Demo data</b></div>
              <div className="chart-wrap">
                <svg className="line-chart" viewBox="0 0 600 220" role="img" aria-label="Illustrative assistance trend line chart">
                  <defs><linearGradient id="lineFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9077ff" stopOpacity=".38"/><stop offset="1" stopColor="#9077ff" stopOpacity="0"/></linearGradient></defs>
                  {[55,110,165].map(y => <line key={y} x1="20" x2="580" y1={y} y2={y} stroke="#262733"/> )}
                  <path d="M20 166 C75 150 80 138 120 142 S180 154 220 118 S280 82 320 102 S380 98 420 62 S500 76 580 38 L580 210 L20 210 Z" fill="url(#lineFill)"/>
                  <path d="M20 166 C75 150 80 138 120 142 S180 154 220 118 S280 82 320 102 S380 98 420 62 S500 76 580 38" fill="none" stroke="#a894ff" strokeWidth="3"/>
                  {[['20','166'],['120','142'],['220','118'],['320','102'],['420','62'],['580','38']].map(([cx,cy]) => <circle key={cx} cx={cx} cy={cy} r="4" fill="#d8d0ff"/>)}
                </svg>
              </div>
            </article>
            <article className="chart-card">
              <div className="chart-head"><div><span>ILLUSTRATIVE MIX</span><h3>Use areas</h3></div></div>
              <div className="pie-wrap">
                <div className="pie-donut" role="img" aria-label="Illustrative donut chart"><span>Demo<br/><b>mix</b></span></div>
                <div className="pie-legend"><span><i style={{background:'#b8a8ff'}} />Guidance</span><span><i style={{background:'#7b61ff'}} />Creation</span><span><i style={{background:'#4ac7d8'}} />Analysis</span><span><i style={{background:'#d6d3e2'}} />Translation</span></div>
              </div>
            </article>
            <article className="chart-card">
              <div className="chart-head"><div><span>ILLUS. COMPARISON</span><h3>Assisted workflow</h3></div></div>
              <div className="bar-chart">
                {[['Draft',42,78],['Analyze',38,69],['Learn',48,82],['Code',35,74]].map(([name,human,assisted]) =>
                  <div className="bar-row" key={name as string}><b>{name as string}</b><span><i style={{width:`${human}%`}}/><i style={{width:`${assisted}%`}}/></span></div>
                )}
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="section how" id="how">
        <div className="container">
          <div className="center-heading"><span className="kicker">03 / HOW IT WORKS</span><h2>From prompt to progress.</h2></div>
          <div className="steps">
            {[
              [BrainCircuit, 'Define', 'Bring a question, document, idea, or piece of code.'],
              [Zap, 'Interact', 'Converse naturally and refine the result in context.'],
              [ShieldCheck, 'Apply', 'Review the response, verify details, and use what matters.'],
            ].map(([Icon,title,text],i) => (
              <article key={title as string}><span>0{i+1}</span><div>{(() => { const C=Icon as typeof BrainCircuit; return <C /> })()}</div><h3>{title as string}</h3><p>{text as string}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="section faq" id="faq">
        <div className="container faq-grid">
          <div><span className="kicker">04 / FAQ</span><h2>Clear answers,<br />before you begin.</h2></div>
          <div className="faq-list">
            {faqs.map(([q,a],i)=>(
              <article className={activeFaq===i?'faq-item open':'faq-item'} key={q}>
                <button onClick={()=>setActiveFaq(activeFaq===i?-1:i)}><span>{q}</span><b>{activeFaq===i?'−':'+'}</b></button>
                {activeFaq===i && <p>{a}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container cta">
          <div><span className="kicker">START HERE</span><h2>Bring the question.<br />We’ll help shape the answer.</h2></div>
          <a className="button primary" href="#assistant">Open assistant <ArrowRight size={17}/></a>
        </div>
      </section>
    </Layout>
  )
}
