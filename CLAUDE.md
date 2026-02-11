# CLAUDE.md

## Project Overview

Dom Monitor è una dashboard React+Express+SQLite per gestione progetti di finanza agevolata, con integrazione AI (Dom Analyst).

## Tech Stack

- **Frontend**: React + Vite (porta 5173)
- **Backend**: Express + SQLite (porta 3001)
- **WebSocket**: ws (porta 3002)
- **AI**: Integrazione con Dom Analyst via API

## Commands

```bash
npm run dev              # Avvia backend + frontend insieme (concurrently)
npm run dev:backend      # Solo backend
npm run dev:frontend     # Solo frontend
npm run build            # Build frontend per produzione
npm run install:all      # Installa dipendenze di tutto
```

## REGOLA DEV SERVER (OBBLIGATORIA)

**MAI lanciare il server senza prima controllare e liberare le porte.**

Sequenza OBBLIGATORIA prima di `npm run dev`:

```bash
# 1. Controlla TUTTE le porte
netstat -ano | findstr :3001
netstat -ano | findstr :3002
netstat -ano | findstr :5173

# 2. Chiudi OGNI processo trovato
taskkill /PID <pid> /F

# 3. SOLO DOPO avvia
npm run dev
```

**Regole:**
1. **MAI lanciare senza prima controllare le porte**
2. **MAI accettare porte alternative** (5174, 3003, ecc.) - chiudi l'occupante e usa quella giusta
3. **SEMPRE chiudere PRIMA, avviare DOPO**
4. Se il server è già attivo e funziona: lascialo (nodemon/vite fanno hot reload)

## Architecture

```
dom-monitor/
├── backend/                    # Express + SQLite (porta 3001)
│   ├── src/
│   │   ├── server.js          # Entry point
│   │   ├── config/
│   │   │   ├── claude.js      # Config API Anthropic
│   │   │   └── database.js    # SQLite connection
│   │   ├── models/            # Modelli dati (Project, TodoItem, Scadenza, Documento)
│   │   ├── routes/            # API routes (progetti, chat, todos, scadenze)
│   │   └── services/
│   │       └── domAnalyst.js  # Logica AI principale
│   └── dom_monitor.db         # Database SQLite
│
└── frontend/                   # React + Vite (porta 5173)
    └── src/
        ├── App.jsx
        └── components/
            ├── Chat/          # Chat panel laterale
            ├── Dashboard/     # Vista dashboard
            └── Progetti/      # Gestione progetti
```

## Porte

| Servizio | Porta | Descrizione |
|----------|-------|-------------|
| Backend API | 3001 | Express REST API |
| WebSocket | 3002 | Real-time updates |
| Frontend | 5173 | Vite dev server |
