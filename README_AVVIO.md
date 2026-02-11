# 🚀 Avvio Rapido Dom Monitor

## Problema: localhost:5173 non funziona?

### Soluzione 1: Script PowerShell (PIÙ SEMPLICE)

```powershell
.\avvia.ps1
```

Apre automaticamente backend e frontend in finestre separate.

---

### Soluzione 2: Manuale

**Terminal 1 - Backend:**
```powershell
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

---

### Soluzione 3: Script unificato

```powershell
npm run dev
```

(Deve essere installato `concurrently`: `npm install`)

---

## ✅ Verifica che funziona

1. Backend: http://localhost:3001/api/health
2. Frontend: http://localhost:5173

Se vedi errori, dimmeli e li sistemo!

---

## 📝 IMPORTANTE: IO MODIFICO TUTTO

**Tu NON devi modificare file manualmente!**

- ✅ IO modifico `research-agent/` quando vuoi cambiare Dom Analyst
- ✅ IO modifico `dom-monitor/` quando vuoi cambiare dashboard
- ✅ IO sistemo errori quando qualcosa non funziona

**TU MI DICI COSA VUOI, IO LO FACCIO!**

Vedi `SPIEGAZIONE_FINALE.md` per dettagli.

