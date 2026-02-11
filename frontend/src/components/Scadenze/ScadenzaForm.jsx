import { useForm } from 'react-hook-form'
import { useApp } from '../../context/AppContext'

const TIPI_SCADENZA = [
  { value: 'DOMANDA', label: 'Domanda' },
  { value: 'COLLOQUIO', label: 'Colloquio' },
  { value: 'SAL', label: 'SAL/Rendicontazione' },
  { value: 'FOLLOW_UP', label: 'Follow-up' },
]

export default function ScadenzaForm({ progetti, onClose }) {
  const { createScadenza } = useApp()

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: {
      progetto_id: '',
      data: '',
      task: '',
      tipo: 'FOLLOW_UP',
      note: ''
    }
  })

  const onSubmit = async (data) => {
    try {
      await createScadenza(data)
      onClose()
    } catch (error) {
      console.error('Errore creazione scadenza:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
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
          Task *
        </label>
        <input
          type="text"
          {...register('task', { required: 'Campo obbligatorio' })}
          className={`input ${errors.task ? 'input-error' : ''}`}
          placeholder="Descrizione della scadenza..."
        />
        {errors.task && (
          <p className="text-red-500 text-xs mt-1">{errors.task.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Data *
          </label>
          <input
            type="date"
            {...register('data', { required: 'Campo obbligatorio' })}
            className={`input ${errors.data ? 'input-error' : ''}`}
          />
          {errors.data && (
            <p className="text-red-500 text-xs mt-1">{errors.data.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Tipo
          </label>
          <select {...register('tipo')} className="input">
            {TIPI_SCADENZA.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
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
        <button type="submit" disabled={isSubmitting} className="btn-primary">
          {isSubmitting ? 'Salvataggio...' : 'Crea Scadenza'}
        </button>
      </div>
    </form>
  )
}

