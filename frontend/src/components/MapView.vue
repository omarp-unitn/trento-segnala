<template>
  <div class="map-view">
    <div id="map" ref="mapContainer" style="height: 400px;"></div>
    <div v-if="segnalazioni.length === 0" class="empty-message">
      {{ $t('mappa.vuota') }}
    </div>
    <div data-test="legenda" class="legenda">
      <h4>{{ $t('mappa.legenda') }}</h4>
      <ul>
        <li v-for="classe in CLASSI" :key="classe">
          <span class="color-box" :style="{ backgroundColor: COLORI[classe] }"></span>
          {{ $t(`classi.${classe}`) }}
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
  .color-box { display: inline-block; width: 14px; height: 14px; margin-right: 6px; vertical-align: middle; }
  .legenda ul { list-style: none; padding: 0; }
</style>

<script>
import 'leaflet/dist/leaflet.css'
import { ref, onMounted, watch, onUnmounted } from 'vue'
import L from 'leaflet'
import { CLASSI } from '@shared/constants.js'
import { COLORI } from '@/constants/colors.js'

export default {
  name: 'MapView',
  props: {
    filtri: {
      type: Object,
      default: () => ({})
    }
  },
  emits: ['seleziona'],
  setup(props, { emit }) {
    const mapContainer = ref(null)
    const segnalazioni = ref([])
    let map = null
    let markersLayer = null

  

    const fetchSegnalazioni = async (filters = {}) => {
      try {
        let url = '/api/v1/segnalazioni'
        const params = new URLSearchParams()
        for (const [key, value] of Object.entries(filters)) {
          if (value !== undefined && value !== '') {
            params.append(key, value)
          }
        }
        const queryString = params.toString()
        if (queryString) {
          url += `?${queryString}`
        }

        const res = await fetch(url)
        if (res.ok) {
          const data = await res.json()
          segnalazioni.value = data
          updateMarkers()
        }
      } catch (err) {
        console.error('Error fetching segnalazioni:', err)
      }
    }

    const updateMarkers = () => {
      if (!markersLayer) return
      markersLayer.clearLayers()

      segnalazioni.value.forEach(seg => {
        if (seg.posizione && seg.posizione.coordinates) {
          const [lng, lat] = seg.posizione.coordinates
          const color = COLORI[seg.classePriorita] || '#616161'
          const icon = L.divIcon({
            className: 'custom-marker',
            html: `<div style="background-color: ${color}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid #fff;"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          })
          const marker = L.marker([lat, lng], { icon })
          marker.on('click', () => {
            emit('seleziona', seg)
          })
          markersLayer.addLayer(marker)
        }
      })
    }

    onMounted(() => {
      if (mapContainer.value) {
        map = L.map(mapContainer.value).setView([46.06787, 11.12108], 13)
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map)
        markersLayer = L.layerGroup().addTo(map)
      }
      fetchSegnalazioni(props.filtri)
    })

    watch(() => props.filtri, (newFiltri) => {
      fetchSegnalazioni(newFiltri)
    }, { deep: true })

    onUnmounted(() => {
      if (map) {
        map.remove()
      }
    })

    return {
      mapContainer,
      segnalazioni,
      CLASSI,
      COLORI
    }
  }
}
</script>
