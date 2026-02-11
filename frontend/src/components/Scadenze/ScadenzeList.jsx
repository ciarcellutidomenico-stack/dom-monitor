import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, Check, Clock, AlertTriangle, Plus, Filter, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import Modal from '../UI/Modal'
import ScadenzaForm from './ScadenzaForm'
import LoadingSpinner from '../UI/LoadingSpinner'
import { formatDate } from '../../utils/formatters'
import { daysUntil } from '../../utils/dateUtils'

export default function ScadenzeList() {
  const { scadenze, loading, toggleScadenza, deleteScadenza, progetti } = useApp()
  
  const [filtro, setFiltro] = useState('TUTTI')
  const [showForm, setShowForm] = useState(false)

  const scadenzeFiltered = scadenze
    .filter(s => {
      if (filtro === 'COMPLETATE') return s.completato
      if (filtro === 'IN_SCADENZA') {
        const days = daysUntil(s.data)
        return !s.completato && days !== null && days >= 0 && days <= 7
      }
      if (filtro === 'SCADUTE') {
        const days = daysUntil(s.data)
        return !s.completato && days !== null && days < 0
      }
      if (filtro === 'ATTIVE') return !s.completato
      return true
    })
    .sort((a, b) => new Date(a.data) - new Date(b.data))

  const getStatusInfo = (scadenza) => {
    if (scadenza.completato) {
      return { color: 'emerald', icon: Check, text: 'Completata' }
    }
    
    const days = daysUntil(scadenza.data)
    
    if (days === null) return { color: 'slate', icon: Clock, text: 'N/D' }
    if (days < 0) return { color: 'red', icon: AlertTriangle, text: `Scaduta da ${Math.abs(days)} giorni` }
    if (days === 0) return { color: 'red', icon: AlertTriangle, text: 'Scade oggi!' }
    if (days <= 7) return { color: 'amber', icon: Clock, text: `${days} giorni` }
    return { color: 'slate', icon: Calendar, text: `${days} giorni` }
  }

  const getTipoBadgeClass = (tipo) => {
    const classes = {
      DOMANDA: 'badge-purple',
      COLLOQUIO: 'badge-indigo',
      SAL: 'badge-green',
      FOLLOW_UP: 'badge-yellow',
    }
    return classes[tipo] || 'badge-gray'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toolbar */}
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="input w-auto"
          >
            <option value="TUTTI">Tutte le scadenze</option>
            <option value="ATTIVE">Solo attive</option>
            <option value="IN_SCADENZA">In scadenza (7 giorni)</option>
            <option value="SCADUTE">Scadute</option>
            <option value="COMPLETATE">Completate</option>
          </select>

          <span className="text-sm text-slate-500">
            {scadenzeFiltered.length} scadenze
          </span>
        </div>

        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus className="w-5 h-5" />
          Nuova Scadenza
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-slate-100">
              <Calendar className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <div className="stat-value text-xl">{scadenze.length}</div>
              <div className="stat-label">Totali</div>
            </div>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="stat-value text-xl">
                {scadenze.filter(s => {
                  const d = daysUntil(s.data)
                  return !s.completato && d !== null && d >= 0 && d <= 7
                }).length}
              </div>
              <div className="stat-label">Prossimi 7 giorni</div>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-red-100">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <div className="stat-value text-xl">
                {scadenze.filter(s => {
                  const d = daysUntil(s.data)
                  return !s.completato && d !== null && d < 0
                }).length}
              </div>
              <div className="stat-label">Scadute</div>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-100">
              <Check className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="stat-value text-xl">
                {scadenze.filter(s => s.completato).length}
              </div>
              <div className="stat-label">Completate</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scadenze List */}
      <div className="space-y-3">
        {scadenzeFiltered.map(scadenza => {
          const status = getStatusInfo(scadenza)
          const StatusIcon = status.icon

          return (
            <div 
              key={scadenza.id}
              className={`card p-4 flex items-center gap-4 transition-all ${
                scadenza.completato ? 'opacity-60' : ''
              }`}
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleScadenza(scadenza.id)}
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all
                  ${scadenza.completato 
                    ? 'bg-emerald-500 border-emerald-500' 
                    : 'border-slate-300 hover:border-primary-500'
                  }
                `}
              >
                {scadenza.completato && <Check className="w-4 h-4 text-white" />}
              </button>

              {/* Main content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-medium ${scadenza.completato ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {scadenza.task}
                  </span>
                  <span className={getTipoBadgeClass(scadenza.tipo)}>{scadenza.tipo}</span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                  {scadenza.cliente && (
                    <Link 
                      to={`/progetti/${scadenza.progetto_id}`}
                      className="hover:text-primary-600"
                    >
                      {scadenza.cliente}
                    </Link>
                  )}
                  {scadenza.note && (
                    <span className="truncate max-w-xs">{scadenza.note}</span>
                  )}
                </div>
              </div>

              {/* Date & Status */}
              <div className="text-right">
                <div className="font-medium text-slate-900">
                  {formatDate(scadenza.data)}
                </div>
                <div className={`flex items-center gap-1 justify-end text-sm text-${status.color}-600`}>
                  <StatusIcon className="w-4 h-4" />
                  <span>{status.text}</span>
                </div>
              </div>

              {/* Delete */}
              <button
                onClick={() => {
                  if (confirm(`Vuoi eliminare definitivamente la scadenza "${scadenza.task}"?`)) {
                    deleteScadenza(scadenza.id)
                  }
                }}
                className="btn-ghost p-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                title="Elimina scadenza"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )
        })}

        {scadenzeFiltered.length === 0 && (
          <div className="card p-12 text-center">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Nessuna scadenza trovata</p>
          </div>
        )}
      </div>

      {/* New Scadenza Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="Nuova Scadenza"
      >
        <ScadenzaForm 
          progetti={progetti}
          onClose={() => setShowForm(false)}
        />
      </Modal>
    </div>
  )
}

