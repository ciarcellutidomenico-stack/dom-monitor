// Componente di test minimale
export default function TestPage() {
  return (
    <div style={{ padding: '40px', background: '#f0f0f0', minHeight: '100vh' }}>
      <h1 style={{ color: 'red', fontSize: '32px' }}>TEST PAGE FUNZIONA!</h1>
      <p style={{ color: 'blue', fontSize: '18px' }}>Se vedi questo, React funziona!</p>
      <button 
        onClick={() => alert('Click funziona!')}
        style={{ padding: '10px 20px', fontSize: '16px', marginTop: '20px' }}
      >
        Test Click
      </button>
    </div>
  )
}

