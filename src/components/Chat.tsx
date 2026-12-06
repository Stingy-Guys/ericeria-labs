import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import { Copy, RotateCcw, Square, Trash2, Send, Plus, Maximize2, Minimize2, Check } from 'lucide-react'

type Message = { id: string; role: 'user' | 'assistant'; content: string }

const starters = [
  'Explain a complex topic simply',
  'Help me outline a project',
  'Summarize or translate text',
  'Solve a basic coding question',
]

const STORAGE_KEY = 'ericeria-chat-v1'

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [demo, setDemo] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [copied, setCopied] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setMessages(JSON.parse(saved))
    } catch { /* Ignore malformed local state. */ }
  }, [])
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, busy])

  const send = async (text = input) => {
    const clean = text.trim()
    if (!clean || busy) return
    const user: Message = { id: crypto.randomUUID(), role: 'user', content: clean }
    const next = [...messages, user]
    setMessages(next); setInput(''); setBusy(true); setDemo(false)
    const assistantId = crypto.randomUUID()
    setMessages([...next, { id: assistantId, role: 'assistant', content: '' }])

    const controller = new AbortController()
    abortRef.current = controller
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) }),
        signal: controller.signal,
      })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || `The service returned ${response.status}.`)
      }
      if (!response.body) throw new Error('Streaming is unavailable in this environment.')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        accumulated += decoder.decode(value, { stream: true })
        setMessages(current => current.map(m => m.id === assistantId ? { ...m, content: accumulated } : m))
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setMessages(current => current.map(m => m.id === assistantId ? { ...m, content: m.content || '*Response stopped.*' } : m))
      } else {
        setDemo(true)
        setMessages(current => current.map(m => m.id === assistantId ? {
          ...m,
          content: '### Demonstration mode\nThe xAI service is not configured yet. This interface is working, but no live AI response was generated. Add valid Cloudflare environment values to enable conversations.'
        } : m))
      }
    } finally {
      setBusy(false)
      abortRef.current = null
    }
  }

  const stop = () => abortRef.current?.abort()
  const clear = () => { stop(); setMessages([]); setDemo(false); localStorage.removeItem(STORAGE_KEY) }
  const copy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(id); window.setTimeout(() => setCopied(''), 1500)
  }
  const regenerate = () => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (lastUser) {
      setMessages(messages.slice(0, messages.findIndex(m => m.id === lastUser.id)))
      void send(lastUser.content)
    }
  }

  return (
    <section className={fullscreen ? 'chat-shell fullscreen' : 'chat-shell'} id="assistant" aria-label="AI assistant">
      <aside className="chat-sidebar">
        <button className="new-chat" onClick={clear}><Plus size={17} /> New conversation</button>
        <div className="chat-status"><span /> {demo ? 'Demonstration mode' : 'Service ready'}</div>
        <button className="chat-clear" onClick={clear}><Trash2 size={15} /> Clear history</button>
      </aside>
      <div className="chat-main">
        <div className="chat-head">
          <div><span className="online-dot" /> ERICERIA Assistant <small>{demo ? 'DEMO' : 'xAI integration'}</small></div>
          <button onClick={() => setFullscreen(!fullscreen)} aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}>
            {fullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
          </button>
        </div>
        <div className="messages" role="log" aria-live="polite">
          {messages.length === 0 && (
            <div className="empty-chat">
              <div className="orb small"><span /></div>
              <h3>How can I help?</h3>
              <p>Ask a question, develop an idea, or explore a problem.</p>
              <div className="starters">
                {starters.map((item) => <button key={item} onClick={() => send(item)}>{item}</button>)}
              </div>
            </div>
          )}
          {messages.map((message) => (
            <div key={message.id} className={`message ${message.role}`}>
              <div className="message-avatar">{message.role === 'assistant' ? 'E' : 'Y'}</div>
              <div className="message-content">
                {message.role === 'assistant' ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex, rehypeHighlight]}>{message.content}</ReactMarkdown>
                ) : <p>{message.content}</p>}
                {message.role === 'assistant' && message.content && (
                  <div className="message-actions">
                    <button onClick={() => copy(message.content, message.id)}>{copied === message.id ? <Check size={14} /> : <Copy size={14} />} {copied === message.id ? 'Copied' : 'Copy'}</button>
                    <button onClick={regenerate}><RotateCcw size={14} /> Regenerate</button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && <div className="typing"><i /><i /><i /></div>}
          <div ref={endRef} />
        </div>
        <div className="chat-composer">
          <textarea
            value={input}
            rows={1}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() }
            }}
            placeholder="Ask ERICERIA anything..."
            aria-label="Chat message"
          />
          {busy
            ? <button className="send stop" onClick={stop} aria-label="Stop generation"><Square size={16} fill="currentColor" /></button>
            : <button className="send" onClick={() => send()} disabled={!input.trim()} aria-label="Send message"><Send size={18} /></button>}
        </div>
      </div>
    </section>
  )
}
