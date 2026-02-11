import { CheckCircle, Circle } from 'lucide-react'
import { FASI_ORDINE, FASI_NOMI, FASE_COLORS } from '../../utils/constants'

const COLOR_CLASSES = {
  blue: 'bg-blue-500',
  yellow: 'bg-amber-500',
  orange: 'bg-orange-500',
  purple: 'bg-purple-500',
  indigo: 'bg-indigo-500',
  green: 'bg-emerald-500',
  gray: 'bg-slate-400',
}

const HOVER_CLASSES = {
  blue: 'hover:bg-blue-50 hover:border-blue-300',
  yellow: 'hover:bg-amber-50 hover:border-amber-300',
  orange: 'hover:bg-orange-50 hover:border-orange-300',
  purple: 'hover:bg-purple-50 hover:border-purple-300',
  indigo: 'hover:bg-indigo-50 hover:border-indigo-300',
  green: 'hover:bg-emerald-50 hover:border-emerald-300',
  gray: 'hover:bg-slate-50 hover:border-slate-300',
}

export default function FaseSelector({ currentFase, onSelect, onClose }) {
  const currentIndex = FASI_ORDINE.indexOf(currentFase)

  return (
    <div className="p-6">
      <p className="text-sm text-slate-500 mb-6">
        Seleziona la nuova fase per il progetto. Le fasi precedenti saranno considerate completate.
      </p>

      <div className="space-y-2">
        {FASI_ORDINE.map((fase, index) => {
          const isCompleted = index < currentIndex
          const isCurrent = fase === currentFase
          const color = FASE_COLORS[fase] || 'gray'

          return (
            <button
              key={fase}
              onClick={() => onSelect(fase)}
              disabled={isCurrent}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all
                ${isCurrent 
                  ? 'bg-primary-50 border-primary-300 cursor-default' 
                  : `bg-white border-slate-200 ${HOVER_CLASSES[color]} cursor-pointer`
                }
              `}
            >
              {/* Step indicator */}
              <div className="flex items-center justify-center w-8 h-8 rounded-full">
                {isCompleted ? (
                  <CheckCircle className="w-6 h-6 text-emerald-500" />
                ) : isCurrent ? (
                  <div className={`w-4 h-4 rounded-full ${COLOR_CLASSES[color]} ring-4 ring-primary-200`} />
                ) : (
                  <Circle className="w-6 h-6 text-slate-300" />
                )}
              </div>

              {/* Phase info */}
              <div className="flex-1 text-left">
                <div className={`font-medium ${isCurrent ? 'text-primary-700' : 'text-slate-900'}`}>
                  {FASI_NOMI[fase]}
                </div>
                <div className="text-xs text-slate-500">
                  Fase {index + 1} di {FASI_ORDINE.length}
                </div>
              </div>

              {/* Color indicator */}
              <div className={`w-3 h-3 rounded-full ${COLOR_CLASSES[color]}`} />

              {/* Current badge */}
              {isCurrent && (
                <span className="badge-indigo">Corrente</span>
              )}
            </button>
          )
        })}
      </div>

      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
        <button onClick={onClose} className="btn-secondary">
          Annulla
        </button>
      </div>
    </div>
  )
}

