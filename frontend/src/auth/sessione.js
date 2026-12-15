import { ref } from 'vue'

const SESSION_KEY = 'trento-segnala-sessione'

function leggiDaStorage() {
  const data = sessionStorage.getItem(SESSION_KEY)
  if (!data) return null
  try {
    return JSON.parse(data)
  } catch {
    return null
  }
}

export const sessioneCorrente = ref(leggiDaStorage())

export function salvaSessione(sessione) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessione))
  sessioneCorrente.value = sessione
}

export function leggiSessione() {
  return leggiDaStorage()
}

export function cancellaSessione() {
  sessionStorage.removeItem(SESSION_KEY)
  sessioneCorrente.value = null
}

export function percorsoIniziale(ruolo) {
  switch (ruolo) {
    case 'operatore':
      return '/operatore'
    case 'ufficio_tecnico':
      return '/ufficio-tecnico'
    case 'amministratore':
      return '/amministratore'
    default:
      return '/'
  }
}