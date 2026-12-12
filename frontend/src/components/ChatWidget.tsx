import { useEffect, useRef, useState, type FormEvent } from 'react'

interface ChatMessage {
  role: 'bot' | 'user'
  text: string
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

const QUICK_PROMPTS = [
  "What are Faris's core skills?",
  'Tell me about his experience',
  'When can he join?',
]

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'bot',
      text: "Hi! I'm Faris's AI assistant. Ask me about his .NET, React, Azure skills, projects, or availability.",
    },
  ])
  const bottomRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading, open])

  async function sendQuestion(text: string) {
    const trimmed = text.trim()
    if (!trimmed || loading) return

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed }),
      })
      const data = await res.json().catch(() => ({}))
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text:
            data.reply ||
            (res.status === 429
              ? 'Too many messages — please wait a minute and try again.'
              : 'Sorry, I could not respond right now. Please try again.'),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Unable to reach the assistant right now (the server may be waking up). Please try again shortly.',
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    void sendQuestion(input)
  }

  return (
    <div className="chat-widget">
      {open && (
        <div className="chat-panel" role="dialog" aria-label="AI Portfolio Assistant">
          <div className="chat-header">
            <div>
              <p className="chat-title">Ask Faris AI</p>
              <p className="chat-subtitle">Powered by Gemini &amp; .NET 10</p>
            </div>
            <button
              type="button"
              className="chat-close"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.role}`}>
                {msg.text}
              </div>
            ))}
            {loading && <div className="chat-bubble bot typing">Thinking...</div>}
            <div ref={bottomRef} />
          </div>

          {messages.length === 1 && !loading && (
            <div className="chat-prompts">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="chat-chip"
                  onClick={() => void sendQuestion(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form className="chat-input-row" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask about skills, projects..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={400}
              disabled={loading}
            />
            <button type="submit" className="chat-send" disabled={loading || !input.trim()}>
              ↗
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chat-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
      >
        <span>{open ? '✕' : 'Ask AI'}</span>
      </button>
    </div>
  )
}
