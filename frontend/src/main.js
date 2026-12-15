import { createApp } from 'vue'
import { createI18n } from 'vue-i18n'
import { createWebHistory } from 'vue-router'
import App from './App.vue'
import { messages } from './i18n/messages.js'
import { creaRouter } from './router/index.js'

const i18n = createI18n({
  legacy: false,
  locale: 'it',
  fallbackLocale: 'it',
  messages
})

const router = creaRouter(createWebHistory())

const app = createApp(App)
app.use(i18n)
app.use(router)
app.mount('#app')
