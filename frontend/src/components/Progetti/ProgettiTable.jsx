import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Edit, Trash2, Eye, MessageCircle, Plus, Filter, Search } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import Badge from '../UI/Badge'
import Modal from '../UI/Modal'
import ProgettoForm from './ProgettoForm'
import LoadingSpinner from '../UI/LoadingSpinner'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { FASI_NOMI, FASI_ORDINE } from '../../utils/constants'

export default function ProgettiTable() {
  try {
    const { progetti, loading, deleteProgetto, openChat } = useApp()
    const [searchParams, setSearchParams] = useSearchParams()
    
    const [filtroFase, setFiltroFase] = useState('TUTTI')
    const [filtroStatus, setFiltroStatus] = useState('TUTTI')
    const [searchQuery, setSearchQuery] = useState('')
    const [ordinamento, setOrdinamento] = useState('data_creazione')
    const [showForm, setShowForm] = useState(false)
    const [editingProject, setEditingProject] = useState(null)
    const [deleteConfirm, setDeleteConfirm] = useState(null)

    // Check for new project param
    useEffect(() => {
      if (searchParams.get('new') === 'true') {
        setShowForm(true)
        setSearchParams({})
      }
    }, [searchParams, setSearchParams])

    // Ensure progetti is always an array
    const progettiArray = Array.isArray(progetti) ? progetti : []
  
  const progettiFiltered = progettiArray
    .filter(p => {
      if (filtroFase !== 'TUTTI' && p.fase !== filtroFase) return false
      if (filtroStatus !== 'TUTTI' && p.status !== filtroStatus) return false
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        return (
          p.cliente?.toLowerCase().includes(query) ||
          p.descrizione?.toLowerCase().includes(query) ||
          p.bando?.toLowerCase().includes(query)
        )
      }
      return true
    })
    .sort((a, b) => {
      if (ordinamento === 'data_creazione') {
        return new Date(b.data_creazione) - new Date(a.data_creazione)
      }
      if (ordinamento === 'investimento_totale') {
        return (b.investimento_totale || 0) - (a.investimento_totale || 0)
      }
      if (ordinamento === 'cliente') {
        return (a.cliente || '').localeCompare(b.cliente || '')
      }
      return 0
    })

  const handleEdit = (progetto) => {
    setEditingProject(progetto)
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (deleteConfirm) {
      await deleteProgetto(deleteConfirm)
      setDeleteConfirm(null)
    }
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditingProject(null)
  }

  const getPriorityIndicator = (priority) => {
    const colors = {
      ALTA: 'bg-red-500',
      NORMALE: 'bg-amber-500',
      BASSA: 'bg-green-500'
    }
    return <div className={`w-2 h-2 rounded-full ${colors[priority] || colors.NORMALE}`} />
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
      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cerca per cliente, descrizione, bando..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            
            <select
              value={filtroFase}
              onChange={(e) => setFiltroFase(e.target.value)}
              className="input w-auto"
            >
              <option value="TUTTI">Tutte le fasi</option>
              {FASI_ORDINE.map(fase => (
                <option key={fase} value={fase}>{FASI_NOMI[fase]}</option>
              ))}
            </select>

            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="input w-auto"
            >
              <option value="TUTTI">Tutti gli stati</option>
              <option value="ATTIVO">Attivo</option>
              <option value="COMPLETATO">Completato</option>
              <option value="SOSPESO">Sospeso</option>
            </select>

            <select
              value={ordinamento}
              onChange={(e) => setOrdinamento(e.target.value)}
              className="input w-auto"
            >
              <option value="data_creazione">Data creazione</option>
              <option value="investimento_totale">Investimento</option>
              <option value="cliente">Cliente</option>
            </select>
          </div>

          {/* New Project Button */}
          <button onClick={() => setShowForm(true)} className="btn-primary">
            <Plus className="w-5 h-5" />
            Nuovo Progetto
          </button>
        </div>

        <div className="mt-3 text-sm text-slate-500">
          {progettiFiltered.length} progetti trovati
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="table">
          <thead className="table-header">
            <tr>
              <th className="table-header-cell">Cliente</th>
              <th className="table-header-cell">Bando / Fase</th>
              <th className="table-header-cell">Investimento</th>
              <th className="table-header-cell">Scadenza</th>
              <th className="table-header-cell">Priority</th>
              <th className="table-header-cell text-right">Azioni</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {progettiFiltered.map((progetto) => (
              <tr key={progetto.id} className="table-row">
                <td className="table-cell">
                  <div>
                    <Link 
                      to={`/progetti/${progetto.id}`}
                      className="font-medium text-slate-900 hover:text-primary-600"
                    >
                      {progetto.cliente}
                    </Link>
                    <p className="text-slate-500 text-xs mt-0.5 max-w-xs truncate">
                      {progetto.descrizione}
                    </p>
                  </div>
                </td>
                <td className="table-cell">
                  <div className="text-sm text-slate-900 mb-1">{progetto.bando}</div>
                  <Badge fase={progetto.fase}>
                    {FASI_NOMI[progetto.fase] || progetto.fase}
                  </Badge>
                </td>
                <td className="table-cell">
                  <div className="font-medium text-slate-900">
                    {formatCurrency(progetto.investimento_totale)}
                  </div>
                  {progetto.fondo_perduto > 0 && (
                    <div className="text-xs text-emerald-600 mt-0.5">
                      FP: {formatCurrency(progetto.fondo_perduto)}
                    </div>
                  )}
                </td>
                <td className="table-cell text-slate-500">
                  {progetto.data_scadenza ? formatDate(progetto.data_scadenza) : '-'}
                </td>
                <td className="table-cell">
                  <div className="flex items-center gap-2">
                    {getPriorityIndicator(progetto.priority)}
                    <span className="text-sm">{progetto.priority}</span>
                  </div>
                </td>
                <td className="table-cell text-right">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      to={`/progetti/${progetto.id}`}
                      className="btn-ghost p-2"
                      title="Visualizza"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => openChat(progetto)}
                      className="btn-ghost p-2 text-emerald-600 hover:text-emerald-700"
                      title="Chat Dom Analyst"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEdit(progetto)}
                      className="btn-ghost p-2"
                      title="Modifica"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(progetto.id)}
                      className="btn-ghost p-2 text-red-600 hover:text-red-700"
                      title="Elimina"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {progettiFiltered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-slate-500">Nessun progetto trovato per i filtri selezionati</p>
          </div>
        )}
      </div>

      {/* Project Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleFormClose}
        title={editingProject ? 'Modifica Progetto' : 'Nuovo Progetto'}
        size="lg"
      >
        <ProgettoForm 
          progetto={editingProject}
          onClose={handleFormClose}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Conferma Eliminazione"
      >
        <div className="p-6">
          <p className="text-slate-600 mb-6">
            Sei sicuro di voler eliminare questo progetto? L'azione è irreversibile.
          </p>
          <div className="flex justify-end gap-3">
            <button 
              onClick={() => setDeleteConfirm(null)} 
              className="btn-secondary"
            >
              Annulla
            </button>
            <button 
              onClick={handleDelete} 
              className="btn-danger"
            >
              Elimina
            </button>
          </div>
        </div>
      </Modal>
    </div>
    )
  } catch (error) {
    console.error('❌ Errore in ProgettiTable:', error)
    return (
      <div className="p-6">
        <div className="card p-8 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-4">Errore in ProgettiTable</h2>
          <pre className="text-xs bg-slate-100 p-3 rounded mb-4 text-left overflow-auto">
            {error.toString()}
            {error.stack && '\n' + error.stack}
          </pre>
          <button onClick={() => window.location.reload()} className="btn-primary">
            Ricarica Pagina
          </button>
        </div>
      </div>
    )
  }
}

