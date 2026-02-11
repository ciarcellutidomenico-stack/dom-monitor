import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import http from 'http';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Routes
import progettiRoutes from './routes/progetti.js';
import scadenzeRoutes from './routes/scadenze.js';
import documentiRoutes from './routes/documenti.js';
import todosRoutes from './routes/todos.js';
import chatRoutes from './routes/chat.js';
import appuntamentiRoutes from './routes/appuntamenti.js';

// Config
import { initDatabase } from './config/database.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const WS_PORT = process.env.WS_PORT || 3002;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Routes
app.use('/api/progetti', progettiRoutes);
app.use('/api/scadenze', scadenzeRoutes);
app.use('/api/documenti', documentiRoutes);
app.use('/api/todos', todosRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/appuntamenti', appuntamentiRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Dom Monitor API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      progetti: '/api/progetti',
      chat: '/api/chat'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Errore interno del server',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint non trovato' });
});

// Create HTTP server
const server = http.createServer(app);

// WebSocket Server for real-time chat
const wss = new WebSocketServer({ port: WS_PORT });

const clients = new Map();

wss.on('connection', (ws, req) => {
  const clientId = Date.now().toString();
  clients.set(clientId, ws);
  
  console.log(`WebSocket client connected: ${clientId}`);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      console.log('WebSocket message received:', data);
      
      // Broadcast to all clients (for real-time updates)
      clients.forEach((client, id) => {
        if (client.readyState === ws.OPEN) {
          client.send(JSON.stringify({
            type: 'update',
            data: data,
            timestamp: new Date().toISOString()
          }));
        }
      });
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });

  ws.on('close', () => {
    clients.delete(clientId);
    console.log(`WebSocket client disconnected: ${clientId}`);
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    clients.delete(clientId);
  });

  // Send welcome message
  ws.send(JSON.stringify({
    type: 'connected',
    message: 'Connesso a Dom Monitor WebSocket',
    clientId
  }));
});

// Broadcast function for external use
export function broadcast(data) {
  clients.forEach((client) => {
    if (client.readyState === 1) { // OPEN
      client.send(JSON.stringify(data));
    }
  });
}

// Initialize database and start server
async function startServer() {
  try {
    await initDatabase();
    console.log('✅ Database inizializzato');

    server.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║                    DOM MONITOR SERVER                      ║
╠═══════════════════════════════════════════════════════════╣
║  🚀 API Server:     http://localhost:${PORT}                 ║
║  🔌 WebSocket:      ws://localhost:${WS_PORT}                  ║
║  📁 Environment:    ${process.env.NODE_ENV || 'development'}                        ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Errore avvio server:', error);
    process.exit(1);
  }
}

startServer();

