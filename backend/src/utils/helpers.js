/**
 * Helper utilities per Dom Monitor
 */

/**
 * Formatta importo in euro
 * @param {number} amount 
 * @returns {string}
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '€ 0';
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
}

/**
 * Formatta data in formato italiano
 * @param {string|Date} date 
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleDateString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

/**
 * Formatta data e ora
 * @param {string|Date} date 
 * @returns {string}
 */
export function formatDateTime(date) {
  if (!date) return '-';
  const d = new Date(date);
  return d.toLocaleString('it-IT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Calcola giorni rimanenti a una data
 * @param {string|Date} targetDate 
 * @returns {number}
 */
export function daysUntil(targetDate) {
  if (!targetDate) return null;
  const target = new Date(targetDate);
  const now = new Date();
  const diffTime = target - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Verifica se una data è passata
 * @param {string|Date} date 
 * @returns {boolean}
 */
export function isPast(date) {
  if (!date) return false;
  return new Date(date) < new Date();
}

/**
 * Verifica se una data è entro N giorni
 * @param {string|Date} date 
 * @param {number} days 
 * @returns {boolean}
 */
export function isWithinDays(date, days) {
  if (!date) return false;
  const d = daysUntil(date);
  return d !== null && d >= 0 && d <= days;
}

/**
 * Genera slug da stringa
 * @param {string} text 
 * @returns {string}
 */
export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '_');
}

/**
 * Tronca testo a lunghezza specifica
 * @param {string} text 
 * @param {number} maxLength 
 * @returns {string}
 */
export function truncate(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Mappa colore per fase bando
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
};

/**
 * Ordine fasi bando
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
];

/**
 * Nomi leggibili fasi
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
};

export default {
  formatCurrency,
  formatDate,
  formatDateTime,
  daysUntil,
  isPast,
  isWithinDays,
  slugify,
  truncate,
  FASE_COLORS,
  FASI_ORDINE,
  FASI_NOMI
};

