import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Response interceptor for error handling
api.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message)
    return Promise.reject(error)
  }
)

// Progetti
export const getProgetti = (params) => api.get('/progetti', { params })
export const getProgetto = (id) => api.get(`/progetti/${id}`)
export const createProgetto = (data) => api.post('/progetti', data)
export const updateProgetto = (id, data) => api.put(`/progetti/${id}`, data)
export const updateProgettoFase = (id, fase) => api.patch(`/progetti/${id}/fase`, { fase })
export const deleteProgetto = (id) => api.delete(`/progetti/${id}`)
export const getProgettiStats = () => api.get('/progetti/stats')
export const calcolaAgevolazioni = (data) => api.post('/progetti/calcola-agevolazioni', data)

// Scadenze
export const getScadenze = (params) => api.get('/scadenze', { params })
export const getScadenza = (id) => api.get(`/scadenze/${id}`)
export const createScadenza = (data) => api.post('/scadenze', data)
export const updateScadenza = (id, data) => api.put(`/scadenze/${id}`, data)
export const toggleScadenza = (id) => api.patch(`/scadenze/${id}/toggle`)
export const deleteScadenza = (id) => api.delete(`/scadenze/${id}`)
export const getScadenzeStats = () => api.get('/scadenze/stats')

// Documenti
export const getDocumenti = (params) => api.get('/documenti', { params })
export const getDocumento = (id) => api.get(`/documenti/${id}`)
export const uploadDocumento = (formData) => api.post('/documenti/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
})
export const updateDocumento = (id, data) => api.put(`/documenti/${id}`, data)
export const deleteDocumento = (id) => api.delete(`/documenti/${id}`)

// Todos
export const getTodos = (params) => api.get('/todos', { params })
export const getTodo = (id) => api.get(`/todos/${id}`)
export const createTodo = (data) => api.post('/todos', data)
export const updateTodo = (id, data) => api.put(`/todos/${id}`, data)
export const toggleTodo = (id) => api.post(`/todos/${id}/toggle`)
export const deleteTodo = (id) => api.delete(`/todos/${id}`)
export const reorderTodos = (items) => api.post('/todos/reorder', { items })
export const getTodosStats = (params) => api.get('/todos/stats', { params })

// Chat
export const sendChatMessage = (data) => api.post('/chat', data)
export const executeChatCommand = (comando) => api.post('/chat/comandi', comando)
export const getChatHistory = (params) => api.get('/chat/history', { params })

// Appuntamenti
export const getAppuntamenti = (params) => api.get('/appuntamenti', { params })
export const getAppuntamento = (id) => api.get(`/appuntamenti/${id}`)
export const createAppuntamento = (data) => api.post('/appuntamenti', data)
export const updateAppuntamento = (id, data) => api.put(`/appuntamenti/${id}`, data)
export const deleteAppuntamento = (id) => api.delete(`/appuntamenti/${id}`)

// Health check
export const healthCheck = () => api.get('/health')

export default {
  getProgetti,
  getProgetto,
  createProgetto,
  updateProgetto,
  updateProgettoFase,
  deleteProgetto,
  getProgettiStats,
  calcolaAgevolazioni,
  getScadenze,
  getScadenza,
  createScadenza,
  updateScadenza,
  toggleScadenza,
  deleteScadenza,
  getScadenzeStats,
  getDocumenti,
  getDocumento,
  uploadDocumento,
  updateDocumento,
  deleteDocumento,
  getTodos,
  getTodo,
  createTodo,
  updateTodo,
  toggleTodo,
  deleteTodo,
  reorderTodos,
  getTodosStats,
  sendChatMessage,
  executeChatCommand,
  getChatHistory,
  healthCheck
}

