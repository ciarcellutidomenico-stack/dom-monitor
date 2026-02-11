import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import StatsCards from './StatsCards'
import ProgettiRecenti from './ProgettiRecenti'
import GraficiOverview from './GraficiOverview'
import LoadingSpinner from '../UI/LoadingSpinner'

export default function Dashboard() {
  const { progetti, scadenze, stats, loading, error } = useApp()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card p-8 text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => window.location.reload()} className="btn-secondary">
          Ricarica
        </button>
      </div>
    )
  }

  // Calculate urgent deadlines
  const scadenzeUrgenti = scadenze.filter(s => {
    if (s.completato) return false
    const scadenza = new Date(s.data)
    const oggi = new Date()
    const diffGiorni = (scadenza - oggi) / (1000 * 60 * 60 * 24)
    return diffGiorni <= 7 && diffGiorni >= 0
  })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome - Compact */}
      <div className="card p-4 bg-gradient-to-r from-primary-600 to-accent-500 text-white">
        <h2 className="text-lg font-display font-bold">
          Dom Monitor
        </h2>
        <p className="text-sm text-white/80">
          Universal Project Manager con AI Assistant
        </p>
      </div>

      {/* Quick Stats - Minimized */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-primary-600">{progetti.length}</div>
          <div className="text-xs text-slate-500 mt-1">Progetti Attivi</div>
        </div>
        <Link to="/scadenze" className="card p-4 text-center hover:shadow-md transition-shadow cursor-pointer">
          <div className="text-2xl font-bold text-amber-600">{scadenzeUrgenti.length}</div>
          <div className="text-xs text-slate-500 mt-1">Scadenze 7gg</div>
        </Link>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-emerald-600">{progetti.filter(p => p.status === 'COMPLETATO').length}</div>
          <div className="text-xs text-slate-500 mt-1">Completati</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-slate-600">
            {progetti.reduce((sum, p) => {
              const todos = 0; // TODO: get from API when available
              return sum + todos;
            }, 0) || '-'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Todo Aperti</div>
        </div>
      </div>

      {/* Main: Progetti Attivi (Full Width) */}
      <ProgettiRecenti progetti={progetti.slice(0, 8)} />

      {/* Scadenze Urgenti - Compatte */}
      {scadenzeUrgenti.length > 0 && (
        <div className="card p-4 border-l-4 border-amber-500">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-900 flex items-center gap-2 text-sm">
              <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
              Scadenze Urgenti (7 giorni)
            </h3>
            <Link 
              to="/scadenze" 
              className="text-xs text-primary-600 hover:text-primary-700 font-medium"
            >
              Vedi tutte →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {scadenzeUrgenti.slice(0, 6).map(scadenza => (
              <Link
                key={scadenza.id}
                to="/scadenze"
                className="p-2 bg-amber-50 rounded text-sm hover:bg-amber-100 transition-colors cursor-pointer"
              >
                <p className="font-medium text-slate-900 truncate">{scadenza.task}</p>
                <p className="text-xs text-amber-700 mt-1">
                  {new Date(scadenza.data).toLocaleDateString('it-IT')}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

