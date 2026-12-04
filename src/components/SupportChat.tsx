import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { supportTopics, type SupportLink, type SupportTopic } from '../lib/faqs'
import { ArrowUpRight, ChatIcon, CloseIcon, SendIcon } from './Icons'
import './SupportChat.css'

type ChatMessage = {
  id: number
  role: 'assistant' | 'user'
  text: string
  links?: SupportLink[]
  suggestions?: string[]
}

type ChatReply = Pick<ChatMessage, 'text' | 'links' | 'suggestions'>

const starterQuestions = [
  'Who is Yuvexa for?',
  'Which pathways can I choose?',
  'How long does it take?',
  'How do I get into the portal?',
]

const initialMessage: ChatMessage = {
  id: 0,
  role: 'assistant',
  text:
    'Hello — I’m the Yuvexa guide. I can clarify pathways, eligibility, time commitment and portal access. What would you like to know?',
  suggestions: starterQuestions,
}

const STOP_WORDS = new Set([
  'a',
  'about',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'but',
  'by',
  'can',
  'do',
  'does',
  'for',
  'from',
  'get',
  'has',
  'have',
  'how',
  'i',
  'if',
  'in',
  'is',
  'it',
  'many',
  'me',
  'much',
  'my',
  'no',
  'not',
  'of',
  'on',
  'or',
  'that',
  'the',
  'this',
  'to',
  'we',
  'what',
  'when',
  'where',
  'which',
  'who',
  'will',
  'with',
  'yes',
  'you',
  'your',
])

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenize(value: string) {
  return normalize(value)
    .split(' ')
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token))
}

function scoreTopic(query: string, topic: SupportTopic) {
  const normalizedQuery = normalize(query)
  const queryWords = new Set(normalizedQuery.split(' '))
  let score = 0

  for (const keyword of topic.keywords) {
    const normalizedKeyword = normalize(keyword)
    if (!normalizedKeyword) continue

    if (normalizedQuery === normalizedKeyword) {
      score += 10
    } else if (normalizedKeyword.includes(' ')) {
      if (normalizedQuery.includes(normalizedKeyword)) score += 6
    } else if (queryWords.has(normalizedKeyword)) {
      score += 3
    }
  }

  const topicTokens = new Set(
    tokenize(`${topic.question} ${topic.keywords.join(' ')}`),
  )
  for (const token of tokenize(query)) {
    if (topicTokens.has(token)) score += 1
  }

  return score
}

function fallbackReply(): ChatReply {
  return {
    text: 'I don’t have a specific answer for that yet. The FAQ covers the essentials, or the team can help with anything personal.',
    links: [
      { label: 'Read the FAQ', href: '#faq' },
      { label: 'Ask the team', href: '#apply' },
    ],
    suggestions: [
      'Who is Yuvexa for?',
      'Which pathways can I choose?',
      'How much does it cost?',
    ],
  }
}

function answerQuestion(question: string): ChatReply {
  const normalized = normalize(question)

  if (!normalized) return fallbackReply()

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)\b/.test(normalized)) {
    return {
      text: 'Hello — what would you like to know about Yuvexa? I can help with pathways, eligibility, time commitment or getting into the portal.',
      suggestions: starterQuestions,
    }
  }

  if (/^(thanks|thank you|that helps|great|perfect)\b/.test(normalized)) {
    return {
      text: 'You’re welcome. If you need a person, the enquiry form at the bottom of the page reaches the team directly.',
      links: [{ label: 'Ask the team', href: '#apply' }],
    }
  }

  let bestTopic: SupportTopic | null = null
  let bestScore = 0

  for (const topic of supportTopics) {
    const score = scoreTopic(question, topic)
    if (score > bestScore) {
      bestTopic = topic
      bestScore = score
    }
  }

  if (!bestTopic || bestScore < 2) return fallbackReply()

  return {
    text: bestTopic.answer,
    links: bestTopic.links,
  }
}

