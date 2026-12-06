interface Env {
  XAI_API_KEY?: string
  XAI_BASE_URL?: string
  XAI_MODEL?: string
  APP_NAME?: string
  COMPANY_NAME?: string
}

type ChatMessage = { role: 'user' | 'assistant' | 'system'; content: string }

const activeRequests = new Map<string, number>()
const cleanKey = (value: unknown) => typeof value === 'string' ? value.trim().slice(0, 20_000) : ''

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  let body: { messages?: ChatMessage[] }
  try {
    body = await request.json()
  } catch {
    return json({ error: 'Invalid JSON request.' }, 400)
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages : []
  if (!rawMessages.length) return json({ error: 'A non-empty conversation is required.' }, 400)
  if (rawMessages.length > 21) return json({ error: 'The conversation context is too large.' }, 400)

  const messages: ChatMessage[] = rawMessages
    .filter((message) => message && (message.role === 'user' || message.role === 'assistant'))
    .map((message) => ({ role: message.role, content: cleanKey(message.content) }))
    .filter((message) => message.content)
    .slice(-20)

  if (!messages.length) return json({ error: 'No valid text messages were provided.' }, 400)

  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('x-forwarded-for') || 'local'
  const now = Date.now()
  const count = activeRequests.get(ip) || 0
  if (count >= 5) return json({ error: 'Too many requests. Please wait briefly and try again.' }, 429)
  activeRequests.set(ip, count + 1)
  setTimeout(() => activeRequests.set(ip, Math.max((activeRequests.get(ip) || 1) - 1, 0)), 60_000)

  const key = env.XAI_API_KEY
  const model = env.XAI_MODEL
  if (!key || key.includes('REPLACE_WITH') || !model || model.includes('REPLACE_WITH')) {
    return json({
      error: 'xAI integration is not configured. Add XAI_API_KEY and XAI_MODEL in the Cloudflare Pages environment.'
    }, 503)
  }

  const baseUrl = (env.XAI_BASE_URL || 'https://api.x.ai/v1').replace(/\/$/, '')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 60_000)

  try {
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: `You are ERICERIA Assistant, an accurate and helpful general-purpose assistant for ${env.COMPANY_NAME || env.APP_NAME || 'ERICERIA LABS CO., LTD.'}. Be clear, concise, multilingual, and transparent when uncertain. Do not claim access to private or real-time data.`
          },
          ...messages,
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 1200,
      }),
      signal: controller.signal,
    })

    if (!upstream.ok) {
      const detail = await upstream.text()
      console.error('xAI API error', upstream.status, detail.slice(0, 500))
      return json({ error: 'The AI provider returned an error. Please try again shortly.' }, 502)
    }
    if (!upstream.body) return json({ error: 'The AI provider returned no response stream.' }, 502)

    const reader = upstream.body.getReader()
    const decoder = new TextDecoder()
    const encoder = new TextEncoder()

    const stream = new ReadableStream({
      async start(controllerStream) {
        try {
          let buffer = ''
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''
            for (const line of lines) {
              const trimmed = line.trim()
              if (!trimmed.startsWith('data:')) continue
              const payload = trimmed.slice(5).trim()
              if (!payload || payload === '[DONE]') continue
              try {
                const parsed = JSON.parse(payload)
                const text = parsed.choices?.[0]?.delta?.content
                if (typeof text === 'string' && text) controllerStream.enqueue(encoder.encode(text))
              } catch {
                // Ignore provider keepalive or malformed fragments.
              }
            }
          }
          controllerStream.close()
        } catch (error) {
          console.error('AI stream error', error)
          controllerStream.error(error)
        }
      },
      cancel() {
        void reader.cancel()
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch (error) {
    console.error('xAI request failed', error)
    return json({ error: 'The AI request timed out or could not be reached.' }, 504)
  } finally {
    clearTimeout(timeout)
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  })
}
