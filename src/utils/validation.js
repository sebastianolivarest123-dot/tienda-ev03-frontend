/**
 * Expresión regular oficial del proyecto para correos institucionales de Duoc UC.
 */
export const DUOC_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@duocuc\.cl$/

/**
 * Expresión regular estándar de formato de correo electrónico (compatible con backend @Email).
 */
export const STANDARD_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Valida si una cadena cumple con el formato de correo institucional @duocuc.cl
 * @param {string} email
 * @returns {boolean}
 */
export function isValidDuocEmail(email) {
  if (typeof email !== 'string') return false
  return DUOC_EMAIL_REGEX.test(email.trim())
}

/**
 * Valida si una cadena tiene un formato de correo electrónico válido.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (typeof email !== 'string') return false
  return STANDARD_EMAIL_REGEX.test(email.trim())
}
