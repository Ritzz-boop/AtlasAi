import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, MapPin, Compass, Backpack, DollarSign, Globe, Plane } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import { chatApi } from '../lib/api'

// ── Markdown-lite renderer ────────────────────────────────────────────────────
function renderMarkdown(text) {
  if (!text) return null
  const lines = text.split('\n')
  const elements = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }

    if (/^###\s/.test(line)) {
      elements.push(
        <h4 key={i} className="font-semibold text-neutral-900 dark:text-neutral-100 mt-4 mb-1 text-sm">
          {inlineFormat(line.replace(/^###\s/, ''))}
        </h4>
      )
      i++; continue
    }
    if (/^##\s/.test(line)) {
      elements.push(
        <h3 key={i} className="font-bold text-neutral-900 dark:text-neutral-100 mt-5 mb-1.5 text-base">
          {inlineFormat(line.replace(/^##\s/, ''))}
        </h3>
      )
      i++; continue
    }

    if (/^\d+\.\s/.test(line)) {
      const items = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ''))
        i++
      }
      elements.push(
        <ol key={`ol-${i}`} className="list-none space-y-1.5 my-2">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-2.5 text-sm leading-relaxed">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 flex items-center justify-center text-[11px] font-bold mt-0.5">
                {idx + 1}
              </span>
              <span>{inlineFormat(item)}</span>
            </li>
          ))}
        </ol>
      )
      continue
    }

    if (/^[-•*]\s/.test(line)) {
      const items = []
      while (i < lines.length && /^[-•*]\s/.test(lines[i])) {
        items.push(lines[i].replace(/^[-•*]\s/, ''))
        i++
      }
      elements.push(
        <ul key={`ul-${i}`} className="list-none space-y-1 my-2">
          {items.map((item, idx) => (
            <li key={idx} className="flex gap-2 text-sm leading-relaxed">
              <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-brand-500 mt-2" />
              <span>{inlineFormat(item)}</span>
            </li>
          ))}
        </ul>
      )
      continue
    }

    elements.push(
      <p key={i} className="text-sm leading-relaxed">
        {inlineFormat(line)}
      </p>
    )
    i++
  }
  return <div className="space-y-1">{elements}</div>
}