export default function SupportChat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage])
  const launcherRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const messagesRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)

  const closeChat = () => {
    setOpen(false)
    window.requestAnimationFrame(() => launcherRef.current?.focus())
  }

  // Let the browser finish the link's default navigation before the panel
  // unmounts, otherwise the click target can disappear mid-action. Focus is
  // left alone so the destination, not the launcher, keeps the user's place.
  const closeForLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    window.setTimeout(() => setOpen(false), 0)
  }

  const ask = (rawQuestion: string) => {
    const question = rawQuestion.trim()
    if (!question) return

    const reply = answerQuestion(question)
    const userMessage: ChatMessage = {
      id: nextId.current++,
      role: 'user',
      text: question,
    }
    const assistantMessage: ChatMessage = {
      id: nextId.current++,
      role: 'assistant',
      ...reply,
    }

    setMessages((current) => [...current, userMessage, assistantMessage])
    setInput('')
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    ask(input)
  }

  useEffect(() => {
    if (!open) return

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 120)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      window.requestAnimationFrame(() => launcherRef.current?.focus())
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    const container = messagesRef.current
    if (!container || !open) return
    // Keep the greeting readable on short screens; once a conversation
    // starts, follow the latest reply instead.
    container.scrollTop = messages.length > 1 ? container.scrollHeight : 0
  }, [messages, open])

  return (
    <>
      {open && (
        <section
          className="ys-chat-panel"
          id="yuvexa-chat"
          role="dialog"
          aria-labelledby="yuvexa-chat-title"
        >
          <header className="ys-chat-header">
            <div className="ys-chat-heading">
              <span className="ys-chat-mark" aria-hidden="true">
                <img src="/assets/logo-mark.png" alt="" width="18" height="18" />
              </span>
              <div>
                <p className="ys-chat-kicker">Yuvexa guide</p>
                <h2 id="yuvexa-chat-title">Ask a question</h2>
              </div>
            </div>
            <button
              type="button"
              className="ys-chat-close"
              aria-label="Close chat"
              onClick={closeChat}
            >
              <CloseIcon />
            </button>
          </header>

          <div
            className="ys-chat-messages"
            ref={messagesRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
          >
            {messages.map((message, index) => {
              const isLast = index === messages.length - 1

              return (
                <div
                  className={`ys-chat-message ys-chat-message--${message.role}`}
                  key={message.id}
                >
                  <p className="ys-chat-bubble">{message.text}</p>

                  {message.links && message.links.length > 0 && (
                    <div className="ys-chat-links">
                      {message.links.map((link) => (
                        <a
                          key={`${message.id}-${link.href}`}
                          className="ys-chat-link"
                          href={link.href}
                          onClick={closeForLink}
                        >
                          {link.label}
                          <ArrowUpRight />
                        </a>
                      ))}
                    </div>
                  )}

                  {message.suggestions && isLast && (
                    <div
                      className="ys-chat-suggestions"
                      role="group"
                      aria-label="Suggested questions"
                    >
                      {message.suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          className="ys-chat-suggestion"
                          onClick={() => ask(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <form className="ys-chat-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="yuvexa-chat-input">
              Ask the Yuvexa guide a question
            </label>
            <input
              id="yuvexa-chat-input"
              ref={inputRef}
              type="text"
              value={input}
              maxLength={280}
              autoComplete="off"
              placeholder="Ask a question…"
              onChange={(event) => setInput(event.target.value)}
            />
            <button
              type="submit"
              className="ys-chat-send"
              aria-label="Send question"
              disabled={!input.trim()}
            >
              <SendIcon />
            </button>
          </form>

          <p className="ys-chat-note">
            Quick answers from the Yuvexa site. For anything personal,{' '}
            <a href="#apply" onClick={closeForLink}>
              ask the team
            </a>
            .
          </p>
        </section>
      )}

      <button
        ref={launcherRef}
        type="button"
        className="ys-chat-launcher"
        aria-expanded={open}
        aria-controls="yuvexa-chat"
        aria-haspopup="dialog"
        aria-label={open ? 'Close Yuvexa guide' : 'Open Yuvexa guide'}
        onClick={() => (open ? closeChat() : setOpen(true))}
      >
        <ChatIcon />
        <span className="ys-chat-launcher-label">Ask Yuvexa</span>
      </button>
    </>
  )
}
