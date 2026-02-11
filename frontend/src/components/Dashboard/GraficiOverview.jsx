import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { FASE_COLORS, FASI_NOMI } from '../../utils/constants'

const CHART_COLORS = {
  blue: '#3b82f6',
  yellow: '#f59e0b',
  orange: '#f97316',
  purple: '#a855f7',
  indigo: '#6366f1',
  green: '#22c55e',
  gray: '#6b7280',
}

export default function GraficiOverview({ stats, progetti }) {
  // Prepare data for pie chart - by fase
  const dataByFase = stats?.perFase?.map(item => ({
    name: FASI_NOMI[item.fase] || item.fase,
    value: item.count,
    color: CHART_COLORS[FASE_COLORS[item.fase]] || CHART_COLORS.gray
  })) || []

  // Prepare data for bando distribution
  const dataByBando = stats?.perBando?.map(item => ({
    name: item.bando || 'Non specificato',
    value: item.count,
  })) || []

  const BANDO_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6']

  if (!stats || dataByFase.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="font-display font-semibold text-slate-900 mb-4">
          Overview
        </h3>
        <p className="text-slate-500 text-center py-8">
          Nessun dato disponibile
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progetti per Fase */}
      <div className="card p-6">
        <h3 className="font-display font-semibold text-slate-900 mb-4">
          Progetti per Fase
        </h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={dataByFase}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
              >
                {dataByFase.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 mt-4">
          {dataByFase.slice(0, 6).map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: item.color }}
              />
              <span className="text-slate-600 truncate">{item.name}</span>
              <span className="font-medium text-slate-900 ml-auto">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Progetti per Bando */}
      <div className="card p-6">
        <h3 className="font-display font-semibold text-slate-900 mb-4">
          Per Bando
        </h3>
        <div className="space-y-3">
          {dataByBando.map((item, idx) => {
            const percentage = stats.totale > 0 
              ? Math.round((item.value / stats.totale) * 100) 
              : 0
            return (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">{item.name}</span>
                  <span className="font-medium text-slate-900">{item.value}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: BANDO_COLORS[idx % BANDO_COLORS.length]
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="card p-6 bg-gradient-to-br from-primary-50 to-accent-50">
        <h3 className="font-display font-semibold text-slate-900 mb-4">
          Riepilogo Finanziario
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Fondo Perduto Tot.</span>
            <span className="font-mono font-medium text-emerald-600">
              €{((stats.fondo_perduto_totale || 0) / 1000).toFixed(0)}k
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-slate-600">Mutuo Agevolato Tot.</span>
            <span className="font-mono font-medium text-primary-600">
              €{((stats.mutuo_totale || 0) / 1000).toFixed(0)}k
            </span>
          </div>
          <div className="border-t border-slate-200 pt-3 mt-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-slate-700">Investimento Totale</span>
              <span className="font-mono font-bold text-slate-900">
                €{((stats.investimento_totale || 0) / 1000).toFixed(0)}k
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

