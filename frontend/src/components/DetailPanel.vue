<template>
  <div v-if="segnalazione" class="detail-panel">
    <h3>{{ segnalazione.categoria }}</h3>
    <dl>
      <dt>{{ $t('dettaglio.descrizione') }}</dt>
      <dd>{{ segnalazione.descrizione }}</dd>

      <template v-if="segnalazione.foto && segnalazione.foto.length">
        <dt>{{ $t('dettaglio.foto') }}</dt>
        <dd>
          <img
            v-for="(foto, index) in segnalazione.foto"
            :key="index"
            :src="foto"
            :alt="$t('dettaglio.foto')"
          />
        </dd>
      </template>

      <dt>{{ $t('dettaglio.data') }}</dt>
      <dd>{{ dataFormattata }}</dd>

      <dt>{{ $t('filtri.stato') }}</dt>
      <dd>{{ etichetta('stati', segnalazione.stato) }}</dd>

      <template v-if="segnalazione.classePriorita">
        <dt>{{ $t('filtri.classePriorita') }}</dt>
        <dd>{{ etichetta('classi', segnalazione.classePriorita) }}</dd>
      </template>
    </dl>
  </div>
</template>

<script>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

export default {
  name: 'DetailPanel',
  props: {
    segnalazione: {
      type: Object,
      default: null
    }
  },
  setup(props) {
    const { locale, tm, rt } = useI18n()

    const dataFormattata = computed(() => {
      if (!props.segnalazione?.dataInvio) return ''
      return new Date(props.segnalazione.dataInvio).toLocaleString(
        locale.value === 'en' ? 'en-GB' : 'it-IT',
        { dateStyle: 'medium', timeStyle: 'short' }
      )
    })

    // tm/rt invece di $t(`stati.${valore}`): funziona anche con chiavi che contengono spazi ("In lavorazione")
    const etichetta = (gruppo, valore) => {
      const voci = tm(gruppo)
      return voci && voci[valore] ? rt(voci[valore]) : valore
    }

    return { dataFormattata, etichetta }
  }
}
</script>

<style scoped>
.detail-panel dt { font-weight: bold; margin-top: 8px; }
.detail-panel dd { margin: 2px 0 0 0; }
.detail-panel img { max-width: 240px; max-height: 180px; margin-right: 8px; }
</style>