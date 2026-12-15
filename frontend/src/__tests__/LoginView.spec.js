import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createMemoryHistory } from 'vue-router'
import { createI18n } from 'vue-i18n'
import LoginView from '@/views/LoginView.vue'
import { creaRouter } from '@/router/index.js'
import { leggiSessione } from '@/auth/sessione.js'
import { messages } from '@/i18n/messages.js'

const creaI18n = (locale = 'it') =>
  createI18n({ legacy: false, locale, fallbackLocale: 'it', messages })

const rispondi = (status, corpo) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: async () => corpo
  }))

async function montaLogin(locale = 'it') {
  const router = creaRouter(createMemoryHistory())
  await router.push('/accesso')
  await router.isReady()
  const wrapper = mount(LoginView, { global: { plugins: [creaI18n(locale), router] } })
  return { wrapper, router }
}

async function inviaCredenziali(wrapper, email = 'anna@example.com', password = 'Password-2026') {
  await wrapper.find('[data-test="login-email"]').setValue(email)
  await wrapper.find('[data-test="login-password"]').setValue(password)
  await wrapper.find('form').trigger('submit')
  await flushPromises()
}

beforeEach(() => sessionStorage.clear())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('LoginView (AC-US01-01..03)', () => {
  it('AC-US01-01: campi email e password con etichette e pulsante Accedi', async () => {
    const { wrapper } = await montaLogin()
    const email = wrapper.find('input[data-test="login-email"]')
    const password = wrapper.find('input[data-test="login-password"]')

    expect(email.exists()).toBe(true)
    expect(password.exists()).toBe(true)
    expect(password.attributes('type')).toBe('password')
    expect(wrapper.find('button[data-test="login-invia"]').exists()).toBe(true)
    expect(wrapper.find(`label[for="${email.attributes('id')}"]`).exists()).toBe(true)
    expect(wrapper.find(`label[for="${password.attributes('id')}"]`).exists()).toBe(true)
  })

  it('AC-US01-01: invia POST /api/v1/auth/login con email e password', async () => {
    rispondi(200, { token: 'jwt-anna', utente: { id: '1', ruolo: 'cittadino' } })
    const { wrapper } = await montaLogin()
    await inviaCredenziali(wrapper)

    const [url, opzioni] = globalThis.fetch.mock.calls[0]
    expect(url).toBe('/api/v1/auth/login')
    expect(opzioni.method).toBe('POST')
    expect(JSON.parse(opzioni.body)).toEqual({ email: 'anna@example.com', password: 'Password-2026' })
  })

  it('AC-US01-02: il cittadino viene portato sulla mappa e la sessione è salvata', async () => {
    rispondi(200, { token: 'jwt-anna', utente: { id: '1', ruolo: 'cittadino' } })
    const { wrapper, router } = await montaLogin()
    await inviaCredenziali(wrapper)

    expect(router.currentRoute.value.path).toBe('/')
    expect(leggiSessione()).toEqual({ token: 'jwt-anna', utente: { id: '1', ruolo: 'cittadino' } })
  })

  it("AC-US01-02: l'operatore viene portato su /operatore", async () => {
    rispondi(200, { token: 'jwt-op', utente: { id: '2', ruolo: 'operatore' } })
    const { wrapper, router } = await montaLogin()
    await inviaCredenziali(wrapper, 'operatore@comune.trento.it')

    expect(router.currentRoute.value.path).toBe('/operatore')
  })

  it.each([
    [400, 'campi'],
    [401, 'credenziali'],
    [403, 'nonAttivo'],
    [423, 'bloccato'],
    [500, 'generico']
  ])('AC-US01-03: risposta %i -> messaggio tradotto accesso.errori.%s, nessuna sessione', async (status, chiave) => {
    rispondi(status, { error: 'testo del server da non mostrare' })
    const { wrapper, router } = await montaLogin()
    await inviaCredenziali(wrapper)

    const errore = wrapper.find('[data-test="login-errore"]')
    expect(errore.attributes('role')).toBe('alert')
    expect(errore.text()).toBe(messages.it.accesso.errori[chiave])
    expect(router.currentRoute.value.path).toBe('/accesso')
    expect(leggiSessione()).toBeNull()
  })

  it('RNF10: il messaggio di errore è in inglese con la lingua inglese', async () => {
    rispondi(401, { error: 'Credenziali non valide' })
    const { wrapper } = await montaLogin('en')
    await inviaCredenziali(wrapper)

    expect(wrapper.find('[data-test="login-errore"]').text()).toBe(messages.en.accesso.errori.credenziali)
    expect(messages.en.accesso.errori.credenziali).not.toBe(messages.it.accesso.errori.credenziali)
  })

  it('errore di rete -> messaggio generico', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('rete')))
    const { wrapper } = await montaLogin()
    await inviaCredenziali(wrapper)

    expect(wrapper.find('[data-test="login-errore"]').text()).toBe(messages.it.accesso.errori.generico)
  })
})