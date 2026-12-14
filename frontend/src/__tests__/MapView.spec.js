import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import L from 'leaflet'
import MapView from '@/components/MapView.vue'
import FilterBar from '@/components/FilterBar.vue'
import DetailPanel from '@/components/DetailPanel.vue'
import { messages } from '@/i18n/messages.js'
import { CATEGORIE, CIRCOSCRIZIONI, STATI_VISIBILI, CLASSI } from '@shared/constants.js'

vi.mock('leaflet', () => {
  const concatenabile = () => {
    const obj = {}
    for (const m of ['addTo', 'on', 'setView', 'remove', 'bindTooltip', 'clearLayers', 'addLayer']) {
      obj[m] = vi.fn(() => obj)
    }
    return obj
  }
  return {
    default: {
      map: vi.fn(concatenabile),
      tileLayer: vi.fn(concatenabile),
      layerGroup: vi.fn(concatenabile),
      marker: vi.fn(concatenabile),
      divIcon: vi.fn(opzioni => opzioni)
    }
  }
})

const creaI18n = (locale = 'it') =>
  createI18n({ legacy: false, locale, fallbackLocale: 'it', messages })

// Segnalazioni visibili dei dati di prova di AC-US05-01, nel formato di oas3.yaml
const visibili = [
  {
    id: '64a2f1c8e4b0000000000001',
    categoria: 'Buca stradale',
    descrizione: 'Buca in via Belenzani',
    foto: [],
    posizione: { type: 'Point', coordinates: [11.12108, 46.06787] },
    circoscrizione: 'Centro storico-Piedicastello',
    stato: 'Validata',
    classePriorita: 'Alta',
    dataInvio: '2026-06-01T10:00:00.000Z'
  },
  {
    id: '64a2f1c8e4b0000000000003',
    categoria: 'Rifiuti abbandonati',
    descrizione: 'Rifiuti abbandonati al parco',
    foto: [],
    posizione: { type: 'Point', coordinates: [11.13, 46.05] },
    circoscrizione: 'Oltrefersina',
    stato: 'Risolta',
    classePriorita: 'Bassa',
    dataInvio: '2026-06-03T12:00:00.000Z'
  }
]

const COLORI = { Critica: '#B71C1C', Alta: '#E65100', Media: '#F9A825', Bassa: '#616161' }

