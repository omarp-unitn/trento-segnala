<template>
  <div class="lingua-selector">
    <label>{{ $t('lingua') }}</label>
    <select data-test="lingua" v-model="currentLocale">
      <option value="it">Italiano</option>
      <option value="en">English</option>
    </select>
  </div>
</template>

<script>
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

export default {
  name: 'LinguaSelector',
  setup() {
    const { locale } = useI18n()
    const currentLocale = ref(locale.value)

    watch(currentLocale, (newLocale) => {
      locale.value = newLocale
    })

    return {
      currentLocale
    }
  }
}
</script>
