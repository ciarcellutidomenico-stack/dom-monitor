# 🚀 GUIDA AVVIO DOM MONITOR

## PRIMO AVVIO (Setup Iniziale)

### 1. Installa dipendenze (se non fatto)
```powershell
npm run install:all
```

### 2. Configura variabili ambiente
Crea file `.env` in `backend/`:
```
ANTHROPIC_API_KEY=your_api_key_here
```
*(Opzionale - funziona anche senza)*

### 3. Setup database
```powershell
cd backend
npm run setup:db
cd ..
```

### 4. Avvia tutto
```powershell
npm run dev
```

Questo avvia:
- Backend su `http://localhost:3001`
- Frontend su `http://localhost:5173`

---

## AVVII SUCCESSIVI

### Avvio Normale
```powershell
npm run dev
```

### Se serve ricreare database (dopo modifiche schema)
1. **Ferma il backend** (CTRL+C nel terminale dove gira)
2. Ricrea database:
```powershell
cd backend
npm run setup:db
cd ..
```
3. Riavvia:
```powershell
npm run dev
```

---

## COMANDI UTILI

### Avvio separato (se serve)
```powershell
# Solo backend
npm run dev:backend

# Solo frontend (in altro terminale)
npm run dev:frontend
```

### Vedere processi attivi
```powershell
# Vedere porte occupate
netstat -ano | findstr :3001
netstat -ano | findstr :5173

# Killare processo per PID
taskkill /PID <numero> /F
```

### Reset completo
```powershell
# Ferma tutto (CTRL+C)
# Ricrea database
cd backend
npm run setup:db
# Riavvia
cd ..
npm run dev
```

---

## 🐛 PROBLEMI COMUNI

### "Database locked" o "EBUSY"
**Causa:** Backend ancora in esecuzione
**Soluzione:** 
1. CTRL+C nel terminale
2. Se non basta: `taskkill /IM node.exe /F`
3. Poi: `npm run setup:db`

### "Port already in use"
**Causa:** Processo su porta 3001 o 5173
**Soluzione:**
```powershell
# Trova PID
netstat -ano | findstr :3001
# Killa processo
taskkill /PID <numero> /F
```

### Frontend non si connette
**Verifica:** Backend è avviato su http://localhost:3001
**Testa:** Apri http://localhost:3001/api/health

---

## 📂 STRUTTURA DATABASE

Dopo `npm run setup:db` viene creato `backend/dom_monitor.db` con:
- **5 progetti** di esempio
- **7 todo items** di esempio
- **6 scadenze** di esempio
- **4 documenti** mock
- **12 fasi bando**

