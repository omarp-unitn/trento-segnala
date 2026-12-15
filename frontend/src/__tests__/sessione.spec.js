import { describe, it, expect, beforeEach } from 'vitest'
import { salvaSessione, leggiSessione, cancellaSessione, percorsoIniziale } from '@/auth/sessione.js'

describe('sessione.js', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('salva e legge la sessione correttamente', () => {
    const sessione = { token: 'jwt123', utente: { id: '1', ruolo: 'cittadino' } }
    salvaSessione(sessione)
    expect(sessionStorage.getItem('trento-segnala-sessione')).toBe(JSON.stringify(sessione))
    expect(leggiSessione()).toEqual(sessione)
  })

  it('restituisce null se non c\'è sessione', () => {
    expect(leggiSessione()).toBeNull()
  })

  it('cancella solo la sessione, senza toccare le altre chiavi', () => {
    sessionStorage.setItem('altra-chiave', 'valore')
    salvaSessione({ token: 'jwt', utente: {} })
    cancellaSessione()
    expect(sessionStorage.getItem('trento-segnala-sessione')).toBeNull()
    expect(leggiSessione()).toBeNull()
    expect(sessionStorage.getItem('altra-chiave')).toBe('valore')
  })

  it('restituisce il percorso iniziale corretto per ruolo', () => {
    expect(percorsoIniziale('cittadino')).toBe('/')
    expect(percorsoIniziale('operatore')).toBe('/operatore')
    expect(percorsoIniziale('ufficio_tecnico')).toBe('/ufficio-tecnico')
    expect(percorsoIniziale('amministratore')).toBe('/amministratore')
    expect(percorsoIniziale('sconosciuto')).toBe('/')
  })
})