const rgb = hex => {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`
}

const rispondi = dati =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => dati }))

const ultimaQuery = () =>
  new URL(globalThis.fetch.mock.calls.at(-1)[0], 'http://localhost').searchParams

beforeEach(() => rispondi(visibili))
afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('MapView (AC-US05-01, UC-03, RNF8)', () => {
  it('AC-US05-01: un marcatore per segnalazione, colorato per classe', async () => {
    mount(MapView, { props: { filtri: {} }, global: { plugins: [creaI18n()] } })
    await flushPromises()

    expect(L.marker).toHaveBeenCalledTimes(2)
    const icone = L.divIcon.mock.calls.map(([o]) => o.html).join(' ')
    expect(icone).toContain(COLORI.Alta)
    expect(icone).toContain(COLORI.Bassa)
  })

  it('senza filtri chiama l\'API senza parametri; con i filtri li passa con i nomi di oas3.yaml', async () => {
    const wrapper = mount(MapView, { props: { filtri: {} }, global: { plugins: [creaI18n()] } })
    await flushPromises()
    expect([...ultimaQuery().keys()]).toEqual([])
    expect(globalThis.fetch.mock.calls.at(-1)[0]).toMatch(/^\/api\/v1\/segnalazioni/)

    await wrapper.setProps({ filtri: { categoria: 'Buca stradale', circoscrizione: 'Centro storico-Piedicastello' } })
    await flushPromises()
    const q = ultimaQuery()
    expect(q.get('categoria')).toBe('Buca stradale')
    expect(q.get('circoscrizione')).toBe('Centro storico-Piedicastello')
    expect([...q.keys()].sort()).toEqual(['categoria', 'circoscrizione'])
  })

  it('RNF8: legenda con le 4 classi, ciascuna con colore ed etichetta testuale', async () => {
    const wrapper = mount(MapView, { props: { filtri: {} }, global: { plugins: [creaI18n()] } })
    await flushPromises()

    const legenda = wrapper.find('[data-test="legenda"]')
    expect(legenda.exists()).toBe(true)
    const voci = legenda.findAll('li')
    expect(voci).toHaveLength(CLASSI.length)
    for (const classe of CLASSI) {
      const voce = voci.find(v => v.text().includes(messages.it.classi[classe]))
      expect(voce).toBeDefined()
      expect(voce.find('span').element.style.backgroundColor).toBe(rgb(COLORI[classe]))
    }
  })

  it('UC-03 eccezione 1: messaggio localizzato se la lista è vuota', async () => {
    rispondi([])
    const it_ = mount(MapView, { props: { filtri: {} }, global: { plugins: [creaI18n('it')] } })
    await flushPromises()
    expect(it_.text()).toContain(messages.it.mappa.vuota)

    rispondi([])
    const en = mount(MapView, { props: { filtri: {} }, global: { plugins: [creaI18n('en')] } })
    await flushPromises()
    expect(en.text()).toContain(messages.en.mappa.vuota)

    expect(messages.it.mappa.vuota).not.toBe(messages.en.mappa.vuota)
  })
})

describe('FilterBar', () => {
  const FILTRI = [
    ['categoria', CATEGORIE],
    ['stato', STATI_VISIBILI],
    ['classePriorita', CLASSI],
    ['circoscrizione', CIRCOSCRIZIONI]
  ]

  it('quattro menu a tendina, ciascuno con "Tutte" e i valori ammessi', () => {
    const wrapper = mount(FilterBar, { global: { plugins: [creaI18n()] } })

    for (const [nome, valori] of FILTRI) {
      const select = wrapper.find(`select[data-test="filtro-${nome}"]`)
      expect(select.exists()).toBe(true)
      const opzioni = select.findAll('option')
      expect(opzioni[0].element.value).toBe('')
      expect(opzioni[0].text()).toBe(messages.it.filtri.tutte)
      expect(opzioni.slice(1).map(o => o.element.value)).toEqual(valori)
    }
  })

  it('filtri in AND; un filtro su "Tutte" non viene inviato', async () => {
    const wrapper = mount(FilterBar, { global: { plugins: [creaI18n()] } })

    await wrapper.find('select[data-test="filtro-categoria"]').setValue('Buca stradale')
    await wrapper.find('select[data-test="filtro-circoscrizione"]').setValue('Centro storico-Piedicastello')
    expect(wrapper.emitted('cambia').at(-1)[0]).toEqual({
      categoria: 'Buca stradale',
      circoscrizione: 'Centro storico-Piedicastello'
    })

    await wrapper.find('select[data-test="filtro-categoria"]').setValue('')
    expect(wrapper.emitted('cambia').at(-1)[0]).toEqual({
      circoscrizione: 'Centro storico-Piedicastello'
    })
  })
})

describe('DetailPanel', () => {
  it('mostra categoria, descrizione, foto, data, stato e classe; nessun dato dell\'autore', () => {
    const segnalazione = {
      ...visibili[0],
      foto: ['/uploads/buca1.jpg'],
      autore: '64a2f1c8e4b0000000000999'
    }
    const wrapper = mount(DetailPanel, { props: { segnalazione }, global: { plugins: [creaI18n()] } })
    const testo = wrapper.text()

    expect(testo).toContain('Buca stradale')
    expect(testo).toContain('Buca in via Belenzani')
    expect(testo).toContain(messages.it.stati.Validata)
    expect(testo).toContain(messages.it.classi.Alta)
    expect(testo).toContain('2026')
    expect(wrapper.find('img').attributes('src')).toBe('/uploads/buca1.jpg')
    expect(wrapper.html()).not.toContain('64a2f1c8e4b0000000000999')
  })
})