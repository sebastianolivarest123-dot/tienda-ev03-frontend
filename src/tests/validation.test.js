import { describe, it, expect } from 'vitest'
import { isValidDuocEmail } from '../utils/validation'

describe('validation - Validador de correo Duoc UC', () => {
  it('acepta correos válidos terminados en @duocuc.cl', () => {
    expect(isValidDuocEmail('nicol.leon@duocuc.cl')).toBe(true)
    expect(isValidDuocEmail('sebastian.olivares@duocuc.cl')).toBe(true)
    expect(isValidDuocEmail('alumno123@duocuc.cl')).toBe(true)
  })

  it('rechaza correos de otros dominios (ej. gmail, hotmail, duoc sin .cl)', () => {
    expect(isValidDuocEmail('usuario@gmail.com')).toBe(false)
    expect(isValidDuocEmail('usuario@duoc.cl')).toBe(false)
    expect(isValidDuocEmail('usuario@duocuc.com')).toBe(false)
  })

  it('rechaza cadenas vacías, espacios o tipos no texto', () => {
    expect(isValidDuocEmail('')).toBe(false)
    expect(isValidDuocEmail('   ')).toBe(false)
    expect(isValidDuocEmail(null)).toBe(false)
    expect(isValidDuocEmail(undefined)).toBe(false)
    expect(isValidDuocEmail(12345)).toBe(false)
  })
})

