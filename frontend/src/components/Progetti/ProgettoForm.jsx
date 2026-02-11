import { useForm } from 'react-hook-form'
import { useApp } from '../../context/AppContext'
import { FASI_ORDINE, FASI_NOMI } from '../../utils/constants'

const BANDI = [
  'ON - Capo II',
  'ON - Capo III',
  'Smart&Start',
  'Resto al Sud',
  'Altro'
]

const TIPOLOGIE = [
  { value: 'Nuova_impresa', label: 'Nuova Impresa' },
  { value: 'Ampliamento', label: 'Ampliamento' },
  { value: 'Trasformazione', label: 'Trasformazione' },
]

const PRIORITIES = ['ALTA', 'NORMALE', 'BASSA']
const STATI = ['ATTIVO', 'COMPLETATO', 'SOSPESO']

export default function ProgettoForm({ progetto, onClose }) {
  const { createProgetto, updateProgetto } = useApp()
  const isEditing = !!progetto

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({
    defaultValues: progetto || {
      cliente: '',
      descrizione: '',
      bando: 'ON - Capo III',
      capo: 'III',
      tipologia: '',
      ateco: '',
      investimento_totale: '',
      opere_murarie: '',
      macchinari: '',
      software: '',
      consulenze: '',
      regione: '',
      provincia: '',
      comune: '',
      fase: 'KICKOFF',
      data_scadenza: '',
      note: '',
      priority: 'NORMALE',
      status: 'ATTIVO'
    }
  })

  const selectedBando = watch('bando')

  const onSubmit = async (data) => {
    try {
      // Convert numeric fields
      const numericFields = ['investimento_totale', 'opere_murarie', 'macchinari', 'software', 'consulenze']
      numericFields.forEach(field => {
        data[field] = data[field] ? parseInt(data[field]) : 0
      })

      // Extract capo from bando
      if (data.bando.includes('Capo II')) {
        data.capo = 'II'
      } else if (data.bando.includes('Capo III')) {
        data.capo = 'III'
      }

      if (isEditing) {
        await updateProgetto(progetto.id, data)
      } else {
        await createProgetto(data)
      }
      
      onClose()
    } catch (error) {
      console.error('Errore salvataggio:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
      {/* Basic Info */}
      <div className="space-y-4">
        <h4 className="font-medium text-slate-900">Informazioni Base</h4>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Cliente *
            </label>
            <input
              type="text"
              {...register('cliente', { required: 'Campo obbligatorio' })}
              className={`input ${errors.cliente ? 'input-error' : ''}`}
              placeholder="Nome cliente/azienda"
            />
            {errors.cliente && (
              <p className="text-red-500 text-xs mt-1">{errors.cliente.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Bando
            </label>
            <select {...register('bando')} className="input">
              {BANDI.map(bando => (
                <option key={bando} value={bando}>{bando}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Descrizione
          </label>
          <textarea
            {...register('descrizione')}
            rows={2}
            className="input"
            placeholder="Breve descrizione del progetto"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tipologia
            </label>
            <select {...register('tipologia')} className="input">
              <option value="">Seleziona...</option>
              {TIPOLOGIE.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Codice ATECO
            </label>
            <input
              type="text"
              {...register('ateco')}
              className="input"
              placeholder="es. 47.99.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Fase
            </label>
            <select {...register('fase')} className="input">
              {FASI_ORDINE.map(fase => (
                <option key={fase} value={fase}>{FASI_NOMI[fase]}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Financial Info */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <h4 className="font-medium text-slate-900">Dati Finanziari (€)</h4>
        
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Investimento Totale
            </label>
            <input
              type="number"
              {...register('investimento_totale')}
              className="input"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Macchinari
            </label>
            <input
              type="number"
              {...register('macchinari')}
              className="input"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Opere Murarie
            </label>
            <input
              type="number"
              {...register('opere_murarie')}
              className="input"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Software
            </label>
            <input
              type="number"
              {...register('software')}
              className="input"
              placeholder="0"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Consulenze
            </label>
            <input
              type="number"
              {...register('consulenze')}
              className="input"
              placeholder="0"
            />
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Il fondo perduto e mutuo agevolato saranno calcolati automaticamente.
        </p>
      </div>

      {/* Location */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <h4 className="font-medium text-slate-900">Localizzazione</h4>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Regione
            </label>
            <input
              type="text"
              {...register('regione')}
              className="input"
              placeholder="Campania"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Provincia
            </label>
            <input
              type="text"
              {...register('provincia')}
              className="input"
              placeholder="Napoli"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Comune
            </label>
            <input
              type="text"
              {...register('comune')}
              className="input"
              placeholder="Napoli"
            />
          </div>
        </div>
      </div>

      {/* Status & Notes */}
      <div className="space-y-4 pt-4 border-t border-slate-200">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Priority
            </label>
            <select {...register('priority')} className="input">
              {PRIORITIES.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Status
            </label>
            <select {...register('status')} className="input">
              {STATI.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Scadenza
            </label>
            <input
              type="date"
              {...register('data_scadenza')}
              className="input"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Note
          </label>
          <textarea
            {...register('note')}
            rows={3}
            className="input"
            placeholder="Note aggiuntive sul progetto..."
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="button" onClick={onClose} className="btn-secondary">
          Annulla
        </button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Salvataggio...' : (isEditing ? 'Salva Modifiche' : 'Crea Progetto')}
        </button>
      </div>
    </form>
  )
}

