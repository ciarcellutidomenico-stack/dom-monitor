# Dom Monitor — Gestione Progetti

## Stato
Funzionante standalone. Backend Express (porta 3001) + Frontend React/Vite (porta 5173).

## Cosa fa
- CRUD progetti consulenza finanza agevolata
- Todo list con priorita' e scadenze
- Gestione scadenze (documentali, pagamenti, riunioni)
- Gestione appuntamenti/calendario
- Upload documenti (max 50MB)
- Chat AI integrata (Claude API)
- WebSocket per aggiornamenti real-time (porta 3002)

## Architettura
- Backend: Express + SQLite (dom_monitor.db)
- Frontend: React 18 + Vite + Tailwind + Headless UI
- AI: Anthropic Claude per assistenza chat (domAnalyst.js)
- WebSocket: porta 3002

## API
```
GET/POST  /api/progetti     — CRUD progetti
GET/POST  /api/todos        — todo list
GET/POST  /api/scadenze     — scadenze
GET/POST  /api/documenti    — upload documenti
GET/POST  /api/appuntamenti — appuntamenti/calendario
POST      /api/chat         — chat AI
```

## File chiave
- `backend/src/server.js` — server Express
- `backend/src/models/` — Project, Scadenza, Documento, TodoItem, Appuntamento
- `backend/src/routes/` — progetti, scadenze, chat, documenti, todos, appuntamenti
- `backend/src/services/domAnalyst.js` — integrazione Claude API
- `backend/src/utils/calculations.js` — calcoli agevolazioni
- `avvia.ps1` — avvio backend + frontend

## Path ATTENZIONE
Il server gira da `C:\Users\Utente\dom-monitor\`, NON da `C:\Dom\projects\dom-monitor\`.
Sono due copie. Le modifiche al codice vanno fatte su `C:\Users\Utente\dom-monitor\`.
Il DB attivo e' `C:\Users\Utente\dom-monitor\backend\dom_monitor.db`.

## Avvio
```powershell
powershell C:\Dom\projects\dom-monitor\avvia.ps1
```

## GitHub
ciarcellutidomenico-stack/dom-monitor

## Upload documenti
- Endpoint: `POST /api/documenti/upload` (multipart form con campo `file`)
- Tipi accettati: PDF, DOC, DOCX, XLS, XLSX, XLSM, XLSB, PPT, PPTX, JPG, PNG, TXT
- Max 50MB
- File salvati in `backend/uploads/[progetto_id]/`
- Frontend: pagina `/documenti` con upload drag-and-drop, filtri per tipo, download

## Regole operative
- MAI creare file temporanei in `C:\Dom\` root — usare cartelle dedicate
- MAI mettere dati template/demo — solo dati reali verificati
- Ogni info inserita nei progetti deve avere fonte (email, call, documento)
- Le azioni da fare vanno nei TODO, non solo nelle note del progetto
- Prima di toccare Dom Monitor: leggere questo CONCLUSIONI.md

## Ultimo stato operativo
- **Data:** 2026-02-11
- **Cosa stavamo facendo:** Pulizia dati falsi, integrazione Gmail API, aggiornamento progetti reali
- **Dove siamo rimasti:** Dom Monitor funzionante con 4 progetti reali, 9 todo verificati, Gmail API attiva
- **Prossima azione:** Valutare integrazione piu' stretta con Digital Dom; aggiungere endpoint documenti upload al root endpoint list

---

## Log modifiche

### 2026-02-11
- Pulizia completa: eliminati 3 documenti template falsi e 30 todo orfani di progetti inesistenti
- Aggiornati 4 progetti reali con info da email Gmail (Mauro/Enrico):
  - RENT4U (Noleggio Auto Riccardo) — aggiornato con info call cliente, fase ANALISI
  - Furgoncini Vintage — confermato Bando ON, todo primo incontro
  - Staltari Sud Srl — aggiunto ATECO 46.31.10, Bando ON escluso
  - Edicola — aggiunto budget 80k da email Mauro
- Creati 9 todo reali con fonte email specifica nelle descrizioni
- Aggiunto supporto file PowerPoint (.ppt/.pptx) in backend e frontend
- Aggiunto tipo documento "PRESENTAZIONE" nella UI
- Caricata Presentazione-Aziendale-Staltari.pptx (scaricata da allegato Gmail Mauro 27/1)
- Integrazione Gmail API funzionante (lettura email da terminale via script Node)

### 2025-02-11
- Progetto creato e funzionante
- API REST complete: progetti, todos, scadenze, documenti, appuntamenti, chat
- Frontend React con Tailwind
- WebSocket real-time su porta 3002
- Chat AI con Claude integrata
- Scritto CONCLUSIONI.md iniziale
