import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../dom_monitor.db');

// Rimuovi database esistente se presente
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('🗑️  Database esistente rimosso');
}

const db = new sqlite3.Database(dbPath);

// Schema completo
const schema = `
-- Tabella progetti principale
CREATE TABLE progetti (
  id TEXT PRIMARY KEY,
  cliente TEXT NOT NULL,
  descrizione TEXT,
  bando TEXT DEFAULT 'ON',
  capo TEXT DEFAULT 'III',
  tipologia TEXT,
  ateco TEXT,
  
  investimento_totale INTEGER DEFAULT 0,
  opere_murarie INTEGER DEFAULT 0,
  macchinari INTEGER DEFAULT 0,
  software INTEGER DEFAULT 0,
  consulenze INTEGER DEFAULT 0,
  
  fondo_perduto INTEGER DEFAULT 0,
  mutuo_agevolato INTEGER DEFAULT 0,
  
  regione TEXT,
  provincia TEXT,
  comune TEXT,
  
  fase TEXT DEFAULT 'KICKOFF',
  data_creazione TEXT,
  data_scadenza TEXT,
  data_colloquio_1 TEXT,
  data_colloquio_2 TEXT,
  ultima_attivita TEXT,
  
  requisiti_soddisfatti TEXT,
  vincoli_attivi TEXT,
  
  note TEXT,
  priority TEXT DEFAULT 'NORMALE',
  status TEXT DEFAULT 'ATTIVO'
);

-- Tabella scadenze
CREATE TABLE scadenze (
  id TEXT PRIMARY KEY,
  progetto_id TEXT,
  data TEXT,
  task TEXT,
  tipo TEXT,
  completato INTEGER DEFAULT 0,
  note TEXT,
  FOREIGN KEY (progetto_id) REFERENCES progetti (id) ON DELETE CASCADE
);

-- Tabella TODO items (task specifici progetto)
CREATE TABLE todo_items (
  id TEXT PRIMARY KEY,
  progetto_id TEXT,
  titolo TEXT NOT NULL,
  descrizione TEXT,
  completato INTEGER DEFAULT 0,
  priorita TEXT DEFAULT 'NORMALE',
  deadline TEXT,
  data_creazione TEXT,
  data_completamento TEXT,
  ordine INTEGER DEFAULT 0,
  FOREIGN KEY (progetto_id) REFERENCES progetti (id) ON DELETE CASCADE
);

-- Tabella documenti
CREATE TABLE documenti (
  id TEXT PRIMARY KEY,
  progetto_id TEXT,
  nome TEXT,
  tipo TEXT,
  path TEXT,
  data_upload TEXT,
  note TEXT,
  FOREIGN KEY (progetto_id) REFERENCES progetti (id) ON DELETE CASCADE
);

-- Tabella chat messages
CREATE TABLE chat_messages (
  id TEXT PRIMARY KEY,
  progetto_id TEXT,
  messaggio TEXT,
  risposta TEXT,
  timestamp TEXT,
  comando_eseguito TEXT,
  FOREIGN KEY (progetto_id) REFERENCES progetti (id) ON DELETE CASCADE
);

-- Tabella appuntamenti
CREATE TABLE appuntamenti (
  id TEXT PRIMARY KEY,
  progetto_id TEXT,
  titolo TEXT NOT NULL,
  tipo TEXT NOT NULL,
  data TEXT,
  note TEXT,
  data_creazione TEXT,
  FOREIGN KEY (progetto_id) REFERENCES progetti (id) ON DELETE CASCADE
);

-- Tabella fasi bando (reference)
CREATE TABLE fasi_bando (
  codice TEXT PRIMARY KEY,
  nome TEXT,
  ordine INTEGER,
  colore TEXT
);

-- Indici per performance
CREATE INDEX idx_progetti_status ON progetti(status);
CREATE INDEX idx_progetti_fase ON progetti(fase);
CREATE INDEX idx_scadenze_data ON scadenze(data);
CREATE INDEX idx_scadenze_progetto ON scadenze(progetto_id);
CREATE INDEX idx_todo_progetto ON todo_items(progetto_id);
CREATE INDEX idx_todo_completato ON todo_items(completato);
CREATE INDEX idx_documenti_progetto ON documenti(progetto_id);
CREATE INDEX idx_chat_progetto ON chat_messages(progetto_id);
CREATE INDEX idx_appuntamenti_progetto ON appuntamenti(progetto_id);
CREATE INDEX idx_appuntamenti_tipo ON appuntamenti(tipo);
`;

