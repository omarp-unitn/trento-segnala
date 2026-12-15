import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import FilterBar from '@/components/FilterBar.vue'
import LinguaSelector from '@/components/LinguaSelector.vue'
import { messages } from '@/i18n/messages.js'

describe('Selettore lingua it/en', () => {
  it('cambia lingua e lascia invariati i filtri attivi', async () => {
    const i18n = createI18n({ legacy: false, locale: 'it', fallbackLocale: 'it', messages })
    const WrapperComponent = {
      components: { FilterBar, LinguaSelector },
      template: '<div><FilterBar @cambia="onFiltra" /><LinguaSelector /></div>',
      methods: {
        onFiltra(f) { this.filtri = f }
      },
      data() { return { filtri: {} } }
    }
    const wrapper = mount(WrapperComponent, { global: { plugins: [i18n] } })

    const categoria = () => wrapper.find('select[data-test="filtro-categoria"]')
    await categoria().setValue('Buca stradale')
    const filterBarWrapper = wrapper.findComponent(FilterBar)
    const emissioni = filterBarWrapper.emitted('cambia').length

    await wrapper.find('select[data-test="lingua"]').setValue('en')

    expect(i18n.global.locale.value).toBe('en')
    expect(categoria().find('option').text()).toBe(messages.en.filtri.tutte)
    expect(categoria().element.value).toBe('Buca stradale')
    expect(filterBarWrapper.emitted('cambia').length).toBe(emissioni)
  })
})
