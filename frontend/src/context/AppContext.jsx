import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [progetti, setProgetti] = useState([])
  const [scadenze, setScadenze] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)

  console.log('🔵 AppProvider renderizzato', { loading, error, progettiCount: progetti?.length })

  // Fetch all data
  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const [progettiRes, scadenzeRes, statsRes] = await Promise.all([
        api.getProgetti().catch(err => {
          console.error('Errore getProgetti:', err)
          return { data: [] }
        }),
        api.getScadenze().catch(err => {
          console.error('Errore getScadenze:', err)
          return { data: [] }
        }),
        api.getProgettiStats().catch(err => {
          console.error('Errore getProgettiStats:', err)
          return { data: null }
        })
      ])
      
      setProgetti(progettiRes.data || [])
      setScadenze(scadenzeRes.data || [])
      setStats(statsRes.data || null)
      setError(null)
    } catch (err) {
      console.error('Errore fetch dati:', err)
      setError(err.message || 'Errore nel caricamento dati')
      // Set empty arrays to prevent crashes
      setProgetti([])
      setScadenze([])
      setStats(null)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial fetch
  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Refresh data
  const refresh = useCallback(() => {
    fetchData()
  }, [fetchData])

  // Create project
  const createProgetto = useCallback(async (data) => {
    const res = await api.createProgetto(data)
    await fetchData()
    return res.data
  }, [fetchData])

  // Update project
  const updateProgetto = useCallback(async (id, data) => {
    const res = await api.updateProgetto(id, data)
    await fetchData()
    return res.data
  }, [fetchData])

  // Delete project
  const deleteProgetto = useCallback(async (id) => {
    await api.deleteProgetto(id)
    await fetchData()
  }, [fetchData])

  // Create scadenza
  const createScadenza = useCallback(async (data) => {
    const res = await api.createScadenza(data)
    await fetchData()
    return res.data
  }, [fetchData])

  // Toggle scadenza
  const toggleScadenza = useCallback(async (id) => {
    await api.toggleScadenza(id)
    await fetchData()
  }, [fetchData])

  // Delete scadenza
  const deleteScadenza = useCallback(async (id) => {
    await api.deleteScadenza(id)
    await fetchData()
  }, [fetchData])

  // Open chat with project
  const openChat = useCallback((project = null) => {
    setSelectedProject(project)
    setChatOpen(true)
  }, [])

  // Close chat
  const closeChat = useCallback(() => {
    setChatOpen(false)
    setSelectedProject(null)
  }, [])

  const value = {
    // State
    progetti,
    scadenze,
    stats,
    loading,
    error,
    chatOpen,
    selectedProject,
    
    // Actions
    refresh,
    createProgetto,
    updateProgetto,
    deleteProgetto,
    createScadenza,
    toggleScadenza,
    deleteScadenza,
    openChat,
    closeChat,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp deve essere usato dentro AppProvider')
  }
  return context
}

export default AppContext

