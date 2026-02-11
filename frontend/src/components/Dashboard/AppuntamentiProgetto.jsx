import { useState, useEffect } from 'react'
import { Calendar, Clock, Plus, X } from 'lucide-react'
import { getAppuntamenti, createAppuntamento, deleteAppuntamento } from '../../services/api'
import { formatDate } from '../../utils/formatters'

export default function AppuntamentiProgetto({ progettoId, progettoCliente }) {
  const [appuntamenti, setAppuntamenti] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    titolo: '',
    tipo: 'SICURO',
    data: '',
    note: ''
  })

  useEffect(() => {
    if (progettoId) {
      fetchAppuntamenti()
    }
  }, [progettoId])

  const fetchAppuntamenti = async () => {
    try {
      const response = await getAppuntamenti({ progetto_id: progettoId })
      setAppuntamenti(response.data || [])
    } catch (error) {
      console.error('Errore caricamento appuntamenti:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!formData.titolo.trim()) return

    try {
      await createAppuntamento({
        progetto_id: progettoId,
        ...formData,
        data: formData.tipo === 'SICURO' ? formData.data : null
      })
      setFormData({ titolo: '', tipo: 'SICURO', data: '', note: '' })
      setShowForm(false)
      await fetchAppuntamenti()
    } catch (error) {
      console.error('Errore creazione appuntamento:', error)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Vuoi eliminare questo appuntamento?')) return
    try {
      await deleteAppuntamento(id)
      await fetchAppuntamenti()
    } catch (error) {
      console.error('Errore eliminazione appuntamento:', error)
    }
  }

  const appuntamentiSicuri = appuntamenti.filter(a => a.tipo === 'SICURO')
  const appuntamentiProbabili = appuntamenti.filter(a => a.tipo === 'PROBABILE')

  if (loading) return null

  return (
    <div className="mt-3 space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-600 uppercase">Appuntamenti</span>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
        >
          <Plus className="w-3 h-3" />
          Aggiungi
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="p-2 bg-slate-50 rounded text-xs space-y-2">
          <input
            type="text"
            placeholder="Titolo appuntamento"
            value={formData.titolo}
            onChange={(e) => setFormData({ ...formData, titolo: e.target.value })}
            className="input text-xs w-full"
            required
          />
          <select
            value={formData.tipo}
            onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
            className="input text-xs w-full"
          >
            <option value="SICURO">Sicuro (con data)</option>
            <option value="PROBABILE">Probabile (senza data)</option>
          </select>
          {formData.tipo === 'SICURO' && (
            <input
              type="date"
              value={formData.data}
              onChange={(e) => setFormData({ ...formData, data: e.target.value })}
              className="input text-xs w-full"
              required
            />
          )}
          <div className="flex gap-1">
            <button type="submit" className="btn-primary text-xs px-2 py-1 flex-1">
              Salva
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false)
                setFormData({ titolo: '', tipo: 'SICURO', data: '', note: '' })
              }}
              className="btn-secondary text-xs px-2 py-1"
            >
              Annulla
            </button>
          </div>
        </form>
      )}

      {/* Appuntamenti Sicuri */}
      {appuntamentiSicuri.length > 0 && (
        <div className="space-y-1">
          {appuntamentiSicuri.map(app => (
            <div key={app.id} className="flex items-center gap-2 text-xs bg-emerald-50 p-1.5 rounded">
              <Calendar className="w-3 h-3 text-emerald-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="font-medium text-slate-900">{app.titolo}</span>
                {app.data && (
                  <span className="text-emerald-700 ml-2">{formatDate(app.data)}</span>
                )}
              </div>
              <button
                onClick={() => handleDelete(app.id)}
                className="text-red-600 hover:text-red-700 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Appuntamenti Probabili */}
      {appuntamentiProbabili.length > 0 && (
        <div className="space-y-1">
          {appuntamentiProbabili.map(app => (
            <div key={app.id} className="flex items-center gap-2 text-xs bg-amber-50 p-1.5 rounded">
              <Clock className="w-3 h-3 text-amber-600 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <span className="font-medium text-slate-900">{app.titolo}</span>
                <span className="text-amber-700 ml-2">(da confermare)</span>
              </div>
              <button
                onClick={() => handleDelete(app.id)}
                className="text-red-600 hover:text-red-700 p-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {appuntamenti.length === 0 && !showForm && (
        <p className="text-xs text-slate-400 italic">Nessun appuntamento</p>
      )}
    </div>
  )
}