function inlineFormat(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (/^\*\*[^*]+\*\*$/.test(part))
      return <strong key={i} className="font-semibold text-neutral-900 dark:text-neutral-100">{part.slice(2, -2)}</strong>
    if (/^\*[^*]+\*$/.test(part))
      return <em key={i} className="italic">{part.slice(1, -1)}</em>
    if (/^`[^`]+`$/.test(part))
      return <code key={i} className="font-mono text-[12px] bg-neutral-200 dark:bg-neutral-700 px-1.5 py-0.5 rounded text-brand-600 dark:text-brand-400">{part.slice(1, -1)}</code>
    return part
  })
}

// ── Typewriter hook ───────────────────────────────────────────────────────────
// Given a full string + streaming flag, returns the progressively revealed text.
function useTypewriter(fullText, isStreaming, speed = 18) {
  const [displayed, setDisplayed] = useState('')
  const indexRef = useRef(0)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (!isStreaming) {
      // Snap to full text when done (handles edge cases)
      setDisplayed(fullText)
      return
    }

    // Reset and start fresh when new streaming text arrives
    indexRef.current = 0
    setDisplayed('')

    // Clear any existing timer
    if (intervalRef.current) clearInterval(intervalRef.current)

    // Adaptive speed: shorter texts slower, longer texts faster
    const chars = fullText.length
    const intervalMs = chars > 800 ? 8 : chars > 400 ? 12 : speed

    intervalRef.current = setInterval(() => {
      if (indexRef.current >= fullText.length) {
        clearInterval(intervalRef.current)
        return
      }
      // Advance by 2 chars at a time for speed balance
      indexRef.current = Math.min(indexRef.current + 2, fullText.length)
      setDisplayed(fullText.slice(0, indexRef.current))
    }, intervalMs)

    return () => clearInterval(intervalRef.current)
  }, [fullText, isStreaming])

  return displayed
}

// ── Streaming message bubble ──────────────────────────────────────────────────
function AssistantBubble({ content, isStreaming }) {
  const displayed = useTypewriter(content, isStreaming)
  const showCursor = isStreaming && displayed.length < content.length

  return (
    <div className="text-neutral-800 dark:text-neutral-200 relative">
      {renderMarkdown(displayed)}
      {showCursor && (
        <span
          className="inline-block w-0.5 h-4 bg-brand-500 ml-0.5 rounded-full align-middle"
          style={{ animation: 'cursorBlink 0.9s step-end infinite' }}
        />
      )}
    </div>
  )
}

// ── Typing dots (while fetching) ──────────────────────────────────────────────
function TypingDots() {
  return (
    <div className="flex gap-1.5 items-center h-5 px-1">
      {[0, 0.18, 0.36].map((delay, i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-neutral-400 dark:bg-neutral-500"
          style={{ animation: `typingBounce 1.2s ${delay}s ease-in-out infinite` }}
        />
      ))}
    </div>
  )
}

// ── Suggestions ───────────────────────────────────────────────────────────────
const SUGGESTIONS = [
  { icon: MapPin,     label: 'Best time to visit Goa?',                    color: 'text-rose-500' },
  { icon: Compass,    label: '5-day Rajasthan itinerary',                  color: 'text-amber-500' },
  { icon: Backpack,   label: 'Budget backpacking tips for Southeast Asia', color: 'text-emerald-500' },
  { icon: DollarSign, label: 'How to find cheap flights?',                 color: 'text-blue-500' },
  { icon: Globe,      label: 'Hidden gems in Karnataka',                   color: 'text-purple-500' },
  { icon: Plane,      label: 'What to pack for a beach trip?',             color: 'text-cyan-500' },
]

// ── Main Component ────────────────────────────────────────────────────────────
export default function Chat() {
  // Each message: { role, content, streaming? }
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [fetching, setFetching] = useState(false) // true while waiting for API
  const bottomRef = useRef(null)
  const textareaRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, fetching])

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 160) + 'px'
    }
  }, [input])

  const sendMessage = useCallback(async (text) => {
    const trimmed = text.trim()
    if (!trimmed || fetching) return

    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }])
    setFetching(true)

    try {
      const { data } = await chatApi.send(trimmed)
      const reply = data.reply || ''

      // Add assistant message with streaming=true so typewriter starts
      setMessages((prev) => [...prev, { role: 'assistant', content: reply, streaming: true }])

      // After a delay proportional to text length, mark streaming done
      const duration = Math.min(reply.length * 10, 8000)
      setTimeout(() => {
        setMessages((prev) =>
          prev.map((m, i) => (i === prev.length - 1 ? { ...m, streaming: false } : m))
        )
      }, duration)
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Something went wrong. Please try again.'
      setMessages((prev) => [...prev, { role: 'assistant', content: errMsg, streaming: true }])
      setTimeout(() => {
        setMessages((prev) =>
          prev.map((m, i) => (i === prev.length - 1 ? { ...m, streaming: false } : m))
        )
      }, errMsg.length * 12)
    } finally {
      setFetching(false)
      setTimeout(() => textareaRef.current?.focus(), 50)
    }
  }, [fetching])

  const handleSubmit = (e) => { e.preventDefault(); sendMessage(input) }
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) }
  }

  const isEmpty = messages.length === 0

  return (
    <PageTransition>
      <style>{`
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
          30% { transform: translateY(-6px); opacity: 1; }
        }
        @keyframes cursorBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>

      <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-6rem)]">

        {/* ── Welcome / Empty state ──────────────────────────────────── */}
        <AnimatePresence>
          {isEmpty && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
              transition={{ duration: 0.4 }}
              className="flex-1 flex flex-col items-center justify-center text-center px-4 pb-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center mb-5 shadow-lg shadow-brand-500/30">
                <Sparkles size={26} className="text-white" />
              </div>
              <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-1.5 tracking-tight">
                Atlas AI
              </h1>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-xs mb-10">
                Your personal travel planning assistant. Ask me anything about destinations, itineraries, visas, or packing.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-xl">
                {SUGGESTIONS.map(({ icon: Icon, label, color }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => sendMessage(label)}
                    className="flex items-center gap-3 px-4 py-3.5 rounded-xl text-left
                               border border-neutral-200 dark:border-neutral-800
                               bg-white dark:bg-neutral-900
                               hover:border-neutral-300 dark:hover:border-neutral-700
                               hover:bg-neutral-50 dark:hover:bg-neutral-800
                               transition-all duration-150"
                  >
                    <Icon size={15} className={`${color} flex-shrink-0`} />
                    <span className="text-sm text-neutral-700 dark:text-neutral-300 leading-snug font-medium">{label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Messages ───────────────────────────────────────────────── */}
        {!isEmpty && (
          <div className="flex-1 overflow-y-auto no-scrollbar py-4">
            <div className="space-y-6">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-sm mt-0.5">
                      <Sparkles size={14} className="text-white" />
                    </div>
                  )}

                  <div className={`max-w-[85%] ${
                    msg.role === 'user'
                      ? 'bg-brand-500 text-white px-4 py-3 rounded-2xl rounded-br-md text-sm leading-relaxed'
                      : ''
                  }`}>
                    {msg.role === 'user'
                      ? <span>{msg.content}</span>
                      : <AssistantBubble content={msg.content} isStreaming={!!msg.streaming} />
                    }
                  </div>
                </motion.div>
              ))}

              {/* Dots shown while waiting for API response */}
              {fetching && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 justify-start"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-sm">
                    <Sparkles size={14} className="text-white" />
                  </div>
                  <div className="bg-neutral-100 dark:bg-neutral-800 px-4 py-3 rounded-2xl rounded-bl-md">
                    <TypingDots />
                  </div>
                </motion.div>
              )}

              <div ref={bottomRef} />
            </div>
          </div>
        )}

        {/* ── Input ──────────────────────────────────────────────────── */}
        <div className={`${isEmpty ? '' : 'border-t border-neutral-100 dark:border-neutral-800 pt-4'}`}>
          <form
            onSubmit={handleSubmit}
            className="relative flex items-end gap-2 bg-white dark:bg-neutral-900
                       border border-neutral-200 dark:border-neutral-700
                       rounded-2xl px-4 py-3 shadow-sm
                       focus-within:border-neutral-400 dark:focus-within:border-neutral-500
                       focus-within:ring-4 focus-within:ring-neutral-100 dark:focus-within:ring-neutral-800
                       transition-all duration-150"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about destinations, itineraries, visas, packing…"
              disabled={fetching}
              className="flex-1 resize-none bg-transparent text-sm text-neutral-900 dark:text-neutral-100
                         placeholder-neutral-400 dark:placeholder-neutral-500
                         outline-none leading-relaxed max-h-40 overflow-y-auto no-scrollbar
                         disabled:opacity-60"
              style={{ minHeight: '24px' }}
            />
            <button
              type="submit"
              disabled={fetching || !input.trim()}
              className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center
                         bg-brand-500 hover:bg-brand-600 text-white
                         disabled:opacity-30 disabled:cursor-not-allowed
                         transition-all duration-150 active:scale-95 mb-0.5"
            >
              <Send size={14} strokeWidth={2.5} />
            </button>
          </form>
          <p className="text-center text-[11px] text-neutral-400 dark:text-neutral-600 mt-2">
            Press <kbd className="font-mono font-medium">Enter</kbd> to send · <kbd className="font-mono font-medium">Shift+Enter</kbd> for new line
          </p>
        </div>

      </div>
    </PageTransition>
  )
}
