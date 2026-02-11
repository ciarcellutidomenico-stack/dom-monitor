// Versione ultra-semplice per test
console.log('🚀 TEST - Inizio script')

const rootElement = document.getElementById('root')
console.log('Root element:', rootElement)

if (rootElement) {
  rootElement.innerHTML = '<h1 style="color: red; padding: 40px;">SE VEDI QUESTO, IL PROBLEMA È IN REACT!</h1>'
  console.log('✅ HTML inserito manualmente')
} else {
  console.error('❌ Root element non trovato!')
}

