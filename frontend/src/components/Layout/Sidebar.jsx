import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  FolderKanban, 
  Calendar, 
  FileText,
  MessageCircle,
  Settings,
  Zap
} from 'lucide-react'
import { useApp } from '../../context/AppContext'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Progetti', href: '/progetti', icon: FolderKanban },
  { name: 'Scadenze', href: '/scadenze', icon: Calendar },
  { name: 'Documenti', href: '/documenti', icon: FileText },
]

export default function Sidebar() {
  const { openChat, stats } = useApp()

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-slate-50/80 backdrop-blur-xl border-r border-slate-200/80 flex flex-col z-30">
      {/* Logo */}
      <div className="p-6 border-b border-slate-200/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-slate-900">Dom Monitor</h1>
            <p className="text-xs text-slate-500">Finanza Agevolata</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) => 
              isActive ? 'sidebar-item-active' : 'sidebar-item'
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* Stats Summary */}
      {stats && (
        <div className="p-4 mx-4 mb-4 rounded-xl bg-white shadow-sm border border-slate-100">
          <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
            Overview
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Progetti attivi</span>
              <span className="text-sm font-semibold text-slate-900">{stats.attivi || 0}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-slate-600">Completati</span>
              <span className="text-sm font-semibold text-emerald-600">{stats.completati || 0}</span>
            </div>
          </div>
        </div>
      )}

      {/* Dom Analyst Button */}
      <div className="p-4 border-t border-slate-200/80">
        <button 
          onClick={() => openChat()}
          className="w-full btn-primary justify-center"
        >
          <MessageCircle className="w-5 h-5" />
          Dom Analyst
        </button>
      </div>

      {/* Settings */}
      <div className="p-4 border-t border-slate-200/80">
        <button className="sidebar-item w-full">
          <Settings className="w-5 h-5" />
          Impostazioni
        </button>
      </div>
    </aside>
  )
}

