import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { Upload, X, FileText } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import api from '../../services/api'

const TIPI_DOCUMENTO = [
  { value: 'BP', label: 'Business Plan' },
  { value: 'PREVENTIVO', label: 'Preventivo' },
  { value: 'CONTRATTO', label: 'Contratto' },
  { value: 'SAL', label: 'SAL/Rendicontazione' },
  { value: 'PRESENTAZIONE', label: 'Presentazione' },
  { value: 'ALTRO', label: 'Altro' },
]

export default function DocumentUpload({ onClose }) {
  const { progetti } = useApp()
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)
  const fileInputRef = useRef(null)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      progetto_id: '',
      tipo: 'ALTRO',
      note: ''
    }
  })

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Check file size (50MB max)
      if (selectedFile.size > 50 * 1024 * 1024) {
        setError('File troppo grande. Massimo 50MB.')
        return
      }
      setFile(selectedFile)
      setError(null)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) {
      if (droppedFile.size > 50 * 1024 * 1024) {
        setError('File troppo grande. Massimo 50MB.')
        return
      }
      setFile(droppedFile)
      setError(null)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const removeFile = () => {
    setFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const onSubmit = async (data) => {
    if (!file) {
      setError('Seleziona un file da caricare')
      return
    }

    try {
      setUploading(true)
      setError(null)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('progetto_id', data.progetto_id)
      formData.append('tipo', data.tipo)
      formData.append('note', data.note)

      await api.uploadDocumento(formData)
      onClose()
    } catch (error) {
      console.error('Errore upload:', error)
      setError('Errore durante il caricamento. Riprova.')
    } finally {
      setUploading(false)
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
      {/* File Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all
          ${file ? 'border-primary-300 bg-primary-50' : 'border-slate-300 hover:border-primary-400'}
        `}
      >
        {file ? (
          <div className="flex items-center justify-center gap-4">
            <div className="p-3 bg-primary-100 rounded-xl">
              <FileText className="w-8 h-8 text-primary-600" />
            </div>
            <div className="text-left">
              <p className="font-medium text-slate-900">{file.name}</p>
              <p className="text-sm text-slate-500">{formatFileSize(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={removeFile}
              className="btn-ghost p-2 text-red-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 mb-2">
              Trascina un file qui oppure
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary"
            >
              Seleziona File
            </button>
            <p className="text-xs text-slate-400 mt-3">
              PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, JPG, PNG - Max 50MB
            </p>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          className="hidden"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.xlsm,.xlsb,.ppt,.pptx,.jpg,.jpeg,.png,.txt"
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Form Fields */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Progetto *
        </label>
        <select
          {...register('progetto_id', { required: 'Seleziona un progetto' })}
          className={`input ${errors.progetto_id ? 'input-error' : ''}`}
        >
          <option value="">Seleziona progetto...</option>
          {progetti.map(p => (
            <option key={p.id} value={p.id}>{p.cliente}</option>
          ))}
        </select>
        {errors.progetto_id && (
          <p className="text-red-500 text-xs mt-1">{errors.progetto_id.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Tipo Documento
        </label>
        <select {...register('tipo')} className="input">
          {TIPI_DOCUMENTO.map(t => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Note
        </label>
        <textarea
          {...register('note')}
          rows={2}
          className="input"
          placeholder="Note aggiuntive..."
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="button" onClick={onClose} className="btn-secondary">
          Annulla
        </button>
        <button 
          type="submit" 
          disabled={uploading || !file}
          className="btn-primary"
        >
          {uploading ? 'Caricamento...' : 'Carica Documento'}
        </button>
      </div>
    </form>
  )
}

