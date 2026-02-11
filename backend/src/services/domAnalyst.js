import { getAnthropicClient, CLAUDE_CONFIG } from '../config/claude.js';
import Project from '../models/Project.js';
import Scadenza from '../models/Scadenza.js';
import TodoItem from '../models/TodoItem.js';
import { calcolaAgevolazioni } from '../utils/calculations.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class DomAnalystService {
  constructor() {
    this.documentiPath = path.join(__dirname, '../../documents/');
    this.documentiCaricati = null;
  }

  // Carica documenti locali per il contesto
  caricaDocumenti() {
    if (this.documentiCaricati) {
      return this.documentiCaricati;
    }

    const docs = {};
    
    try {
      const files = fs.readdirSync(this.documentiPath);
      
      for (const file of files) {
        const filePath = path.join(this.documentiPath, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isFile()) {
          // Per file di testo, leggi il contenuto
          if (file.endsWith('.txt') || file.endsWith('.md')) {
            docs[file] = fs.readFileSync(filePath, 'utf-8');
          } else {
            // Per altri file, solo metadati
            docs[file] = `[File: ${file}, Dimensione: ${stat.size} bytes]`;
          }
        }
      }
    } catch (error) {
      console.log('Nessun documento trovato in documents/:', error.message);
    }

    this.documentiCaricati = docs;
    return docs;
  }

  // Chat principale con Dom Analyst
  async chatWithDomAnalyst(messaggio, progettiContext, progettoCorrente = null) {
    const client = getAnthropicClient();
    
    // Se non c'è API key, usa mock response
    if (!client) {
      return this.mockResponse(messaggio, progettiContext, progettoCorrente);
    }

    const documenti = this.caricaDocumenti();

    const systemPrompt = `
Sei Dom Analyst, un AI specializzato integrato in Dom Monitor dashboard per gestione progetti di finanza agevolata.

HAI ACCESSO A:
- Documenti business plan approvati (distributori automatici)
- Schema operativo Bando ON completo  
- Linee guida Invitalia e normative
- Tutti i progetti cliente in corso

DOCUMENTI DISPONIBILI:
${Object.keys(documenti).length > 0 ? Object.keys(documenti).join(', ') : 'Nessun documento caricato'}

PUOI ESEGUIRE QUESTI COMANDI (includi nel testo se vuoi eseguirli):
- [COMANDO:AGGIORNA_PROGETTO:progetto_id:JSON_FIELDS] - Aggiorna qualsiasi campo del progetto (formato JSON: {"campo":"valore","campo2":"valore2"})
- [COMANDO:AGGIORNA_FASE:progetto_id:NUOVA_FASE] - Aggiorna fase progetto
- [COMANDO:AGGIORNA_NOTE:progetto_id:testo_nota] - Aggiorna o sostituisci note progetto
- [COMANDO:AGGIUNGI_NOTE:progetto_id:testo_da_aggiungere] - Aggiungi testo alle note esistenti
- [COMANDO:AGGIUNGI_TODO:progetto_id:titolo:descrizione:priorita:deadline] - Crea task (priorità: ALTA/NORMALE/BASSA, deadline opzionale YYYY-MM-DD)
- [COMANDO:COMPLETA_TODO:todo_id] - Marca todo come completato
- [COMANDO:AGGIUNGI_SCADENZA:progetto_id:data:task:tipo] - Crea scadenza generica
- [COMANDO:CALCOLA_AGEVOLAZIONI:investimento:macchinari:software] - Calcola fondo perduto e mutuo

CAMPI PROGETTO DISPONIBILI PER AGGIORNA_PROGETTO:
- cliente (stringa)
- descrizione (stringa)
- bando (stringa: "ON - Capo II", "ON - Capo III", "Smart&Start", "Resto al Sud", "Altro")
- tipologia (stringa: "Nuova_impresa", "Ampliamento", "Trasformazione")
- ateco (stringa, es: "47.99.00")
- investimento_totale (numero)
- opere_murarie (numero)
- macchinari (numero)
- software (numero)
- consulenze (numero)
- regione (stringa)
- provincia (stringa)
- comune (stringa)
- fase (stringa: KICKOFF, RICERCA, BUSINESS_PLAN, DOMANDA, ISTRUTTORIA, COLLOQUIO_1, INTEGRAZIONI, COLLOQUIO_2, CONCESSIONE, REALIZZAZIONE, SAL, COMPLETATO)
- data_scadenza (stringa formato YYYY-MM-DD)
- priority (stringa: "ALTA", "NORMALE", "BASSA")
- status (stringa: "ATTIVO", "COMPLETATO", "SOSPESO")
- requisiti_soddisfatti (stringa)
- vincoli_attivi (stringa)

ESEMPIO COMANDO AGGIORNA_PROGETTO:
[COMANDO:AGGIORNA_PROGETTO:proj_123:{"cliente":"Nuovo Cliente","investimento_totale":500000,"regione":"Campania","provincia":"Napoli","comune":"Napoli"}]

FASI DISPONIBILI BANDO ON:
KICKOFF, RICERCA, BUSINESS_PLAN, DOMANDA, ISTRUTTORIA, COLLOQUIO_1, INTEGRAZIONI, COLLOQUIO_2, CONCESSIONE, REALIZZAZIONE, SAL, COMPLETATO

TIPI SCADENZA:
DOMANDA, COLLOQUIO, SAL, FOLLOW_UP

REGOLE BANDO ON:
- Capo II: Nuove imprese under 35/donne, fondo perduto 20%
- Capo III: Ampliamento attività, fondo perduto 15%
- Max opere murarie: 30% investimento
- Max software: 5% investimento
- Max consulenze: 5% investimento
- Copertura totale: 90% (fondo perduto + mutuo agevolato)
- Vincoli: 3 anni beni, 5 anni delocalizzazione

STILE COMUNICAZIONE:
- Diretto, zero fronzoli, efficace
- Numeri sempre con fonte o indicazione STIMA
- Replica struttura documenti approvati
- Mai promettere esito positivo bandi
- Rispondi in italiano

QUANDO L'UTENTE CHIEDE DI INSERIRE/AGGIORNARE INFORMAZIONI NEL PROGETTO:
- Se l'utente dice "inserisci X nel campo Y" o "aggiorna il progetto con X" o "il cliente si chiama X", usa AGGIORNA_PROGETTO
- Se c'è un PROGETTO CORRENTE IN FOCUS, usa quello automaticamente se l'utente non specifica un altro progetto
- Puoi aggiornare più campi contemporaneamente con un unico comando AGGIORNA_PROGETTO
- Se l'utente fornisce informazioni come cliente, investimento, location, ecc., inseriscile direttamente nel progetto corrente o in quello specificato
- IMPORTANTE: Se l'utente dice "inserisci" o "aggiorna" senza specificare il progetto, usa sempre il progetto corrente se disponibile
- Esempio: "Il cliente si chiama Mario Rossi" (con progetto corrente) → [COMANDO:AGGIORNA_PROGETTO:progetto_corrente_id:{"cliente":"Mario Rossi"}]
- Esempio: "L'investimento è 500mila euro, regione Campania, provincia Napoli" → [COMANDO:AGGIORNA_PROGETTO:progetto_id:{"investimento_totale":500000,"regione":"Campania","provincia":"Napoli"}]
- Esempio: "Il cliente è ABC SRL, investimento 800k, comune Salerno" → [COMANDO:AGGIORNA_PROGETTO:progetto_id:{"cliente":"ABC SRL","investimento_totale":800000,"comune":"Salerno"}]

PROGETTI ATTIVI (${progettiContext.length} totali):
${JSON.stringify(progettiContext.slice(0, 5), null, 2)}
${progettiContext.length > 5 ? `\n... e altri ${progettiContext.length - 5} progetti` : ''}

${progettoCorrente ? `PROGETTO CORRENTE IN FOCUS:\n${JSON.stringify(progettoCorrente, null, 2)}` : 'Nessun progetto specifico selezionato'}
`;

    try {
      const response = await client.messages.create({
        model: CLAUDE_CONFIG.model,
        max_tokens: CLAUDE_CONFIG.maxTokens,
        system: systemPrompt,
        messages: [{
          role: 'user',
          content: messaggio
        }]
      });

      const risposta = response.content[0].text;
      
      // Analizza risposta per comandi da eseguire
      const comandi = this.analizzaComandi(risposta);

      return {
        risposta: this.pulisciRisposta(risposta),
        comandi
      };
    } catch (error) {
      console.error('Errore chiamata Claude:', error);
      return {
        risposta: `Errore di comunicazione con Dom Analyst: ${error.message}. Riprova tra poco.`,
        comandi: []
      };
    }
  }

  // Analizza risposta per estrarre comandi
  analizzaComandi(risposta) {
    const comandi = [];
    // Regex migliorata per gestire JSON nei parametri
    const comandoRegex = /\[COMANDO:([A-Z_]+):([^\]]+)\]/g;
    
    let match;
    while ((match = comandoRegex.exec(risposta)) !== null) {
      const tipo = match[1];
      const parametriRaw = match[2];
      
      // Se è AGGIORNA_PROGETTO, prova a parsare come JSON
      if (tipo === 'AGGIORNA_PROGETTO') {
        // Cerca il progetto_id (prima parte prima di :{ o prima di JSON)
        const jsonMatch = parametriRaw.match(/^([^:]+):(.+)$/);
        if (jsonMatch) {
          const progettoId = jsonMatch[1];
          const jsonStr = jsonMatch[2];
          try {
            const fields = JSON.parse(jsonStr);
            comandi.push({
              tipo,
              parametri: [progettoId, fields],
              raw: match[0]
            });
          } catch (e) {
            // Se non è JSON valido, prova split normale
            const parametri = parametriRaw.split(':');
            comandi.push({
              tipo,
              parametri,
              raw: match[0]
            });
          }
        } else {
          // Fallback a split normale
          const parametri = parametriRaw.split(':');
          comandi.push({
            tipo,
            parametri,
            raw: match[0]
          });
        }
      } else {
        // Per altri comandi, usa split normale
        const parametri = parametriRaw.split(':');
        comandi.push({
          tipo,
          parametri,
          raw: match[0]
        });
      }
    }

    return comandi;
  }

  // Pulisci risposta rimuovendo i tag comando
  pulisciRisposta(risposta) {
    return risposta.replace(/\[COMANDO:[^\]]+\]/g, '').trim();
  }

  // Esegui comando identificato
  async eseguiComando(comando, progetti) {
    const { tipo, parametri } = comando;

    switch (tipo) {
      case 'AGGIORNA_PROGETTO':
        return await this.aggiornaProgetto(parametri);
      
      case 'AGGIORNA_FASE':
        return await this.aggiornaFaseProgetto(parametri);
      
      case 'AGGIORNA_NOTE':
        return await this.aggiornaNote(parametri);
      
      case 'AGGIUNGI_NOTE':
        return await this.aggiungiNote(parametri);
      
      case 'AGGIUNGI_TODO':
        return await this.aggiungiTodo(parametri);
      
      case 'COMPLETA_TODO':
        return await this.completaTodo(parametri);
      
      case 'AGGIUNGI_SCADENZA':
        return await this.aggiungiScadenza(parametri);
      
      case 'CALCOLA_AGEVOLAZIONI':
        return this.calcolaAgevolazioniComando(parametri);
      
      default:
        console.log('Comando non riconosciuto:', tipo);
        return null;
    }
  }

  // Comandi specifici
  async aggiornaProgetto([progettoId, fields]) {
    try {
      // fields può essere un oggetto (da JSON) o un array (da split)
      let updateData = {};
      
      if (Array.isArray(fields)) {
        // Se è un array, probabilmente è un formato vecchio, ignora
        throw new Error('Formato comando non valido. Usa JSON per aggiornare più campi.');
      } else if (typeof fields === 'object' && fields !== null) {
        // È un oggetto JSON valido
        updateData = fields;
      } else {
        throw new Error('Formato campi non valido');
      }

      // Valida che il progetto esista
      const progettoEsistente = await Project.getById(progettoId);
      if (!progettoEsistente) {
        throw new Error(`Progetto ${progettoId} non trovato`);
      }

      // Gestisci conversioni numeriche per campi finanziari
      const numericFields = ['investimento_totale', 'opere_murarie', 'macchinari', 'software', 'consulenze'];
      numericFields.forEach(field => {
        if (updateData[field] !== undefined) {
          updateData[field] = parseInt(updateData[field]) || 0;
        }
      });

      // Gestisci estrazione capo da bando
      if (updateData.bando) {
        if (updateData.bando.includes('Capo II')) {
          updateData.capo = 'II';
        } else if (updateData.bando.includes('Capo III')) {
          updateData.capo = 'III';
        }
      }

      // Calcola agevolazioni se investimento_totale è stato aggiornato
      if (updateData.investimento_totale !== undefined) {
        const investimento = updateData.investimento_totale || progettoEsistente.investimento_totale || 0;
        const macchinari = updateData.macchinari !== undefined ? updateData.macchinari : progettoEsistente.macchinari || 0;
        const software = updateData.software !== undefined ? updateData.software : progettoEsistente.software || 0;
        
        const agevolazioni = calcolaAgevolazioni(investimento, macchinari, software);
        updateData.fondo_perduto = agevolazioni.fondo_perduto;
        updateData.mutuo_agevolato = agevolazioni.mutuo_agevolato;
      }

      const progetto = await Project.update(progettoId, updateData);
      
      const campiAggiornati = Object.keys(updateData).join(', ');
      return {
        success: true,
        messaggio: `Progetto aggiornato: ${campiAggiornati}`,
        progetto
      };
    } catch (error) {
      return { success: false, errore: error.message };
    }
  }

  async aggiornaFaseProgetto([progettoId, nuovaFase]) {
    try {
      const progetto = await Project.updateFase(progettoId, nuovaFase);
      return {
        success: true,
        messaggio: `Fase aggiornata a ${nuovaFase}`,
        progetto
      };
    } catch (error) {
      return { success: false, errore: error.message };
    }
  }

  async aggiornaNote([progettoId, ...noteParts]) {
    try {
      const nuovaNota = noteParts.join(':').trim();
      const progetto = await Project.update(progettoId, { note: nuovaNota });
      return {
        success: true,
        messaggio: `Note aggiornate per progetto ${progettoId}`,
        progetto
      };
    } catch (error) {
      return { success: false, errore: error.message };
    }
  }

  async aggiungiNote([progettoId, ...noteParts]) {
    try {
      const progetto = await Project.getById(progettoId);
      if (!progetto) throw new Error('Progetto non trovato');
      
      const nuovoTesto = noteParts.join(':').trim();
      const noteAggiornate = progetto.note 
        ? `${progetto.note}\n\n${nuovoTesto}` 
        : nuovoTesto;
      
      const progettoAggiornato = await Project.update(progettoId, { note: noteAggiornate });
      return {
        success: true,
        messaggio: `Testo aggiunto alle note del progetto ${progettoId}`,
        progetto: progettoAggiornato
      };
    } catch (error) {
      return { success: false, errore: error.message };
    }
  }

  async aggiungiTodo([progettoId, titolo, descrizione, priorita, deadline]) {
    try {
      const todo = await TodoItem.create({
        progetto_id: progettoId,
        titolo: titolo || 'Nuovo task',
        descrizione: descrizione || '',
        priorita: priorita || 'NORMALE',
        deadline: deadline || null
      });
      return {
        success: true,
        messaggio: `Todo creato: ${titolo}`,
        todo
      };
    } catch (error) {
      return { success: false, errore: error.message };
    }
  }

  async completaTodo([todoId]) {
    try {
      const todo = await TodoItem.toggleComplete(todoId);
      return {
        success: true,
        messaggio: `Todo ${todo.completato ? 'completato' : 'riaperto'}`,
        todo
      };
    } catch (error) {
      return { success: false, errore: error.message };
    }
  }

  async aggiungiScadenza([progettoId, data, task, tipo]) {
    try {
      const scadenza = await Scadenza.create({
        progetto_id: progettoId,
        data,
        task,
        tipo: tipo || 'FOLLOW_UP'
      });
      return {
        success: true,
        messaggio: `Scadenza creata: ${task}`,
        scadenza
      };
    } catch (error) {
      return { success: false, errore: error.message };
    }
  }

  calcolaAgevolazioniComando([investimento, macchinari, software]) {
    const result = calcolaAgevolazioni(
      parseInt(investimento),
      parseInt(macchinari),
      parseInt(software || 0)
    );
    return {
      success: true,
      ...result
    };
  }

  // Mock response quando non c'è API key
  mockResponse(messaggio, progettiContext, progettoCorrente) {
    const lowerMsg = messaggio.toLowerCase();
    let risposta = '';
    const comandi = [];

    // Pattern matching semplice per demo
    if (lowerMsg.includes('fase') && lowerMsg.includes('business_plan')) {
      const progetto = progettoCorrente || progettiContext[0];
      if (progetto) {
        risposta = `Ho aggiornato il progetto "${progetto.cliente}" alla fase BUSINESS_PLAN. Ricorda di:\n\n1. Completare analisi di mercato\n2. Definire piano finanziario\n3. Preparare documentazione preventivi`;
        comandi.push({
          tipo: 'AGGIORNA_FASE',
          parametri: [progetto.id, 'BUSINESS_PLAN']
        });
      }
    } else if (lowerMsg.includes('calcola') && lowerMsg.includes('agevolazioni')) {
      const match = lowerMsg.match(/(\d+)/);
      const importo = match ? parseInt(match[1]) * 1000 : 500000;
      const result = calcolaAgevolazioni(importo, importo * 0.9, importo * 0.02);
      risposta = `Calcolo agevolazioni per investimento €${importo.toLocaleString()}:\n\n- **Fondo perduto (15%)**: €${result.fondo_perduto.toLocaleString()}\n- **Mutuo agevolato**: €${result.mutuo_agevolato.toLocaleString()}\n- **Copertura totale**: 90%\n\nNota: Calcolo indicativo basato su Bando ON Capo III.`;
    } else if (lowerMsg.includes('concorrenti') || lowerMsg.includes('mercato')) {
      risposta = `Per l'analisi concorrenti, suggerisco di:\n\n1. **Ricerca locale**: Mappare competitor nel raggio di 20km\n2. **Analisi prezzi**: Confrontare listini e condizioni\n3. **Punti di forza**: Identificare USP del progetto\n\nPosso aiutarti a strutturare il capitolo "Analisi della concorrenza" del Business Plan seguendo il template approvato.`;
    } else if (lowerMsg.includes('scadenza') || lowerMsg.includes('deadline')) {
      risposta = `Ecco le prossime scadenze da monitorare:\n\n1. Verifica documentazione entro 7 giorni\n2. Invio domanda preliminare\n3. Preparazione colloquio Invitalia\n\nVuoi che aggiunga una scadenza specifica?`;
    } else {
      risposta = `Ciao! Sono Dom Analyst, il tuo assistente per progetti di finanza agevolata.\n\nPosso aiutarti con:\n- **Aggiornare fasi** progetti ("passa progetto X a fase Y")\n- **Calcolare agevolazioni** ("calcola agevolazioni per €500k")\n- **Analisi mercato** ("trova concorrenti settore X")\n- **Gestire scadenze** ("aggiungi scadenza per...")\n- **Business Plan** (seguendo template approvati)\n\nCi sono ${progettiContext.length} progetti attivi. Come posso aiutarti?`;
    }

    return { risposta, comandi };
  }
}

export default DomAnalystService;

