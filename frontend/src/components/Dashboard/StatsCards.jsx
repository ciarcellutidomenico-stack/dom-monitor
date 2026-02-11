import { 
  FolderKanban, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  Euro
} from 'lucide-react'
import { formatCurrency } from '../../utils/formatters'

export default function StatsCards({ stats, progetti, scadenzeUrgenti }) {
  const cards = [
    {
      title: 'Progetti Totali',
      value: stats?.totale || progetti?.length || 0,
      icon: FolderKanban,
      color: 'primary',
      subtext: `${stats?.attivi || 0} attivi`
    },
    {
      title: 'Investimento Totale',
      value: formatCurrency(stats?.investimento_totale || 0),
      icon: Euro,
      color: 'emerald',
      subtext: `FP: ${formatCurrency(stats?.fondo_perduto_totale || 0)}`
    },
    {
      title: 'In Istruttoria',
      value: stats?.perFase?.find(f => f.fase === 'ISTRUTTORIA')?.count || 0,
      icon: Clock,
      color: 'indigo',
      subtext: 'In attesa delibera'
    },
    {
      title: 'Scadenze Urgenti',
      value: scadenzeUrgenti,
      icon: AlertTriangle,
      color: scadenzeUrgenti > 0 ? 'amber' : 'slate',
      subtext: 'Prossimi 7 giorni'
    },
    {
      title: 'Completati',
      value: stats?.completati || 0,
      icon: CheckCircle,
      color: 'emerald',
      subtext: 'Progetti conclusi'
    },
    {
      title: 'Tasso Successo',
      value: stats?.totale > 0 
        ? `${Math.round((stats?.completati || 0) / stats.totale * 100)}%` 
        : '-',
      icon: TrendingUp,
      color: 'violet',
      subtext: 'Basato su completati'
    },
  ]

  const getColorClasses = (color) => {
    const colors = {
      primary: 'bg-primary-100 text-primary-600',
      emerald: 'bg-emerald-100 text-emerald-600',
      indigo: 'bg-indigo-100 text-indigo-600',
      amber: 'bg-amber-100 text-amber-600',
      violet: 'bg-violet-100 text-violet-600',
      slate: 'bg-slate-100 text-slate-600',
    }
    return colors[color] || colors.primary
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card, idx) => (
        <div 
          key={idx} 
          className="stat-card animate-slide-up"
          style={{ animationDelay: `${idx * 50}ms` }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className={`p-2.5 rounded-xl ${getColorClasses(card.color)}`}>
              <card.icon className="w-5 h-5" />
            </div>
          </div>
          <div className="stat-value">{card.value}</div>
          <div className="stat-label">{card.title}</div>
          <div className="text-xs text-slate-400 mt-1">{card.subtext}</div>
        </div>
      ))}
    </div>
  )
}

