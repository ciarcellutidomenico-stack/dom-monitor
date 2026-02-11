import { useState, useRef, useEffect } from 'react'
import { Send, Paperclip } from 'lucide-react'

export default function ChatInput({ onSend, disabled, placeholder }) {
  const [messaggio, setMessaggio] = useState('')
  const textareaRef = useRef(null)

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`
    }
  }, [messaggio])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (messaggio.trim() && !disabled) {
      onSend(messaggio.trim())
      setMessaggio('')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t border-slate-200">
      <div className="flex items-end gap-2">
        {/* Attachment button (placeholder for future) */}
        <button
          type="button"
          className="btn-ghost p-2.5 text-slate-400 hover:text-slate-600"
          title="Allega file (coming soon)"
          disabled
        >
          <Paperclip className="w-5 h-5" />
        </button>

        {/* Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={messaggio}
            onChange={(e) => setMessaggio(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || 'Scrivi un messaggio...'}
            disabled={disabled}
            rows={1}
            className="input resize-none min-h-[44px] max-h-[120px] py-3 pr-12"
          />
        </div>

        {/* Send button */}
        <button
          type="submit"
          disabled={disabled || !messaggio.trim()}
          className={`btn-primary p-2.5 ${
            disabled || !messaggio.trim() 
              ? 'opacity-50 cursor-not-allowed' 
              : 'hover:scale-105'
          }`}
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      <p className="text-xs text-slate-400 mt-2 text-center">
        Premi Invio per inviare, Shift+Invio per nuova riga
      </p>
    </form>
  )
}

