import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Dashboard from './components/Dashboard/Dashboard'
import ProgettiTable from './components/Progetti/ProgettiTable'
import ProgettoDetail from './components/Progetti/ProgettoDetail'
import ScadenzeList from './components/Scadenze/ScadenzeList'
import DocumentiList from './components/Documenti/DocumentiList'
import TestPage from './components/TestPage'

console.log('📦 App.jsx - Tutti gli import completati')

function App() {
  console.log('📱 App component renderizzato')
  
  try {
    return (
      <Routes>
        <Route path="/test" element={<TestPage />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="progetti" element={<ProgettiTable />} />
          <Route path="progetti/:id" element={<ProgettoDetail />} />
          <Route path="scadenze" element={<ScadenzeList />} />
          <Route path="documenti" element={<DocumentiList />} />
        </Route>
      </Routes>
    )
  } catch (error) {
    console.error('❌ Errore in App:', error)
    return (
      <div style={{ padding: '20px', color: 'red' }}>
        <h1>Errore in App</h1>
        <pre>{error.toString()}</pre>
        <pre>{error.stack}</pre>
      </div>
    )
  }
}

export default App

