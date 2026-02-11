import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Search, Bell, Plus, RefreshCw } from 'lucide-react'
import { useApp } from '../../context/AppContext'

const pageTitles = {
  '/': 'Dashboard',
  '/progetti': 'Progetti',
  '/scadenze': 'Scadenze',
  '/documenti': 'Documenti',
}

export default function Header() {
  const location = useLocation()
  const { refresh, loading } = useApp()
  const [searchQuery, setSearchQuery] = useState('')

  const getPageTitle = () => {
    const path = location.pathname
    if (path.startsWith('/progetti/')) return 'Dettaglio Progetto'
    return pageTitles[path] || 'Dom Monitor'
  }

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900">
            {getPageTitle()}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {new Date().toLocaleDateString('it-IT', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long', 
              year: 'numeric' 
            })}
          </p>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cerca progetti..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-64"
            />
          </div>

          {/* Refresh Button */}
          <button 
            onClick={refresh}
            disabled={loading}
            className="btn-ghost p-2.5"
            title="Aggiorna dati"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {/* Notifications */}
          <button className="btn-ghost p-2.5 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          {/* New Project */}
          <Link to="/progetti?new=true" className="btn-primary">
            <Plus className="w-5 h-5" />
            Nuovo Progetto
          </Link>
        </div>
      </div>
    </header>
  )
}

