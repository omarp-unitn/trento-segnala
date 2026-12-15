<template>
  <div class="login-view">
    <h2>{{ $t('accesso.titolo') }}</h2>
    <form @submit.prevent="eseguiLogin">
      <div class="form-group">
        <label for="login-email-input">{{ $t('accesso.email') }}</label>
        <input
          id="login-email-input"
          type="email"
          v-model="email"
          data-test="login-email"
          required
        />
      </div>
      <div class="form-group">
        <label for="login-password-input">{{ $t('accesso.password') }}</label>
        <input
          id="login-password-input"
          type="password"
          v-model="password"
          data-test="login-password"
          required
        />
      </div>
      <button type="submit" data-test="login-invia">{{ $t('accesso.invia') }}</button>
    </form>
    <div v-if="erroreChiave" data-test="login-errore" role="alert" class="error-message">
      {{ $t(erroreChiave) }}
    </div>
  </div>
</template>

<script>
import { salvaSessione, percorsoIniziale } from '@/auth/sessione.js'

export default {
  name: 'LoginView',
  data() {
    return {
      email: '',
      password: '',
      erroreChiave: ''
    }
  },
  methods: {
    async eseguiLogin() {
      this.erroreChiave = ''
      try {
        const res = await fetch('/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: this.email, password: this.password })
        })
        const data = await res.json()

        if (res.ok) {
          salvaSessione({ token: data.token, utente: data.utente })
          this.$router.push(percorsoIniziale(data.utente.ruolo))
        } else {
          switch (res.status) {
            case 400:
              this.erroreChiave = 'accesso.errori.campi'
              break
            case 401:
              this.erroreChiave = 'accesso.errori.credenziali'
              break
            case 403:
              this.erroreChiave = 'accesso.errori.nonAttivo'
              break
            case 423:
              this.erroreChiave = 'accesso.errori.bloccato'
              break
            default:
              this.erroreChiave = 'accesso.errori.generico'
              break
          }
        }
      } catch (err) {
        this.erroreChiave = 'accesso.errori.generico'
      }
    }
  }
}
</script>

<style scoped>
.login-view {
  max-width: 400px;
  margin: 40px auto;
  padding: 20px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
.form-group {
  margin-bottom: 15px;
}
.form-group label {
  display: block;
  margin-bottom: 5px;
}
.form-group input {
  width: 100%;
  padding: 8px;
  box-sizing: border-box;
}
button {
  padding: 10px 15px;
  background-color: #0056b3;   /* era #007bff */
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.error-message {
  margin-top: 15px;
  color: #b00020;              /* era red */
}
</style>
