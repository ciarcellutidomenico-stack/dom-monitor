import { format, parseISO } from 'date-fns'
import { it } from 'date-fns/locale'

/**
 * Formatta importo in euro
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '€ 0'
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

/**
 * Formatta numero con separatore migliaia
 */
export function formatNumber(num) {
  if (num === null || num === undefined) return '0'
  return new Intl.NumberFormat('it-IT').format(num)
}

/**
 * Formatta data in formato italiano
 */
export function formatDate(date) {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, 'dd/MM/yyyy', { locale: it })
  } catch {
    return '-'
  }
}

/**
 * Formatta data con nome mese
 */
export function formatDateLong(date) {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, 'd MMMM yyyy', { locale: it })
  } catch {
    return '-'
  }
}

/**
 * Formatta data e ora
 */
export function formatDateTime(date) {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, 'dd/MM/yyyy HH:mm', { locale: it })
  } catch {
    return '-'
  }
}

/**
 * Formatta solo orario
 */
export function formatTime(date) {
  if (!date) return '-'
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return format(d, 'HH:mm', { locale: it })
  } catch {
    return '-'
  }
}

/**
 * Formatta percentuale
 */
export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined) return '0%'
  return `${Number(value).toFixed(decimals)}%`
}

/**
 * Tronca testo
 */
export function truncate(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

/**
 * Capitalizza prima lettera
 */
export function capitalize(text) {
  if (!text) return ''
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}

export default {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDateLong,
  formatDateTime,
  formatTime,
  formatPercent,
  truncate,
  capitalize
}

