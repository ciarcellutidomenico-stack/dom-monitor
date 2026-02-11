import { 
  differenceInDays, 
  parseISO, 
  isAfter, 
  isBefore, 
  addDays,
  startOfDay,
  endOfDay,
  isToday,
  isThisWeek,
  isThisMonth
} from 'date-fns'

/**
 * Calcola giorni rimanenti a una data
 */
export function daysUntil(targetDate) {
  if (!targetDate) return null
  try {
    const target = typeof targetDate === 'string' ? parseISO(targetDate) : targetDate
    const now = new Date()
    return differenceInDays(startOfDay(target), startOfDay(now))
  } catch {
    return null
  }
}

/**
 * Verifica se una data è passata
 */
export function isPast(date) {
  if (!date) return false
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return isBefore(d, new Date())
  } catch {
    return false
  }
}

/**
 * Verifica se una data è futura
 */
export function isFuture(date) {
  if (!date) return false
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return isAfter(d, new Date())
  } catch {
    return false
  }
}

/**
 * Verifica se una data è entro N giorni
 */
export function isWithinDays(date, days) {
  if (!date) return false
  const d = daysUntil(date)
  return d !== null && d >= 0 && d <= days
}

/**
 * Verifica se una data è oggi
 */
export function checkIsToday(date) {
  if (!date) return false
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return isToday(d)
  } catch {
    return false
  }
}

/**
 * Verifica se una data è questa settimana
 */
export function checkIsThisWeek(date) {
  if (!date) return false
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return isThisWeek(d, { locale: { code: 'it' } })
  } catch {
    return false
  }
}

/**
 * Verifica se una data è questo mese
 */
export function checkIsThisMonth(date) {
  if (!date) return false
  try {
    const d = typeof date === 'string' ? parseISO(date) : date
    return isThisMonth(d)
  } catch {
    return false
  }
}

/**
 * Ottieni data tra N giorni
 */
export function getDateInDays(days) {
  return addDays(new Date(), days)
}

/**
 * Restituisce etichetta relativa (oggi, domani, tra X giorni, etc)
 */
export function getRelativeLabel(date) {
  const days = daysUntil(date)
  
  if (days === null) return null
  if (days < -1) return `${Math.abs(days)} giorni fa`
  if (days === -1) return 'Ieri'
  if (days === 0) return 'Oggi'
  if (days === 1) return 'Domani'
  if (days <= 7) return `Tra ${days} giorni`
  if (days <= 30) return `Tra ${Math.floor(days / 7)} settimane`
  return `Tra ${Math.floor(days / 30)} mesi`
}

export default {
  daysUntil,
  isPast,
  isFuture,
  isWithinDays,
  checkIsToday,
  checkIsThisWeek,
  checkIsThisMonth,
  getDateInDays,
  getRelativeLabel
}

