<template>
  <div id="app">
    <header class="app-header">
      <h1>Trento Segnala</h1>
      <LinguaSelector />
    </header>
    <router-view />
  </div>
</template>

<script>
import LinguaSelector from '@/components/LinguaSelector.vue'

export default {
  name: 'App',
  components: {
    LinguaSelector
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
</style>
