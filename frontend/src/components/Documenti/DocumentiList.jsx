import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FileText, Download, Trash2, Upload, Filter, File, FileSpreadsheet, Image } from 'lucide-react'
import Modal from '../UI/Modal'
import DocumentUpload from './DocumentUpload'
import LoadingSpinner from '../UI/LoadingSpinner'
import { formatDate } from '../../utils/formatters'
import api from '../../services/api'

const TIPI_DOCUMENTO = [
  { value: 'BP', label: 'Business Plan', icon: FileText },
  { value: 'PREVENTIVO', label: 'Preventivo', icon: FileSpreadsheet },
  { value: 'CONTRATTO', label: 'Contratto', icon: File },
  { value: 'SAL', label: 'SAL/Rendicontazione', icon: FileText },
  { value: 'PRESENTAZIONE', label: 'Presentazione', icon: FileText },
  { value: 'ALTRO', label: 'Altro', icon: File },
]

export default function DocumentiList() {
  const [documenti, setDocumenti] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtroTipo, setFiltroTipo] = useState('TUTTI')
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    loadDocumenti()
  }, [])

  const loadDocumenti = async () => {
    try {
      setLoading(true)
      const response = await api.getDocumenti()
      setDocumenti(response.data)
    } catch (error) {
      console.error('Errore caricamento documenti:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Sei sicuro di voler eliminare questo documento?')) return
    
    try {
      await api.deleteDocumento(id)
      loadDocumenti()
    } catch (error) {
      console.error('Errore eliminazione:', error)
    }
  }

  const documentiFiltrati = documenti.filter(d => 
    filtroTipo === 'TUTTI' || d.tipo === filtroTipo
  )

  const getDocIcon = (tipo) => {
    const found = TIPI_DOCUMENTO.find(t => t.value === tipo)
    return found ? found.icon : File
  }

  const getDocColor = (tipo) => {
    const colors = {
      BP: 'text-purple-600 bg-purple-100',
      PREVENTIVO: 'text-blue-600 bg-blue-100',
      CONTRATTO: 'text-emerald-600 bg-emerald-100',
      SAL: 'text-orange-600 bg-orange-100',
      ALTRO: 'text-slate-600 bg-slate-100',
    }
    return colors[tipo] || colors.ALTRO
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
            value={filtroTipo}
            onChange={(e) => setFiltroTipo(e.target.value)}
            className="input w-auto"
          >
            <option value="TUTTI">Tutti i tipi</option>
            {TIPI_DOCUMENTO.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>

          <span className="text-sm text-slate-500">
            {documentiFiltrati.length} documenti
          </span>
        </div>

        <button onClick={() => setShowUpload(true)} className="btn-primary">
          <Upload className="w-5 h-5" />
          Carica Documento
        </button>
      </div>

      {/* Stats by type */}
      <div className="grid grid-cols-5 gap-4">
        {TIPI_DOCUMENTO.map(tipo => {
          const count = documenti.filter(d => d.tipo === tipo.value).length
          const Icon = tipo.icon
          return (
            <button
              key={tipo.value}
              onClick={() => setFiltroTipo(tipo.value)}
              className={`stat-card cursor-pointer transition-all ${
                filtroTipo === tipo.value ? 'ring-2 ring-primary-500' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${getDocColor(tipo.value)}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-xl font-bold text-slate-900">{count}</div>
                  <div className="text-xs text-slate-500">{tipo.label}</div>
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documentiFiltrati.map(doc => {
          const Icon = getDocIcon(doc.tipo)
          return (
            <div key={doc.id} className="card p-4 hover:shadow-lg transition-all">
              <div className="flex items-start gap-3">
                <div className={`p-3 rounded-xl ${getDocColor(doc.tipo)}`}>
                  <Icon className="w-6 h-6" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-slate-900 truncate" title={doc.nome}>
                    {doc.nome}
                  </h4>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {doc.tipo}
                  </p>
                  {doc.cliente && (
                    <Link 
                      to={`/progetti/${doc.progetto_id}`}
                      className="text-xs text-primary-600 hover:text-primary-700 mt-1 block"
                    >
                      {doc.cliente}
                    </Link>
                  )}
                  <p className="text-xs text-slate-400 mt-2">
                    Caricato: {formatDate(doc.data_upload)}
                  </p>
                  {doc.note && (
                    <p className="text-xs text-slate-500 mt-1 truncate">{doc.note}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                <a
                  href={`/api/documenti/${doc.id}/download`}
                  className="btn-secondary btn-sm flex-1 justify-center"
                  download
                >
                  <Download className="w-4 h-4" />
                  Scarica
                </a>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="btn-ghost btn-sm text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {documentiFiltrati.length === 0 && (
        <div className="card p-12 text-center">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">Nessun documento trovato</p>
          <button 
            onClick={() => setShowUpload(true)}
            className="btn-primary mt-4"
          >
            <Upload className="w-5 h-5" />
            Carica il primo documento
          </button>
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        title="Carica Documento"
      >
        <DocumentUpload 
          onClose={() => {
            setShowUpload(false)
            loadDocumenti()
          }}
        />
      </Modal>
    </div>
  )
}

