import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MessageCircle, Edit2, Check, X } from 'lucide-react'
import Badge from '../UI/Badge'
import { useApp } from '../../context/AppContext'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { FASI_NOMI } from '../../utils/constants'
import Modal from '../UI/Modal'
import ProgettoForm from '../Progetti/ProgettoForm'
import AppuntamentiProgetto from './AppuntamentiProgetto'

export default function ProgettiRecenti({ progetti }) {
  const { openChat, updateProgetto } = useApp()
  const [editingId, setEditingId] = useState(null)

  if (!progetti || progetti.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="font-display font-semibold text-slate-900 mb-4">
          Progetti Recenti
        </h3>
        <p className="text-slate-500 text-center py-8">
          Nessun progetto trovato. Crea il tuo primo progetto!
        </p>
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex justify-between items-center">
        <h3 className="font-display font-semibold text-slate-900">
          Progetti Recenti
        </h3>
        <Link to="/progetti" className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1">
          Vedi tutti <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="divide-y divide-slate-100">
        {progetti.map((progetto, idx) => (
          <div 
            key={progetto.id}
            className="p-4 hover:bg-slate-50/80 transition-colors animate-slide-up"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="flex items-center gap-4">
              {/* Priority Indicator */}
              <div className={`w-1 h-12 rounded-full ${
                progetto.priority === 'ALTA' ? 'bg-red-500' :
                progetto.priority === 'BASSA' ? 'bg-green-500' : 'bg-amber-500'
              }`} />

              {/* Main Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Link 
                    to={`/progetti/${progetto.id}`}
                    className="font-medium text-slate-900 hover:text-primary-600 truncate"
                  >
                    {progetto.cliente}
                  </Link>
                  <Badge fase={progetto.fase}>
                    {FASI_NOMI[progetto.fase] || progetto.fase}
                  </Badge>
                </div>
                <p className="text-sm text-slate-500 truncate">
                  {progetto.descrizione}
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                  <span>{progetto.bando}</span>
                  <span>{formatCurrency(progetto.investimento_totale)}</span>
                  {progetto.data_scadenza && (
                    <span>Scad: {formatDate(progetto.data_scadenza)}</span>
                  )}
                </div>
                
                {/* Appuntamenti */}
                <AppuntamentiProgetto 
                  progettoId={progetto.id}
                  progettoCliente={progetto.cliente}
                />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openChat(progetto)}
                  className="btn-ghost p-2"
                  title="Chat con Dom Analyst"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setEditingId(progetto.id)}
                  className="btn-ghost p-2"
                  title="Modifica progetto"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <Link 
                  to={`/progetti/${progetto.id}`}
                  className="btn-secondary btn-sm"
                >
                  Dettagli
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingId && (
        <Modal
          isOpen={!!editingId}
          onClose={() => setEditingId(null)}
          title="Modifica Progetto"
          size="lg"
        >
          <ProgettoForm
            progetto={progetti.find(p => p.id === editingId)}
            onClose={() => setEditingId(null)}
          />
        </Modal>
      )}
    </div>
  )
}

