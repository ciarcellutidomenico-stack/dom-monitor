import { useState, useEffect, useRef } from 'react'
import { X, Sparkles, AlertCircle } from 'lucide-react'
import ChatMessage from './ChatMessage'
import ChatInput from './ChatInput'
import api from '../../services/api'
import LoadingSpinner from '../UI/LoadingSpinner'

export default function ChatPanel({ progetto, onClose, onProgettoUpdate }) {
  const [messaggi, setMessaggi] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const messagesEndRef = useRef(null)

  // Load chat history for project
  useEffect(() => {
    if (progetto?.id) {
      loadChatHistory()
    } else {
      setMessaggi([])
    }
  }, [progetto?.id])

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messaggi])

  const loadChatHistory = async () => {
    try {
      const response = await api.getChatHistory({ progetto_id: progetto.id, limit: 20 })
      const history = response.data.reverse().flatMap(msg => [
        { tipo: 'user', contenuto: msg.messaggio, timestamp: msg.timestamp },
        { tipo: 'assistant', contenuto: msg.risposta, timestamp: msg.timestamp }
      ])
      setMessaggi(history)
    } catch (error) {
      console.error('Errore caricamento chat:', error)
    }
  }

  const inviaMessaggio = async (messaggio) => {
    if (!messaggio.trim()) return

    const nuovoMessaggio = {
      tipo: 'user',
      contenuto: messaggio,
      timestamp: new Date().toISOString()
    }

    setMessaggi(prev => [...prev, nuovoMessaggio])
    setLoading(true)
    setError(null)

    try {
      const response = await api.sendChatMessage({
        messaggio,
        progetto: progetto,
        context: 'dom_monitor_dashboard'
      })

      const { risposta, comandi } = response.data

      // Add assistant response
      setMessaggi(prev => [...prev, {
        tipo: 'assistant',
        contenuto: risposta,
        timestamp: new Date().toISOString(),
        comandi: comandi
      }])

      // Execute commands if present
      if (comandi && comandi.length > 0) {
        for (const comando of comandi) {
          await executeComando(comando)
        }
      }

    } catch (error) {
      console.error('Errore chat:', error)
      setError('Errore di connessione con Dom Analyst')
      setMessaggi(prev => [...prev, {
        tipo: 'error',
        contenuto: 'Errore di connessione. Riprova.',
        timestamp: new Date().toISOString()
      }])
    } finally {
      setLoading(false)
    }
  }

  const executeComando = async (comando) => {
    try {
      await api.executeChatCommand(comando)
      if (onProgettoUpdate) {
        onProgettoUpdate()
      }
    } catch (error) {
      console.error('Errore esecuzione comando:', error)
    }
  }

  const suggerimenti = progetto ? [
    `Inserisci informazioni nel progetto ${progetto.cliente}`,
    `Aggiorna investimento a €500000`,
    `Il cliente si chiama...`,
    `La regione è Campania, provincia Napoli`,
    'Quali sono le prossime scadenze?',
    'Passa alla fase successiva'
  ] : [
    'Mostrami i progetti attivi',
    'Calcola agevolazioni per €500000',
    'Quali scadenze ho questa settimana?',
    'Come funziona il Bando ON?'
  ]

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-slate-900">Dom Analyst</h3>
            <p className="text-xs text-slate-500">
              {progetto ? `Progetto: ${progetto.cliente}` : 'Chat generale'}
            </p>
          </div>
        </div>
        {onClose && (
          <button 
            onClick={onClose}
            className="btn-ghost p-2"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {messaggi.length === 0 && (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-primary-300 mx-auto mb-4" />
            <h4 className="font-display font-semibold text-slate-900 mb-2">
              Ciao! Sono Dom Analyst
            </h4>
            <p className="text-sm text-slate-500 mb-6 max-w-xs mx-auto">
              Il tuo assistente AI per progetti di finanza agevolata. Come posso aiutarti?
            </p>

            {/* Suggestions */}
            <div className="space-y-2">
              <p className="text-xs text-slate-400 uppercase tracking-wider">Suggerimenti</p>
              {suggerimenti.map((suggerimento, idx) => (
                <button
                  key={idx}
                  onClick={() => inviaMessaggio(suggerimento)}
                  className="block w-full text-left px-4 py-2 text-sm text-slate-600 
                           bg-slate-50 rounded-xl hover:bg-primary-50 hover:text-primary-700
                           transition-colors"
                >
                  {suggerimento}
                </button>
              ))}
            </div>
          </div>
        )}

        {messaggi.map((msg, idx) => (
          <ChatMessage key={idx} message={msg} />
        ))}

        {loading && (
          <div className="flex items-center gap-3 text-slate-500">
            <LoadingSpinner size="sm" />
            <span className="text-sm">Dom Analyst sta scrivendo...</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <ChatInput 
        onSend={inviaMessaggio} 
        disabled={loading}
        placeholder={progetto ? `Chiedi di ${progetto.cliente}...` : 'Scrivi a Dom Analyst...'}
      />
    </div>
  )
}

