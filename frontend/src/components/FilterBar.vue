<template>
  <div class="filter-bar">
    <div>
      <label>{{ $t('filtri.categoria') }}</label>
      <select data-test="filtro-categoria" v-model="filters.categoria" @change="onFilterChange">
        <option value="">{{ $t('filtri.tutte') }}</option>
        <option v-for="cat in CATEGORIE" :key="cat" :value="cat">{{ cat }}</option>
      </select>
    </div>
    <div>
      <label>{{ $t('filtri.stato') }}</label>
      <select data-test="filtro-stato" v-model="filters.stato" @change="onFilterChange">
        <option value="">{{ $t('filtri.tutte') }}</option>
        <option v-for="st in STATI_VISIBILI" :key="st" :value="st">{{ $t(`stati.${st}`) || st }}</option>
      </select>
    </div>
    <div>
      <label>{{ $t('filtri.classePriorita') }}</label>
      <select data-test="filtro-classePriorita" v-model="filters.classePriorita" @change="onFilterChange">
        <option value="">{{ $t('filtri.tutte') }}</option>
        <option v-for="cl in CLASSI" :key="cl" :value="cl">{{ $t(`classi.${cl}`) || cl }}</option>
      </select>
    </div>
    <div>
      <label>{{ $t('filtri.circoscrizione') }}</label>
      <select data-test="filtro-circoscrizione" v-model="filters.circoscrizione" @change="onFilterChange">
        <option value="">{{ $t('filtri.tutte') }}</option>
        <option v-for="circ in CIRCOSCRIZIONI" :key="circ" :value="circ">{{ circ }}</option>
      </select>
    </div>
    <div>
      <label>{{ $t('lingua') }}</label>
      <select data-test="lingua" v-model="currentLocale">
        <option value="it">Italiano</option>
        <option value="en">English</option>
      </select>
    </div>
  </div>
</template>

<script>
import { ref, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { CATEGORIE, STATI_VISIBILI, CLASSI, CIRCOSCRIZIONI } from '@shared/constants.js'

export default {
  name: 'FilterBar',
  emits: ['cambia'],
  setup(props, { emit }) {
    const { locale } = useI18n()
    const currentLocale = ref(locale.value)

    watch(currentLocale, (newLocale) => {
      locale.value = newLocale
    })

    const filters = reactive({
      categoria: '',
      stato: '',
      classePriorita: '',
      circoscrizione: ''
    })

    const onFilterChange = () => {
      const activeFilters = {}
      for (const [key, val] of Object.entries(filters)) {
        if (val !== '') {
          activeFilters[key] = val
        }
      }
      emit('cambia', activeFilters)
    }

    return {
      CATEGORIE,
      STATI_VISIBILI,
      CLASSI,
      CIRCOSCRIZIONI,
      filters,
      currentLocale,
      onFilterChange
    }
  }
}
</script>
