import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export function useProjects() {
  const [progetti, setProgetti] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProgetti = useCallback(async () => {
    try {
      setLoading(true)
      const response = await api.getProgetti()
      setProgetti(response.data)
      setError(null)
    } catch (err) {
      setError(err.message || 'Errore caricamento progetti')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchProgetti()
  }, [fetchProgetti])

  const createProgetto = async (data) => {
    const response = await api.createProgetto(data)
    await fetchProgetti()
    return response.data
  }

  const updateProgetto = async (id, data) => {
    const response = await api.updateProgetto(id, data)
    await fetchProgetti()
    return response.data
  }

  const deleteProgetto = async (id) => {
    await api.deleteProgetto(id)
    await fetchProgetti()
  }

  return {
    progetti,
    loading,
    error,
    refresh: fetchProgetti,
    createProgetto,
    updateProgetto,
    deleteProgetto
  }
}

export default useProjects

