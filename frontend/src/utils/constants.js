/**
 * Fasi del Bando ON - ordine cronologico
 */
export const FASI_ORDINE = [
  'KICKOFF',
  'RICERCA',
  'BUSINESS_PLAN',
  'DOMANDA',
  'ISTRUTTORIA',
  'COLLOQUIO_1',
  'INTEGRAZIONI',
  'COLLOQUIO_2',
  'CONCESSIONE',
  'REALIZZAZIONE',
  'SAL',
  'COMPLETATO'
]

/**
 * Nomi leggibili delle fasi
 */
export const FASI_NOMI = {
  KICKOFF: 'Kickoff Progetto',
  RICERCA: 'Ricerca Mercato',
  BUSINESS_PLAN: 'Business Plan',
  DOMANDA: 'Compilazione Domanda',
  ISTRUTTORIA: 'Istruttoria',
  COLLOQUIO_1: 'Primo Colloquio',
  INTEGRAZIONI: 'Integrazioni',
  COLLOQUIO_2: 'Secondo Colloquio',
  CONCESSIONE: 'Delibera Concessione',
  REALIZZAZIONE: 'Realizzazione',
  SAL: 'Rendicontazione SAL',
  COMPLETATO: 'Completato'
}

/**
 * Colori per le fasi (usati per badge e indicatori)
 */
export const FASE_COLORS = {
  KICKOFF: 'blue',
  RICERCA: 'yellow',
  BUSINESS_PLAN: 'orange',
  DOMANDA: 'purple',
  ISTRUTTORIA: 'indigo',
  COLLOQUIO_1: 'indigo',
  INTEGRAZIONI: 'indigo',
  COLLOQUIO_2: 'indigo',
  CONCESSIONE: 'green',
  REALIZZAZIONE: 'green',
  SAL: 'green',
  COMPLETATO: 'gray'
}

/**
 * Tipi di bando supportati
 */
export const BANDI = [
  { value: 'ON - Capo II', label: 'Bando ON - Capo II (Nuove imprese)' },
  { value: 'ON - Capo III', label: 'Bando ON - Capo III (Ampliamento)' },
  { value: 'Smart&Start', label: 'Smart & Start Italia' },
  { value: 'Resto al Sud', label: 'Resto al Sud' },
  { value: 'Altro', label: 'Altro Bando' }
]

/**
 * Tipologie di impresa
 */
export const TIPOLOGIE_IMPRESA = [
  { value: 'Nuova_impresa', label: 'Nuova Impresa' },
  { value: 'Ampliamento', label: 'Ampliamento' },
  { value: 'Trasformazione', label: 'Trasformazione' },
  { value: 'Diversificazione', label: 'Diversificazione' }
]

/**
 * Livelli di priorità
 */
export const PRIORITIES = [
  { value: 'ALTA', label: 'Alta', color: 'red' },
  { value: 'NORMALE', label: 'Normale', color: 'yellow' },
  { value: 'BASSA', label: 'Bassa', color: 'green' }
]

/**
 * Stati progetto
 */
export const STATI_PROGETTO = [
  { value: 'ATTIVO', label: 'Attivo' },
  { value: 'COMPLETATO', label: 'Completato' },
  { value: 'SOSPESO', label: 'Sospeso' }
]

/**
 * Tipi di scadenza
 */
export const TIPI_SCADENZA = [
  { value: 'DOMANDA', label: 'Domanda' },
  { value: 'COLLOQUIO', label: 'Colloquio' },
  { value: 'SAL', label: 'SAL/Rendicontazione' },
  { value: 'FOLLOW_UP', label: 'Follow-up' }
]

/**
 * Tipi di documento
 */
export const TIPI_DOCUMENTO = [
  { value: 'BP', label: 'Business Plan' },
  { value: 'PREVENTIVO', label: 'Preventivo' },
  { value: 'CONTRATTO', label: 'Contratto' },
  { value: 'SAL', label: 'SAL/Rendicontazione' },
  { value: 'ALTRO', label: 'Altro' }
]

/**
 * Regioni italiane
 */
export const REGIONI = [
  'Abruzzo', 'Basilicata', 'Calabria', 'Campania', 'Emilia-Romagna',
  'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardia', 'Marche',
  'Molise', 'Piemonte', 'Puglia', 'Sardegna', 'Sicilia',
  'Toscana', 'Trentino-Alto Adige', 'Umbria', "Valle d'Aosta", 'Veneto'
]

/**
 * Parametri calcolo agevolazioni Bando ON
 */
export const BANDO_ON_PARAMS = {
  capo_ii: {
    percentuale_fp: 0.20,  // 20% fondo perduto
    copertura_max: 0.90,   // 90% copertura totale
    max_opere_murarie: 0.30, // 30% max opere murarie
    max_software: 0.05,    // 5% max software
    max_consulenze: 0.05   // 5% max consulenze
  },
  capo_iii: {
    percentuale_fp: 0.15,  // 15% fondo perduto
    copertura_max: 0.90,
    max_opere_murarie: 0.30,
    max_software: 0.05,
    max_consulenze: 0.05
  }
}

export default {
  FASI_ORDINE,
  FASI_NOMI,
  FASE_COLORS,
  BANDI,
  TIPOLOGIE_IMPRESA,
  PRIORITIES,
  STATI_PROGETTO,
  TIPI_SCADENZA,
  TIPI_DOCUMENTO,
  REGIONI,
  BANDO_ON_PARAMS
}

