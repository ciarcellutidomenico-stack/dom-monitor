import { useState, useCallback } from 'react'
import api from '../services/api'

export function useChat(progettoId = null) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const sendMessage = useCallback(async (messaggio, progetto = null) => {
    setLoading(true)
    setError(null)

    // Add user message
    const userMessage = {
      tipo: 'user',
      contenuto: messaggio,
      timestamp: new Date().toISOString()
    }
    setMessages(prev => [...prev, userMessage])

    try {
      const response = await api.sendChatMessage({
        messaggio,
        progetto,
        context: 'dom_monitor_dashboard'
      })

      const { risposta, comandi } = response.data

      // Add assistant response
      const assistantMessage = {
        tipo: 'assistant',
        contenuto: risposta,
        timestamp: new Date().toISOString(),
        comandi
      }
      setMessages(prev => [...prev, assistantMessage])

      // Execute commands if any
      if (comandi && comandi.length > 0) {
        for (const comando of comandi) {
          await api.executeChatCommand(comando)
        }
      }

      return { risposta, comandi }
    } catch (err) {
      const errorMessage = {
        tipo: 'error',
        contenuto: 'Errore di connessione con Dom Analyst',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const loadHistory = useCallback(async (progettoId, limit = 20) => {
    try {
      const response = await api.getChatHistory({ progetto_id: progettoId, limit })
      const history = response.data.reverse().flatMap(msg => [
        { tipo: 'user', contenuto: msg.messaggio, timestamp: msg.timestamp },
        { tipo: 'assistant', contenuto: msg.risposta, timestamp: msg.timestamp }
      ])
      setMessages(history)
    } catch (err) {
      console.error('Errore caricamento cronologia:', err)
    }
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    setError(null)
  }, [])

  return {
    messages,
    loading,
    error,
    sendMessage,
    loadHistory,
    clearMessages
  }
}

export default useChat

