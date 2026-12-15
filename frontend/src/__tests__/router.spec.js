import { describe, it, expect, beforeEach } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import { creaRouter } from '@/router/index.js'
import { salvaSessione } from '@/auth/sessione.js'

const accedi = ruolo => salvaSessione({ token: 'jwt', utente: { id: '1', ruolo } })

describe('Router e controllo di navigazione (AC-US01-02, RF1)', () => {
  let router

  beforeEach(() => {
    sessionStorage.clear()
    router = creaRouter(createMemoryHistory())
  })

  it('/ e /accesso sono aperte senza sessione (mappa pubblica, RF4)', async () => {
    await router.push('/')
    expect(router.currentRoute.value.path).toBe('/')
    await router.push('/accesso')
    expect(router.currentRoute.value.path).toBe('/accesso')
  })

  it.each(['/operatore', '/ufficio-tecnico', '/amministratore'])(
    'senza sessione %s porta su /accesso', async percorso => {
      await router.push(percorso)
      expect(router.currentRoute.value.path).toBe('/accesso')
    })

  it('il cittadino che apre /operatore viene portato su /accesso', async () => {
    accedi('cittadino')
    await router.push('/operatore')
    expect(router.currentRoute.value.path).toBe('/accesso')
  })

  it.each([
    ['operatore', '/operatore'],
    ['ufficio_tecnico', '/ufficio-tecnico'],
    ['amministratore', '/amministratore']
  ])('il ruolo %s accede alla propria area %s', async (ruolo, percorso) => {
    accedi(ruolo)
    await router.push(percorso)
    expect(router.currentRoute.value.path).toBe(percorso)
  })
})