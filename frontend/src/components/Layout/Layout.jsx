import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import ChatPanel from '../Chat/ChatPanel'
import { useApp } from '../../context/AppContext'

export default function Layout() {
  try {
    const { chatOpen, closeChat, selectedProject, refresh } = useApp()

    return (
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content + Chat Side by Side */}
        <div className="flex-1 flex ml-64">
          {/* Main Content */}
          <div className="flex-1 flex flex-col">
            <Header />
            
            <main className="flex-1 p-6 overflow-auto">
              <Outlet />
            </main>
          </div>

          {/* Chat Panel - Always Visible (like Streamlit) */}
          <div className="w-96 border-l border-slate-200 bg-white flex flex-col">
            <ChatPanel 
              progetto={selectedProject}
              onClose={closeChat}
              onProgettoUpdate={refresh}
            />
          </div>
        </div>
      </div>
    )
  } catch (error) {
    console.error('❌ Errore in Layout:', error)
    return (
      <div style={{ padding: '40px', color: 'red' }}>
        <h1>Errore in Layout</h1>
        <pre>{error.toString()}</pre>
        <pre>{error.stack}</pre>
        <button onClick={() => window.location.reload()}>Ricarica</button>
      </div>
    )
  }
}

