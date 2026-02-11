import { useState, useEffect } from 'react'
import { Save, Edit3, Eye, EyeOff } from 'lucide-react'
import api from '../../services/api'

export default function NoteEditor({ progetto, onUpdate }) {
  const [note, setNote] = useState(progetto?.note || '')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [originalNote, setOriginalNote] = useState(progetto?.note || '')

  useEffect(() => {
    setNote(progetto?.note || '')
    setOriginalNote(progetto?.note || '')
  }, [progetto])

  const handleSave = async () => {
    try {
      setIsSaving(true)
      await api.updateProgetto(progetto.id, { note })
      setOriginalNote(note)
      setIsEditing(false)
      if (onUpdate) onUpdate()
    } catch (error) {
      console.error('Errore salvataggio note:', error)
      alert('Errore nel salvataggio delle note')
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setNote(originalNote)
    setIsEditing(false)
    setShowPreview(false)
  }

  // Simple markdown-to-HTML rendering
  const renderMarkdown = (text) => {
    if (!text) return ''
    
    let html = text
      // Headers
      .replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold mt-4 mb-2">$1</h1>')
      // Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      // Lists
      .replace(/^\- (.*$)/gim, '<li class="ml-4">• $1</li>')
      .replace(/^(\d+)\. (.*$)/gim, '<li class="ml-4">$1. $2</li>')
      // Line breaks
      .replace(/\n/g, '<br />')

    return html
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Edit3 className="w-5 h-5 text-slate-600" />
          <h3 className="font-semibold text-slate-900">Note Progetto</h3>
        </div>
        
        <div className="flex items-center gap-2">
          {isEditing && (
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="btn-ghost text-sm"
              title={showPreview ? "Nascondi anteprima" : "Mostra anteprima"}
            >
              {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
          
          {!isEditing ? (
            <button
              onClick={() => setIsEditing(true)}
              className="btn-secondary text-sm"
            >
              Modifica
            </button>
          ) : (
            <>
              <button
                onClick={handleCancel}
                className="btn-ghost text-sm"
                disabled={isSaving}
              >
                Annulla
              </button>
              <button
                onClick={handleSave}
                className="btn-primary text-sm"
                disabled={isSaving || note === originalNote}
              >
                <Save className="w-4 h-4" />
                {isSaving ? 'Salvataggio...' : 'Salva'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {!isEditing ? (
          // View mode
          <div className="prose prose-slate max-w-none">
            {note ? (
              <div 
                dangerouslySetInnerHTML={{ __html: renderMarkdown(note) }}
                className="text-slate-700"
              />
            ) : (
              <p className="text-slate-400 italic">Nessuna nota. Clicca "Modifica" per aggiungere note al progetto.</p>
            )}
          </div>
        ) : (
          // Edit mode
          <div className="space-y-4">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full min-h-[300px] p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 font-mono text-sm"
              placeholder="Scrivi note qui... 

Supporta markdown:
# Titolo H1
## Titolo H2
### Titolo H3

**grassetto**
*corsivo*

- Lista punto 1
- Lista punto 2

1. Lista numerata
2. Secondo punto"
            />

            {showPreview && note && (
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-xs text-slate-500 uppercase font-semibold mb-3">Anteprima</p>
                <div 
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(note) }}
                  className="prose prose-slate max-w-none text-slate-700"
                />
              </div>
            )}

            <div className="text-xs text-slate-500">
              <p>💡 <strong>Suggerimento:</strong> Puoi anche chiedere all'AI di aggiornare le note tramite la chat.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


