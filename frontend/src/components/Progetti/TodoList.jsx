import { useState, useEffect } from 'react'
import { CheckCircle2, Circle, Plus, Trash2, Calendar, AlertCircle, GripVertical } from 'lucide-react'
import api from '../../services/api'
import { createScadenza } from '../../services/api'
import { formatDate } from '../../utils/formatters'

const PRIORITA_COLORS = {
  ALTA: 'text-red-600 bg-red-50 border-red-200',
  NORMALE: 'text-blue-600 bg-blue-50 border-blue-200',
  BASSA: 'text-slate-600 bg-slate-50 border-slate-200'
}

export default function TodoList({ progettoId }) {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newTodo, setNewTodo] = useState({
    titolo: '',
    descrizione: '',
    priorita: 'NORMALE',
    deadline: ''
  })

  useEffect(() => {
    if (progettoId) {
      fetchTodos()
    }
  }, [progettoId])

  const fetchTodos = async () => {
    try {
      setLoading(true)
      const response = await api.getTodos({ progetto_id: progettoId })
      setTodos(response.data)
    } catch (error) {
      console.error('Errore caricamento todos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (todoId) => {
    try {
      await api.toggleTodo(todoId)
      await fetchTodos()
    } catch (error) {
      console.error('Errore toggle todo:', error)
    }
  }

  const handleDelete = async (todoId) => {
    if (!confirm('Vuoi eliminare questo task?')) return
    
    try {
      await api.deleteTodo(todoId)
      await fetchTodos()
    } catch (error) {
      console.error('Errore eliminazione todo:', error)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    
    if (!newTodo.titolo.trim()) {
      alert('Inserisci un titolo per il task')
      return
    }

    try {
      // Crea il TODO
      await api.createTodo({
        progetto_id: progettoId,
        ...newTodo
      })
      
      // Se c'è una deadline, crea anche una scadenza collegata
      if (newTodo.deadline) {
        try {
          await createScadenza({
            progetto_id: progettoId,
            task: newTodo.titolo,
            data: newTodo.deadline,
            tipo: 'FOLLOW_UP',
            note: newTodo.descrizione || `Task: ${newTodo.titolo}`
          })
        } catch (scadenzaError) {
          console.warn('Errore creazione scadenza collegata:', scadenzaError)
          // Non bloccare se la scadenza non si crea
        }
      }
      
      setNewTodo({
        titolo: '',
        descrizione: '',
        priorita: 'NORMALE',
        deadline: ''
      })
      setShowForm(false)
      await fetchTodos()
    } catch (error) {
      console.error('Errore creazione todo:', error)
      alert('Errore nella creazione del task')
    }
  }

  const isOverdue = (deadline) => {
    if (!deadline) return false
    return new Date(deadline) < new Date()
  }

  const todosPendenti = todos.filter(t => !t.completato)
  const todosCompletati = todos.filter(t => t.completato)

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-slate-200 rounded w-1/4"></div>
          <div className="h-8 bg-slate-200 rounded"></div>
          <div className="h-8 bg-slate-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-slate-600" />
          <h3 className="font-semibold text-slate-900">To-Do List</h3>
          <span className="text-sm text-slate-500">
            ({todosPendenti.length} aperti)
          </span>
        </div>
        
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary text-sm"
        >
          <Plus className="w-4 h-4" />
          Nuovo Task
        </button>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Form nuovo todo */}
        {showForm && (
          <form onSubmit={handleCreate} className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
            <input
              type="text"
              value={newTodo.titolo}
              onChange={(e) => setNewTodo({ ...newTodo, titolo: e.target.value })}
              placeholder="Titolo task..."
              className="input text-sm"
              autoFocus
            />
            
            <textarea
              value={newTodo.descrizione}
              onChange={(e) => setNewTodo({ ...newTodo, descrizione: e.target.value })}
              placeholder="Descrizione (opzionale)..."
              className="input text-sm"
              rows={2}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Priorità</label>
                <select
                  value={newTodo.priorita}
                  onChange={(e) => setNewTodo({ ...newTodo, priorita: e.target.value })}
                  className="input text-sm"
                >
                  <option value="BASSA">Bassa</option>
                  <option value="NORMALE">Normale</option>
                  <option value="ALTA">Alta</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">Deadline</label>
                <input
                  type="date"
                  value={newTodo.deadline}
                  onChange={(e) => setNewTodo({ ...newTodo, deadline: e.target.value })}
                  className="input text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-ghost text-sm"
              >
                Annulla
              </button>
              <button type="submit" className="btn-primary text-sm">
                Crea Task
              </button>
            </div>
          </form>
        )}

        {/* Lista todos pendenti */}
        {todosPendenti.length === 0 && !showForm ? (
          <div className="text-center py-8 text-slate-400">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>Nessun task aperto. Ottimo lavoro!</p>
            <p className="text-sm mt-1">Clicca "Nuovo Task" per aggiungerne uno.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {todosPendenti.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                isOverdue={isOverdue(todo.deadline)}
              />
            ))}
          </div>
        )}

        {/* Todos completati (collapsible) */}
        {todosCompletati.length > 0 && (
          <details className="mt-6">
            <summary className="cursor-pointer text-sm text-slate-500 font-medium py-2">
              Completati ({todosCompletati.length})
            </summary>
            <div className="space-y-2 mt-2">
              {todosCompletati.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  isOverdue={false}
                />
              ))}
            </div>
          </details>
        )}

        <div className="text-xs text-slate-500 pt-4 border-t border-slate-200">
          💡 <strong>Suggerimento:</strong> Puoi chiedere all'AI di aggiungere o completare task tramite la chat.
        </div>
      </div>
    </div>
  )
}

function TodoItem({ todo, onToggle, onDelete, isOverdue }) {
  return (
    <div className={`
      group flex items-start gap-3 p-3 rounded-lg border transition-all
      ${todo.completato 
        ? 'bg-slate-50 border-slate-200 opacity-60' 
        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
      }
    `}>
      {/* Checkbox */}
      <button
        onClick={() => onToggle(todo.id)}
        className="flex-shrink-0 mt-0.5"
      >
        {todo.completato ? (
          <CheckCircle2 className="w-5 h-5 text-green-600" />
        ) : (
          <Circle className="w-5 h-5 text-slate-400 group-hover:text-slate-600" />
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className={`font-medium ${todo.completato ? 'line-through text-slate-500' : 'text-slate-900'}`}>
              {todo.titolo}
            </p>
            {todo.descrizione && (
              <p className="text-sm text-slate-600 mt-1">{todo.descrizione}</p>
            )}
          </div>
        </div>

        {/* Meta info */}
        <div className="flex items-center gap-3 mt-2">
          {/* Priorità */}
          <span className={`text-xs px-2 py-0.5 rounded border ${PRIORITA_COLORS[todo.priorita]}`}>
            {todo.priorita}
          </span>

          {/* Deadline */}
          {todo.deadline && (
            <div className={`flex items-center gap-1 text-xs ${
              isOverdue && !todo.completato ? 'text-red-600' : 'text-slate-500'
            }`}>
              {isOverdue && !todo.completato && <AlertCircle className="w-3 h-3" />}
              <Calendar className="w-3 h-3" />
              <span>{formatDate(todo.deadline)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Delete button */}
      <button
        onClick={() => onDelete(todo.id)}
        className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-600"
        title="Elimina"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}

