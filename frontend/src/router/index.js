import { createRouter as createVueRouter } from 'vue-router'
import MappaView from '@/views/MappaView.vue'
import LoginView from '@/views/LoginView.vue'
import OperatoreView from '@/views/OperatoreView.vue'
import UfficioTecnicoView from '@/views/UfficioTecnicoView.vue'
import AmministratoreView from '@/views/AmministratoreView.vue'
import { leggiSessione } from '@/auth/sessione.js'

export const routes = [
  {
    path: '/',
    name: 'Mappa',
    component: MappaView
  },
  {
    path: '/accesso',
    name: 'Login',
    component: LoginView
  },
  {
    path: '/operatore',
    name: 'Operatore',
    component: OperatoreView,
    meta: { ruolo: 'operatore' }
  },
  {
    path: '/ufficio-tecnico',
    name: 'UfficioTecnico',
    component: UfficioTecnicoView,
    meta: { ruolo: 'ufficio_tecnico' }
  },
  {
    path: '/amministratore',
    name: 'Amministratore',
    component: AmministratoreView,
    meta: { ruolo: 'amministratore' }
  }
]

export function creaRouter(history) {
  const router = createVueRouter({
    history,
    routes
  })

  router.beforeEach((to, from, next) => {
    if (to.meta && to.meta.ruolo) {
      const sessione = leggiSessione()
      if (!sessione || !sessione.utente || sessione.utente.ruolo !== to.meta.ruolo) {
        return next('/accesso')
      }
    }
    next()
  })

  return router
}
