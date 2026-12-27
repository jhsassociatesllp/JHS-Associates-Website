import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, CalendarCheck, ClipboardCheck, ChevronUp } from 'lucide-react'
import './QuickActionsFab.css'

interface QuickAction {
  key: string
  label: string
  icon: React.ReactNode
  path: string
  hint: string
  variant: 'primary' | 'secondary' | 'mixed'
}

const ACTIONS: QuickAction[] = [
  { key: 'compliance', label: 'Compliance Calendar', hint: 'Due dates, month by month', icon: <ClipboardCheck size={18} />, path: '/compliance-calendar-2026', variant: 'mixed' },
  { key: 'appointment', label: 'Book Appointment', hint: 'Meet our team', icon: <CalendarCheck size={18} />, path: '/book-appointment', variant: 'secondary' },
  { key: 'contact', label: 'Contact Us', hint: 'Write or call us', icon: <Phone size={18} />, path: '/contact', variant: 'primary' },
]

/** Floating button that opens three options: Compliance Calendar, Book Appointment and Contact Us. It sits above the chat assistant when that is switched on. */
export default function QuickActionsFab({ aboveChat = false }: { aboveChat?: boolean }) {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [isOpen])

  const goTo = (path: string) => {
    setIsOpen(false)
    navigate(path)
  }

  return (
    <div className={`quick-fab${aboveChat ? ' quick-fab--above-chat' : ''}`} ref={containerRef}>
      <div className={`quick-fab__menu ${isOpen ? 'quick-fab__menu--open' : ''}`} aria-hidden={!isOpen}>
        {ACTIONS.map((action, index) => (
          <button
            key={action.key}
            type="button"
            className="quick-fab__action"
            style={{ transitionDelay: isOpen ? `${(ACTIONS.length - 1 - index) * 55}ms` : '0ms' }}
            tabIndex={isOpen ? 0 : -1}
            onClick={() => goTo(action.path)}
          >
            <span className="quick-fab__action-text">
              <span className="quick-fab__action-label">{action.label}</span>
              <span className="quick-fab__action-hint">{action.hint}</span>
            </span>
            <span className={`quick-fab__action-icon quick-fab__action-icon--${action.variant}`}>
              {action.icon}
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        className={`quick-fab__toggle${isOpen ? ' quick-fab__toggle--open' : ''}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close quick actions menu' : 'Open quick actions menu'}
        aria-expanded={isOpen}
      >
        <ChevronUp size={24} />
      </button>
    </div>
  )
}
