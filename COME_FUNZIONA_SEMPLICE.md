# Come Funziona - Spiegazione Semplice

## 🎯 IO (Cursor AI) Posso Modificare TUTTO

**Non devi modificare manualmente!** Io posso modificare:
- ✅ `dom-monitor/` (questo progetto)
- ✅ `research-agent/` (progetto principale Dom Analyst)

**Tu mi dici cosa vuoi, io modifico i file.**

---

## 🔄 Due Sistemi, Stessa Memoria

### 1️⃣ **Dom Analyst (Research Agent)**
- **Dove:** `research-agent/app.py` (Streamlit)
- **Cosa fa:** Chat AI con superpowers (ricerca, report, ecc.)
- **Può:** Aggiornare progetti in dom-monitor via API

### 2️⃣ **Dom Monitor (Dashboard)**
- **Dove:** `dom-monitor/` (React + Express)
- **Cosa fa:** Dashboard visuale progetti
- **Ha:** Chat laterale che usa Dom Analyst backend

**Entrambi condividono:**
- ✅ Stesso database SQLite
- ✅ Stesse informazioni progetti
- ✅ Stessa memoria

---

## 📝 Dove Modifico (IO, non tu!)

### Per modificare Dom Analyst:
```
research-agent/
├── core/                    ← IO modifico qui
│   ├── prompts.py          # System prompts
│   ├── tools.py            # Tools disponibili
│   └── router.py           # Routing
└── superpowers/
    └── dom_monitor.py      # Superpower dom-monitor
```

### Per modificare Dashboard:
```
dom-monitor/
├── backend/
│   └── src/
│       └── services/
│           └── domAnalyst.js  ← IO modifico qui
└── frontend/
    └── src/
        └── components/
            └── Chat/          ← IO modifico qui
```

**Tu mi dici cosa vuoi, io modifico i file!**

---

## 🚀 Avvio

```bash
# Terminal 1: Backend
cd dom-monitor/backend
npm run dev

# Terminal 2: Frontend
cd dom-monitor/frontend
npm run dev

# Terminal 3: Dom Analyst (opzionale)
cd research-agent
streamlit run app.py
```

---

## ❓ Problema: localhost:5173 non funziona?

**Possibili cause:**
1. Frontend non avviato → `cd frontend && npm run dev`
2. Porta occupata → Cambia porta in `vite.config.js`
3. Dipendenze mancanti → `npm install` in frontend/

**IO posso sistemare tutto! Dimmi l'errore esatto.**