// Dati mock realistici
const mockData = `
-- Fasi bando ON
INSERT INTO fasi_bando VALUES ('KICKOFF', 'Kickoff Progetto', 1, 'blue');
INSERT INTO fasi_bando VALUES ('RICERCA', 'Ricerca Mercato', 2, 'yellow');
INSERT INTO fasi_bando VALUES ('BUSINESS_PLAN', 'Business Plan', 3, 'orange');
INSERT INTO fasi_bando VALUES ('DOMANDA', 'Compilazione Domanda', 4, 'purple');
INSERT INTO fasi_bando VALUES ('ISTRUTTORIA', 'Istruttoria', 5, 'indigo');
INSERT INTO fasi_bando VALUES ('COLLOQUIO_1', 'Primo Colloquio', 6, 'indigo');
INSERT INTO fasi_bando VALUES ('INTEGRAZIONI', 'Integrazioni', 7, 'indigo');
INSERT INTO fasi_bando VALUES ('COLLOQUIO_2', 'Secondo Colloquio', 8, 'indigo');
INSERT INTO fasi_bando VALUES ('CONCESSIONE', 'Delibera Concessione', 9, 'green');
INSERT INTO fasi_bando VALUES ('REALIZZAZIONE', 'Realizzazione', 10, 'green');
INSERT INTO fasi_bando VALUES ('SAL', 'Rendicontazione SAL', 11, 'green');
INSERT INTO fasi_bando VALUES ('COMPLETATO', 'Completato', 12, 'gray');

-- Progetti mock
INSERT INTO progetti (
  id, cliente, descrizione, bando, capo, tipologia, ateco,
  investimento_totale, opere_murarie, macchinari, software, consulenze,
  fondo_perduto, mutuo_agevolato,
  regione, provincia, comune,
  fase, data_creazione, data_scadenza, ultima_attivita,
  requisiti_soddisfatti, note, priority, status
) VALUES (
  'proj_distributori_2024',
  'Healthy Vending SRL',
  'Distributori automatici cibo salutare - Ampliamento attività',
  'ON - Capo III',
  'III',
  'Ampliamento',
  '47.99.00',
  650000, 26000, 611000, 13000, 0,
  93600, 491400,
  'Campania', 'Napoli', 'Napoli',
  'BUSINESS_PLAN',
  '2024-01-15',
  '2024-03-15',
  datetime('now'),
  'under35:OK,target:50_distributori',
  'Cliente già operativo con punto vendita caffè. Usa template documento caricato.',
  'ALTA',
  'ATTIVO'
);

INSERT INTO progetti (
  id, cliente, descrizione, bando, capo, tipologia, ateco,
  investimento_totale, opere_murarie, macchinari, software, consulenze,
  fondo_perduto, mutuo_agevolato,
  regione, provincia, comune,
  fase, data_creazione, ultima_attivita,
  requisiti_soddisfatti, note, priority, status
) VALUES (
  'proj_noleggio_2024',
  'Noleggio Veicoli SpA',
  'Noleggio auto/furgoni/scooter turistico',
  'ON - Capo II',
  'II',
  'Nuova_impresa',
  '77.11.00',
  800000, 50000, 720000, 20000, 10000,
  148000, 572000,
  'Campania', 'Salerno', 'Salerno',
  'RICERCA',
  '2024-01-10',
  datetime('now'),
  'under35:OK,donne:OK',
  'Team madre-figlio. Schema da documento caricato.',
  'NORMALE',
  'ATTIVO'
);

INSERT INTO progetti (
  id, cliente, descrizione, bando, capo, tipologia, ateco,
  investimento_totale, opere_murarie, macchinari, software, consulenze,
  fondo_perduto, mutuo_agevolato,
  regione, provincia, comune,
  fase, data_creazione, data_colloquio_1, ultima_attivita,
  note, priority, status
) VALUES (
  'proj_tech_2023',
  'Tech Startup SRL',
  'App mobile delivery sostenibile',
  'Smart&Start',
  NULL,
  'Nuova_impresa',
  '62.01.00',
  200000, 0, 50000, 100000, 50000,
  160000, 0,
  'Lazio', 'Roma', 'Roma',
  'ISTRUTTORIA',
  '2023-12-01',
  '2024-01-20',
  datetime('now'),
  'Colloquio 2 completato, in attesa delibera',
  'ALTA',
  'ATTIVO'
);

INSERT INTO progetti (
  id, cliente, descrizione, bando, capo, tipologia, ateco,
  investimento_totale, macchinari, software,
  fondo_perduto, mutuo_agevolato,
  regione, provincia, comune,
  fase, data_creazione, ultima_attivita,
  note, priority, status
) VALUES (
  'proj_ristorante_2024',
  'Gusto Italiano SNC',
  'Ristorante cucina tipica regionale',
  'ON - Capo III',
  'III',
  'Ampliamento',
  '56.10.11',
  350000, 280000, 15000,
  44250, 270750,
  'Puglia', 'Bari', 'Bari',
  'KICKOFF',
  '2024-02-01',
  datetime('now'),
  'Progetto appena avviato. Da definire location definitiva.',
  'NORMALE',
  'ATTIVO'
);

INSERT INTO progetti (
  id, cliente, descrizione, bando, capo, tipologia, ateco,
  investimento_totale, macchinari, software,
  fondo_perduto, mutuo_agevolato,
  regione, provincia, comune,
  fase, data_creazione, ultima_attivita,
  note, priority, status
) VALUES (
  'proj_ecommerce_2023',
  'Digital Commerce SRL',
  'Piattaforma e-commerce prodotti artigianali',
  'Smart&Start',
  NULL,
  'Nuova_impresa',
  '47.91.10',
  150000, 30000, 90000,
  120000, 0,
  'Lombardia', 'Milano', 'Milano',
  'COMPLETATO',
  '2023-06-01',
  '2024-01-15',
  'Progetto completato con successo. Erogazione completata.',
  'BASSA',
  'COMPLETATO'
);

-- Scadenze mock
INSERT INTO scadenze (id, progetto_id, data, task, tipo, completato, note) VALUES
  ('scad_001', 'proj_distributori_2024', '2024-03-15', 'Scadenza invio domanda Bando ON', 'DOMANDA', 0, 'Verificare documentazione completa'),
  ('scad_002', 'proj_distributori_2024', '2024-02-28', 'Finalizzare business plan', 'FOLLOW_UP', 0, 'Includere analisi concorrenza aggiornata'),
  ('scad_003', 'proj_tech_2023', '2024-02-10', 'Risposta delibera Invitalia', 'COLLOQUIO', 0, 'Attesa comunicazione ufficiale'),
  ('scad_004', 'proj_noleggio_2024', '2024-02-20', 'Completare ricerca di mercato', 'FOLLOW_UP', 0, 'Focus su stagionalità turistica'),
  ('scad_005', 'proj_ristorante_2024', '2024-02-25', 'Primo incontro con cliente', 'FOLLOW_UP', 0, 'Definire concept e menu'),
  ('scad_006', 'proj_distributori_2024', '2024-02-15', 'Raccolta preventivi fornitori', 'FOLLOW_UP', 1, 'Completato con 3 preventivi');

-- Documenti mock
INSERT INTO documenti (id, progetto_id, nome, tipo, path, data_upload, note) VALUES
  ('doc_001', 'proj_distributori_2024', 'Business_Plan_v1.pdf', 'BP', '/uploads/proj_distributori_2024/bp_v1.pdf', '2024-01-20', 'Prima bozza'),
  ('doc_002', 'proj_distributori_2024', 'Preventivo_Necta.pdf', 'PREVENTIVO', '/uploads/proj_distributori_2024/prev_necta.pdf', '2024-01-25', 'Preventivo distributori Necta'),
  ('doc_003', 'proj_noleggio_2024', 'Analisi_Mercato.xlsx', 'ALTRO', '/uploads/proj_noleggio_2024/analisi.xlsx', '2024-01-15', 'Dati mercato noleggio'),
  ('doc_004', 'proj_tech_2023', 'Presentazione_Pitch.pptx', 'ALTRO', '/uploads/proj_tech_2023/pitch.pptx', '2024-01-10', 'Presentazione per colloquio');

-- TODO items mock
INSERT INTO todo_items (id, progetto_id, titolo, descrizione, completato, priorita, deadline, data_creazione, ordine) VALUES
  ('todo_001', 'proj_distributori_2024', 'Finalizzare sezione executive summary', 'Completare executive summary del BP con dati finanziari aggiornati', 0, 'ALTA', '2024-02-25', '2024-01-28', 1),
  ('todo_002', 'proj_distributori_2024', 'Raccogliere 3 preventivi distributori', 'Necta, Bianchi, Zanussi - specificare modelli e prezzi', 1, 'ALTA', '2024-02-15', '2024-01-20', 2),
  ('todo_003', 'proj_distributori_2024', 'Validare analisi concorrenza', 'Verificare competitor diretti zona Napoli', 0, 'NORMALE', '2024-02-28', '2024-01-28', 3),
  ('todo_004', 'proj_noleggio_2024', 'Ricerca competitor stagionali', 'Analizzare almeno 5 competitor area Salerno con focus su stagionalità', 0, 'ALTA', '2024-02-20', '2024-01-15', 1),
  ('todo_005', 'proj_noleggio_2024', 'Definire piano marketing digitale', 'SEO, Google Ads, social media - preventivi e strategia', 0, 'NORMALE', '2024-03-01', '2024-01-15', 2),
  ('todo_006', 'proj_ristorante_2024', 'Sopralluogo location', 'Verificare metrature e requisiti zonizzazione', 0, 'ALTA', '2024-02-20', '2024-02-01', 1),
  ('todo_007', 'proj_ristorante_2024', 'Concept menu e pricing', 'Definire piatti signature e struttura prezzi', 0, 'NORMALE', '2024-02-28', '2024-02-01', 2);

-- Chat messages di esempio
INSERT INTO chat_messages (id, progetto_id, messaggio, risposta, timestamp, comando_eseguito) VALUES
  ('chat_001', 'proj_distributori_2024', 'Qual è lo stato del progetto distributori?', 'Il progetto Healthy Vending SRL è attualmente in fase BUSINESS_PLAN. Investimento totale: €650.000. Prossima scadenza: 15/03/2024 per invio domanda.', '2024-01-28 10:30:00', NULL),
  ('chat_002', 'proj_distributori_2024', 'Calcola le agevolazioni per investimento €700k', 'Per un investimento di €700.000 (Capo III):\n- Fondo perduto (15%): €94.500\n- Mutuo agevolato: €535.500\n- Copertura totale: 90%', '2024-01-28 11:00:00', '{"tipo":"CALCOLA_AGEVOLAZIONI","parametri":["700000","630000","14000"]}');
`;

