import { createRouter as createVueRouter } from 'vue-router'
import MappaView from '@/views/MappaView.vue'

export const routes = [
  {
    path: '/',
    name: 'Mappa',
    component: MappaView
  }
]

export function creaRouter(history) {
  return createVueRouter({
    history,
    routes
  })
}
