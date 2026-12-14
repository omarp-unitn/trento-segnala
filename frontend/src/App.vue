<template>
  <div id="app">
    <h1>Trento Segnala</h1>
    <FilterBar @cambia="onFiltra" />
    <MapView :filtri="filtri" @seleziona="onSeleziona" />
    <DetailPanel v-if="selezionata" :segnalazione="selezionata" />
  </div>
</template>

<script>
import { ref, reactive } from 'vue'
import FilterBar from '@/components/FilterBar.vue'
import MapView from '@/components/MapView.vue'
import DetailPanel from '@/components/DetailPanel.vue'

export default {
  name: 'App',
  components: {
    FilterBar,  
    MapView,
    DetailPanel
  },
  setup() {
    const filtri = reactive({})
    const selezionata = ref(null)

    const onFiltra = (newFiltri) => {
      Object.keys(filtri).forEach(k => delete filtri[k])
      Object.assign(filtri, newFiltri)
    }

    const onSeleziona = (seg) => {
      selezionata.value = seg
    }

    return {
      filtri,
      selezionata,
      onFiltra,
      onSeleziona
    }
  }
}
</script>

<style>
#app {
  font-family: Arial, sans-serif;
  margin: 20px;
}
</style>
