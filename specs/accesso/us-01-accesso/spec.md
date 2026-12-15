# Specifica tecnica – US-01: Accesso con email e password (Issue #2)

Epic: Accesso (`specs/accesso/intent.md`)
Riferimenti: RF1, RNF7, RNF8, RNF10, UC-01, Issue #2, CH-TS-03
Stato: approvato
Scope tecnico: backend (Node.js, Express 5, Mongoose) e frontend (Vue 3, Vite, vue-router)

## 1. Obiettivo
Consentire a cittadini e personale comunale (operatori, uffici tecnici, amministratori) di autenticarsi con email e password, con credenziali protette da hash non reversibile, blocco dell'account per 15 minuti dopo 5 tentativi falliti e reindirizzamento alla schermata principale del proprio ruolo; proteggere lato server e lato client le funzioni riservate a ciascun ruolo (RF1).

## 2. Modello dati – Utente

In `shared/constants.js` si aggiunge:
```javascript
export const RUOLI = ["cittadino", "operatore", "ufficio_tecnico", "amministratore"];
```

`src/models/Utente.js`:
```javascript
const utenteSchema = new mongoose.Schema({
  nome:             { type: String, required: true, trim: true },
  cognome:          { type: String, required: true, trim: true },
  email:            { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash:     { type: String, required: true, select: false }, // hash bcrypt, mai la password in chiaro (RNF7)
  ruolo:            { type: String, required: true, enum: RUOLI, default: "cittadino" },
  attivo:           { type: Boolean, default: false },  // diventa true con la conferma via email (US-02)
  tentativiFalliti: { type: Number, default: 0 },
  bloccoFino:       { type: Date, default: null },
  consensoPrivacy:  { type: Date }                       // usato da US-02 (RNF6)
});

export default mongoose.model("Utente", utenteSchema, "utenti");
```
I campi per il collegamento di attivazione saranno aggiunti da US-02.

## 3. Endpoint

### POST `/api/v1/auth/login`
- Autenticazione: nessuna.
- Body JSON: `email` (stringa, obbligatoria), `password` (stringa, obbligatoria).
- Logica, in quest'ordine:
  1. Se `email` o `password` mancano o non sono stringhe: **400**.
  2. Si cerca l'utente per email (in minuscolo). Se non esiste: **401** con il messaggio generico; nessun contatore.
  3. Se `bloccoFino` è nel futuro: **423** con il messaggio di blocco; il tentativo non viene contato e il blocco non si allunga.
  4. Se `bloccoFino` è nel passato: si azzerano `tentativiFalliti` e `bloccoFino` prima di procedere.
  5. Se la password non corrisponde all'hash: `tentativiFalliti` + 1; se arriva a 5, `bloccoFino` = adesso + 15 minuti. Risposta **401** con il messaggio generico (anche al quinto errore: il blocco si manifesta dal tentativo successivo).
  6. Se la password corrisponde ma `attivo` è false: **403** con il messaggio che invita ad aprire il collegamento ricevuto via email.
  7. Altrimenti: si azzerano `tentativiFalliti` e `bloccoFino` e si genera un JWT firmato con `SUPER_SECRET`, durata 8 ore, con payload `{ sub: <id utente>, ruolo }`.
- Risposte:
  - 200: `{ token, utente: { id, nome, cognome, email, ruolo } }`
  - 400, 401, 403, 423: `{ error: "<messaggio>" }`
  - 500: `{ error: "Errore interno del server" }`

### GET `/api/v1/auth/me`
- Autenticazione: header `Authorization: Bearer <token>`.
- 200: `{ id, nome, cognome, email, ruolo }` dell'utente del token.
- 401: token assente, non valido o scaduto.
- 500: Errore interno del server.
- Serve al frontend per verificare il token salvato e rende verificabile il middleware.

### Middleware `src/middleware/auth.js`
- `autenticazione`: verifica il JWT dell'header `Authorization`; se manca o non è valido risponde 401, altrimenti mette `{ id, ruolo }` in `req.utente`.
- `richiediRuolo(...ruoli)`: risponde 403 se `req.utente.ruolo` non è tra i ruoli ammessi. Sarà usato dagli endpoint delle user story successive.

## 4. Frontend
- vue-router con le rotte:
  - `/` – mappa (US-05), pubblica: visitatori e cittadini;
  - `/accesso` – `LoginView.vue`;
  - `/operatore`, `/ufficio-tecnico`, `/amministratore` – pagine segnaposto con il solo titolo, accessibili solo al ruolo corrispondente.
