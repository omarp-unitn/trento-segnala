import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import FilterBar from '@/components/FilterBar.vue'
import { messages } from '@/i18n/messages.js'

describe('Selettore lingua it/en', () => {
  it('cambia lingua e lascia invariati i filtri attivi', async () => {
    const i18n = createI18n({ legacy: false, locale: 'it', fallbackLocale: 'it', messages })
    const wrapper = mount(FilterBar, { global: { plugins: [i18n] } })

    const categoria = () => wrapper.find('select[data-test="filtro-categoria"]')
    await categoria().setValue('Buca stradale')
    const emissioni = wrapper.emitted('cambia').length

    await wrapper.find('select[data-test="lingua"]').setValue('en')

    expect(i18n.global.locale.value).toBe('en')
    expect(categoria().find('option').text()).toBe(messages.en.filtri.tutte)
    expect(categoria().element.value).toBe('Buca stradale')
    expect(wrapper.emitted('cambia').length).toBe(emissioni)
  })
})