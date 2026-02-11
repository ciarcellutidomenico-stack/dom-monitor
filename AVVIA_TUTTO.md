# 🚀 Come Avviare Dom Monitor

## Problema: localhost:5173 non funziona?

**Soluzione rapida:**

### 1. Installa dipendenze (se mancanti)

```powershell
# Dalla root dom-monitor
npm run install:all
```

### 2. Avvia backend e frontend

**Opzione A: Script unificato (consigliato)**
```powershell
npm run dev
```

**Opzione B: Terminal separati**

Terminal 1 (Backend):
```powershell
cd backend
npm run dev
```

Terminal 2 (Frontend):
```powershell
cd frontend
npm run dev
```

### 3. Verifica

- Backend: http://localhost:3001/api/health
- Frontend: http://localhost:5173

---

## ❌ Se ancora non funziona

**Controlla:**
1. Node.js installato? `node --version` (deve essere >= 18)
2. Porta 5173 occupata? Cambia in `frontend/vite.config.js`
3. Porta 3001 occupata? Cambia in `backend/src/server.js`

**Dimmi l'errore esatto e lo sistemo!**