- `App.vue` contiene l'intestazione (titolo, collegamento "Accedi" oppure email dell'utente e pulsante "Esci", selettore di lingua) e `<router-view>`; la mappa, i filtri e il dettaglio di US-05 diventano la vista della rotta `/` senza cambiare comportamento.
- Il token e i dati dell'utente sono conservati in `sessionStorage`; "Esci" li cancella (nessun logout lato server).
- Controllo di navigazione: chi apre un'area di un altro ruolo, o un'area riservata senza accesso, viene portato su `/accesso`.
- Dopo l'accesso: cittadino → `/`; operatore → `/operatore`; ufficio tecnico → `/ufficio-tecnico`; amministratore → `/amministratore`.
- `LoginView.vue`: campi email e password con etichette associate, pulsante "Accedi", messaggio di errore annunciato agli screen reader (`role="alert"`), utilizzabile da tastiera (RNF8).
- Testi in `frontend/src/i18n/messages.js`, italiano e inglese (RNF10), nella sezione `accesso`.

## 5. Scenari Given-When-Then

Dati di prova (Issue #2), password «Password-2026» per tutti:
- cittadino «anna@example.com», attivo;
- operatore «operatore@comune.trento.it», attivo;
- cittadino «inattivo@example.com», non attivo (per la decisione sul profilo non attivato).

Gli utenti sono creati da `scripts/seed-utenti.js` (database di sviluppo, `DB_URL`) e, nei test, dalla stessa funzione esportata su `DB_URL_TEST`.

- AC-US01-01
  Given un visitatore
  When apre la schermata di accesso
  Then vede i campi email e password e il pulsante "Accedi"
  And dato il cittadino «anna@example.com», quando accede con «Password-2026», allora riceve 200 con il token e il ruolo "cittadino".
- AC-US01-02
  Given il cittadino «anna@example.com»
  When accede
  Then viene portato sulla mappa (`/`)
  And dato l'operatore «operatore@comune.trento.it», quando accede, allora viene portato su `/operatore`; se il cittadino apre `/operatore`, viene portato su `/accesso`.
- AC-US01-03
  Given il cittadino «anna@example.com»
  When sbaglia la password
  Then riceve 401 e vede il messaggio di errore generico, identico a quello di un'email inesistente
  And dopo il quinto errore, anche con la password corretta riceve 423 per 15 minuti; con `bloccoFino` nel passato l'accesso con la password corretta riesce (verifica senza attendere 15 minuti).
- Profilo non attivato (intent, decisione 6)
  Given il cittadino «inattivo@example.com»
  When accede con la password corretta
  Then riceve 403 con il messaggio che invita ad aprire il collegamento ricevuto via email.

## 6. Aree di concern, decisioni e domande aperte

### Decisioni del team (`specs/accesso/intent.md`)
1. Ruoli: cittadino, operatore, ufficio tecnico, amministratore; un ruolo per utente.
2. Account del personale creati con lo script di seed; gestione da parte dell'amministratore fuori ambito (RF12).
3. Sessione: JWT firmato con `SUPER_SECRET`, durata 8 ore, header `Authorization: Bearer`; nessun logout lato server.
4. Blocco contato per account; email inesistenti senza blocco ma con lo stesso messaggio; contatore azzerato dopo un accesso riuscito o alla scadenza del blocco.
5. Un unico messaggio generico per email inesistente e password sbagliata; messaggio specifico durante il blocco.
6. Profilo non attivato: accesso rifiutato con invito ad aprire il collegamento.
7. Schermate principali: cittadino → mappa; altri ruoli → pagina segnaposto della propria area.

### Decisioni della spec
8. Percorsi: `POST /api/v1/auth/login`, `GET /api/v1/auth/me`.
9. Codici: 400 dati mancanti, 401 credenziali errate o token non valido, 403 profilo non attivato o ruolo non autorizzato, 423 account bloccato.
10. Il quinto tentativo errato risponde ancora 401; il blocco (423) si manifesta dal tentativo successivo.
11. Il campo della password cifrata si chiama `passwordHash` ed è escluso dalle query per impostazione predefinita (`select: false`).
12. Il token è conservato in `sessionStorage` (si perde alla chiusura del browser, coerente con l'assenza di logout lato server).
13. La mappa resta pubblica (RF4); il pulsante "Esci" cancella il token sul client.

### Dipendenze nuove
- Backend: `bcryptjs` (hash delle password), `jsonwebtoken` (JWT).
- Frontend: `vue-router`.

