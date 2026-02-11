import { User, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react'
import { formatTime } from '../../utils/formatters'

export default function ChatMessage({ message }) {
  const { tipo, contenuto, timestamp, comandi } = message

  if (tipo === 'error') {
    return (
      <div className="flex items-start gap-3 animate-slide-up">
        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
          <AlertCircle className="w-4 h-4 text-red-500" />
        </div>
        <div className="flex-1">
          <div className="chat-bubble bg-red-50 text-red-600 text-sm">
            {contenuto}
          </div>
        </div>
      </div>
    )
  }

  if (tipo === 'user') {
    return (
      <div className="flex items-start gap-3 justify-end animate-slide-up">
        <div className="flex-1 flex flex-col items-end">
          <div className="chat-bubble-user">
            <p className="text-sm whitespace-pre-wrap">{contenuto}</p>
          </div>
          <span className="text-xs text-slate-400 mt-1">
            {formatTime(timestamp)}
          </span>
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
          <User className="w-4 h-4 text-slate-600" />
        </div>
      </div>
    )
  }

  // Assistant message
  return (
    <div className="flex items-start gap-3 animate-slide-up">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center flex-shrink-0">
        <Sparkles className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1">
        <div className="chat-bubble-assistant">
          <div className="text-sm whitespace-pre-wrap prose prose-sm prose-slate max-w-none">
            {renderContent(contenuto)}
          </div>
        </div>
        
        {/* Commands executed */}
        {comandi && comandi.length > 0 && (
          <div className="mt-2 space-y-1">
            {comandi.map((cmd, idx) => (
              <div 
                key={idx}
                className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg"
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>Comando eseguito: {cmd.tipo}</span>
              </div>
            ))}
          </div>
        )}

        <span className="text-xs text-slate-400 mt-1 inline-block">
          {formatTime(timestamp)}
        </span>
      </div>
    </div>
  )
}

// Simple markdown-like rendering
function renderContent(text) {
  if (!text) return null

  // Split into lines and process
  const lines = text.split('\n')
  const elements = []
  let listItems = []

  lines.forEach((line, idx) => {
    // Bold text
    line = line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    
    // Inline code
    line = line.replace(/`(.+?)`/g, '<code class="bg-slate-200 px-1 rounded text-xs">$1</code>')

    // List items
    if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
      listItems.push(line.trim().substring(2))
      return
    }

    // Numbered list
    const numberedMatch = line.trim().match(/^(\d+)\.\s+(.+)$/)
    if (numberedMatch) {
      listItems.push(`${numberedMatch[1]}. ${numberedMatch[2]}`)
      return
    }

    // Flush list items
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${idx}`} className="list-disc list-inside my-2 space-y-1">
          {listItems.map((item, i) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
          ))}
        </ul>
      )
      listItems = []
    }

    // Regular line
    if (line.trim()) {
      elements.push(
        <p key={idx} dangerouslySetInnerHTML={{ __html: line }} className="mb-2 last:mb-0" />
      )
    } else if (elements.length > 0) {
      elements.push(<br key={`br-${idx}`} />)
    }
  })

  // Flush remaining list items
  if (listItems.length > 0) {
    elements.push(
      <ul key="list-final" className="list-disc list-inside my-2 space-y-1">
        {listItems.map((item, i) => (
          <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
        ))}
      </ul>
    )
  }

  return elements
}

