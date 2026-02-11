import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AppProvider } from './context/AppContext'
import ErrorBoundary from './components/UI/ErrorBoundary'
import './index.css'

console.log('🚀 Dom Monitor - Inizializzazione app...')

const rootElement = document.getElementById('root')
if (!rootElement) {
  console.error('❌ Elemento root non trovato!')
} else {
  console.log('✅ Elemento root trovato:', rootElement)
  
  try {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <ErrorBoundary>
          <BrowserRouter>
            <AppProvider>
              <App />
            </AppProvider>
          </BrowserRouter>
        </ErrorBoundary>
      </React.StrictMode>,
    )
    console.log('✅ App renderizzata')
  } catch (error) {
    console.error('❌ Errore nel render:', error)
    rootElement.innerHTML = `<div style="padding: 40px; color: red;"><h1>ERRORE</h1><pre>${error.toString()}</pre><pre>${error.stack}</pre></div>`
  }
}