// Esegui setup
console.log('🚀 Setup database Dom Monitor...\n');

db.serialize(() => {
  // Crea schema
  db.exec(schema, (err) => {
    if (err) {
      console.error('❌ Errore creazione schema:', err);
      process.exit(1);
    }
    console.log('✅ Schema database creato');
  });

  // Inserisci dati mock
  db.exec(mockData, (err) => {
    if (err) {
      console.error('❌ Errore inserimento dati:', err);
      process.exit(1);
    }
    console.log('✅ Dati mock inseriti');
  });
});

db.close((err) => {
  if (err) {
    console.error('❌ Errore chiusura database:', err);
    process.exit(1);
  }
  
  console.log('\n════════════════════════════════════════════════════');
  console.log('  ✅ Database Dom Monitor configurato correttamente!');
  console.log('════════════════════════════════════════════════════');
  console.log('\n📊 Dati inseriti:');
  console.log('   - 5 progetti di esempio');
  console.log('   - 6 scadenze');
  console.log('   - 7 todo items');
  console.log('   - 4 documenti');
  console.log('   - 2 messaggi chat');
  console.log('   - 12 fasi bando\n');
  console.log('🚀 Per avviare: npm run dev\n');
});

// Crea directory necessarie
const uploadsDir = path.join(__dirname, '../uploads');
const documentsDir = path.join(__dirname, '../documents');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('📁 Directory uploads creata');
}

if (!fs.existsSync(documentsDir)) {
  fs.mkdirSync(documentsDir, { recursive: true });
  console.log('📁 Directory documents creata');
}

// Crea .gitkeep
fs.writeFileSync(path.join(uploadsDir, '.gitkeep'), '');
fs.writeFileSync(path.join(documentsDir, '.gitkeep'), '');

