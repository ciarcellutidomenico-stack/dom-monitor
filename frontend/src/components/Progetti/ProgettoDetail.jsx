import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { 
  ArrowLeft, Edit, MessageCircle, Trash2, Calendar, 
  FileText, Euro, MapPin, Building, Clock, ChevronDown, ChevronUp
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import Badge from '../UI/Badge'
import Modal from '../UI/Modal'
import ProgettoForm from './ProgettoForm'
import FaseSelector from './FaseSelector'
import NoteEditor from './NoteEditor'
import TodoList from './TodoList'
import DocumentiList from '../Documenti/DocumentiList'
import LoadingSpinner from '../UI/LoadingSpinner'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { FASI_NOMI } from '../../utils/constants'
import api from '../../services/api'

export default function ProgettoDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { openChat, deleteProgetto, refresh } = useApp()
  
  const [progetto, setProgetto] = useState(null)
  const [scadenze, setScadenze] = useState([])
  const [documenti, setDocumenti] = useState([])
  const [loading, setLoading] = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const [showFaseSelector, setShowFaseSelector] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    loadProgetto()
  }, [id])

  const loadProgetto = async () => {
    try {
      setLoading(true)
      const [progettoRes, scadenzeRes, documentiRes] = await Promise.all([
        api.getProgetto(id),
        api.getScadenze({ progetto_id: id }),
        api.getDocumenti({ progetto_id: id })
      ])
      setProgetto(progettoRes.data)
      setScadenze(scadenzeRes.data)
      setDocumenti(documentiRes.data)
    } catch (error) {
      console.error('Errore caricamento progetto:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    await deleteProgetto(id)
    navigate('/progetti')
  }

  const handleFaseUpdate = async (nuovaFase) => {
    try {
      await api.updateProgettoFase(id, nuovaFase)
      setShowFaseSelector(false)
      loadProgetto()
      refresh()
    } catch (error) {
      console.error('Errore aggiornamento fase:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!progetto) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-500 mb-4">Progetto non trovato</p>
        <Link to="/progetti" className="btn-secondary">
          Torna ai progetti
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="btn-ghost p-2">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-display font-bold text-slate-900">
              {progetto.cliente}
            </h1>
            <p className="text-slate-500">{progetto.descrizione}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openChat(progetto)}
            className="btn-primary"
          >
            <MessageCircle className="w-5 h-5" />
            Dom Analyst
          </button>
          <button
            onClick={() => setShowEdit(true)}
            className="btn-secondary"
          >
            <Edit className="w-5 h-5" />
            Modifica
          </button>
          <button
            onClick={() => setDeleteConfirm(true)}
            className="btn-ghost text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Badge fase={progetto.fase} size="lg">
            {FASI_NOMI[progetto.fase] || progetto.fase}
          </Badge>
          <button 
            onClick={() => setShowFaseSelector(true)}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Cambia fase →
          </button>
        </div>
        <div className="flex items-center gap-6 text-sm text-slate-500">
          <span>Bando: <strong className="text-slate-900">{progetto.bando}</strong></span>
          <span>Status: <strong className="text-slate-900">{progetto.status}</strong></span>
          <span>Priority: <strong className="text-slate-900">{progetto.priority}</strong></span>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════ */}
      {/*           SEZIONI PRIORITARIE (SEMPRE VISIBILI)      */}
      {/* ═══════════════════════════════════════════════════ */}
      
      <div className="space-y-6">
        {/* 1. NOTE PROGETTO */}
        <NoteEditor progetto={progetto} onUpdate={loadProgetto} />

        {/* 2. TO-DO LIST */}
        <TodoList progettoId={progetto.id} />

        {/* 3. DOCUMENTI */}
        <DocumentiList progettoId={progetto.id} />
      </div>

      {/* ═══════════════════════════════════════════════════ */}
      {/*         DETTAGLI SECONDARI (COLLAPSABLE)            */}
      {/* ═══════════════════════════════════════════════════ */}
      
      <div className="mt-8">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full px-6 py-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition-colors flex items-center justify-between group"
        >
          <div className="flex items-center gap-2">
            <Building className="w-5 h-5 text-slate-600" />
            <span className="font-semibold text-slate-700">
              Dettagli Progetto (Dati Tecnici)
            </span>
          </div>
          {showDetails ? (
            <ChevronUp className="w-5 h-5 text-slate-600 group-hover:text-slate-900 transition-colors" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-600 group-hover:text-slate-900 transition-colors" />
          )}
        </button>

        {showDetails && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
            {/* Financial Info */}
            {progetto.investimento_totale > 0 && (
              <div className="card p-6">
                <h3 className="font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Euro className="w-5 h-5 text-primary-500" />
                  Dati Finanziari
                </h3>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-slate-500">Investimento</div>
                    <div className="text-lg font-bold text-slate-900">
                      {formatCurrency(progetto.investimento_totale)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-500">Fondo Perduto</div>
                    <div className="text-lg font-bold text-emerald-600">
                      {formatCurrency(progetto.fondo_perduto)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-slate-500">Mutuo</div>
                    <div className="text-lg font-bold text-primary-600">
                      {formatCurrency(progetto.mutuo_agevolato)}
                    </div>
                  </div>
                </div>

                {(progetto.macchinari > 0 || progetto.opere_murarie > 0 || progetto.software > 0 || progetto.consulenze > 0) && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="text-sm text-slate-500 mb-2">Ripartizione</div>
                    <div className="grid grid-cols-2 gap-2">
                      {progetto.macchinari > 0 && (
                        <div className="p-2 bg-slate-50 rounded text-xs">
                          <div className="text-slate-500">Macchinari</div>
                          <div className="font-semibold">{formatCurrency(progetto.macchinari)}</div>
                        </div>
                      )}
                      {progetto.opere_murarie > 0 && (
                        <div className="p-2 bg-slate-50 rounded text-xs">
                          <div className="text-slate-500">Opere</div>
                          <div className="font-semibold">{formatCurrency(progetto.opere_murarie)}</div>
                        </div>
                      )}
                      {progetto.software > 0 && (
                        <div className="p-2 bg-slate-50 rounded text-xs">
                          <div className="text-slate-500">Software</div>
                          <div className="font-semibold">{formatCurrency(progetto.software)}</div>
                        </div>
                      )}
                      {progetto.consulenze > 0 && (
                        <div className="p-2 bg-slate-50 rounded text-xs">
                          <div className="text-slate-500">Consulenze</div>
                          <div className="font-semibold">{formatCurrency(progetto.consulenze)}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Info Attività */}
            <div className="card p-6">
              <h3 className="font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Building className="w-5 h-5 text-primary-500" />
                Info Attività
              </h3>
              <div className="space-y-3">
                {progetto.regione && (
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Location</span>
                    <span className="text-sm font-medium">{progetto.comune}, {progetto.provincia} ({progetto.regione})</span>
                  </div>
                )}
                {progetto.tipologia && (
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Tipologia</span>
                    <span className="text-sm font-medium">{progetto.tipologia.replace('_', ' ')}</span>
                  </div>
                )}
                {progetto.ateco && (
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">ATECO</span>
                    <span className="text-sm font-mono">{progetto.ateco}</span>
                  </div>
                )}
                {progetto.requisiti_soddisfatti && (
                  <div>
                    <div className="text-sm text-slate-500 mb-1">Requisiti</div>
                    <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded">{progetto.requisiti_soddisfatti}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Date Importanti */}
            <div className="card p-6">
              <h3 className="font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary-500" />
                Date Importanti
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Creazione</span>
                  <span className="font-medium">{formatDate(progetto.data_creazione)}</span>
                </div>
                {progetto.data_scadenza && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Scadenza</span>
                    <span className="font-medium text-red-600">{formatDate(progetto.data_scadenza)}</span>
                  </div>
                )}
                {progetto.data_colloquio_1 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Colloquio 1</span>
                    <span className="font-medium">{formatDate(progetto.data_colloquio_1)}</span>
                  </div>
                )}
                {progetto.data_colloquio_2 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Colloquio 2</span>
                    <span className="font-medium">{formatDate(progetto.data_colloquio_2)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Scadenze Legacy */}
            {scadenze.length > 0 && (
              <div className="card p-6">
                <h3 className="font-display font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary-500" />
                  Scadenze Generiche ({scadenze.length})
                </h3>
                <div className="space-y-2">
                  {scadenze.map(scadenza => (
                    <div 
                      key={scadenza.id}
                      className={`p-2 rounded text-sm ${
                        scadenza.completato ? 'bg-slate-50 line-through text-slate-400' : 'bg-amber-50'
                      }`}
                    >
                      <div className="font-medium">{scadenza.task}</div>
                      <div className="text-xs mt-1">{formatDate(scadenza.data)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEdit}
        onClose={() => setShowEdit(false)}
        title="Modifica Progetto"
        size="lg"
      >
        <ProgettoForm 
          progetto={progetto}
          onClose={() => {
            setShowEdit(false)
            loadProgetto()
          }}
        />
      </Modal>

      {/* Fase Selector Modal */}
      <Modal
        isOpen={showFaseSelector}
        onClose={() => setShowFaseSelector(false)}
        title="Cambia Fase Progetto"
      >
        <FaseSelector 
          currentFase={progetto.fase}
          onSelect={handleFaseUpdate}
          onClose={() => setShowFaseSelector(false)}
        />
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={deleteConfirm}
        onClose={() => setDeleteConfirm(false)}
        title="Conferma Eliminazione"
      >
        <div className="p-6">
          <p className="text-slate-600 mb-6">
            Sei sicuro di voler eliminare il progetto "{progetto.cliente}"? 
            L'azione è irreversibile.
          </p>
          <div className="flex justify-end gap-3">
            <button onClick={() => setDeleteConfirm(false)} className="btn-secondary">
              Annulla
            </button>
            <button onClick={handleDelete} className="btn-danger">
              Elimina
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

