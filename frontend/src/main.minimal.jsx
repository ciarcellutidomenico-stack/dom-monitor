// Versione minimale con React
import React from 'react'
import ReactDOM from 'react-dom/client'

console.log('🚀 TEST MINIMAL - Inizio')

function TestApp() {
  return (
    <div style={{ padding: '40px', background: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: 'red', fontSize: '32px' }}>REACT FUNZIONA!</h1>
      <p style={{ color: 'blue', fontSize: '18px' }}>Se vedi questo, React si è montato correttamente!</p>
    </div>
  )
}

const rootElement = document.getElementById('root')
if (rootElement) {
  console.log('✅ Root trovato, montando React...')
  ReactDOM.createRoot(rootElement).render(<TestApp />)
  console.log('✅ React montato')
} else {
  console.error('❌ Root non trovato!')
}

