<template>
  <div id="app">
    <header class="app-header">
      <h1>Trento Segnala</h1>
      <div class="header-controls">
        <div class="auth-section">
          <template v-if="!utenteCorrente">
            <router-link to="/accesso" data-test="header-accedi">{{ $t('accesso.accedi') }}</router-link>
          </template>
          <template v-else>
            <span data-test="header-utente-email">{{ utenteCorrente.email }}</span>
            <button @click="esci" data-test="header-esci">{{ $t('accesso.esci') }}</button>
          </template>
        </div>
        <LinguaSelector />
      </div>
    </header>
    <router-view />
  </div>
</template>

<script>
import LinguaSelector from '@/components/LinguaSelector.vue'
import { sessioneCorrente, cancellaSessione } from '@/auth/sessione.js'

export default {
  name: 'App',
  components: { LinguaSelector },
  setup() {
    return { sessioneCorrente }
  },
  computed: {
    utenteCorrente() {
      return this.sessioneCorrente?.utente ?? null
    }
  },
  methods: {
    esci() {
      cancellaSessione()
      if (this.$router.currentRoute.value.path !== '/') {
        this.$router.push('/')
      }
    }
  }
}
</script>

<style>
#app {
  font-family: Arial, sans-serif;
  margin: 20px;
}
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.header-controls {
  display: flex;
  align-items: center;
  gap: 15px;
}
.auth-section {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
