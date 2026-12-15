# Piano di Implementazione – US-01: Accesso con email e password (Issue #2)

Riferimenti: RF1, RNF7, RNF8, RNF10, UC-01, AC-US01-01..03, CH-TS-03
Fonti: `specs/accesso/us-01-accesso/spec.md`, `oas3.yaml`, `specs/accesso/intent.md`

## 1. Panoramica
Accesso con email e password per i quattro ruoli, con hash `bcryptjs`, JWT di 8 ore, blocco per 15 minuti dopo 5 tentativi falliti, rifiuto dei profili non attivati, reindirizzamento per ruolo e protezione delle aree riservate lato server e lato client. Test prima del codice.

## 2. Tracciabilità AC → test

| AC / scenario | Test |
|---|---|
| AC-US01-01 | `tests/auth.test.js`, `frontend/src/__tests__/LoginView.spec.js` |
| AC-US01-02 | `frontend/src/__tests__/router.spec.js`, `LoginView.spec.js` |
| AC-US01-03 | `tests/auth.test.js`, `LoginView.spec.js` |
| Profilo non attivato | `tests/auth.test.js`, `LoginView.spec.js` |
| GET /api/v1/auth/me, middleware | `tests/auth.test.js` |
| RNF10 | `LoginView.spec.js`, `i18n.spec.js` |

## 3. Task

### Task 1 – Dipendenze e costanti
- File: `package.json`, `package-lock.json`, `frontend/package.json`, `frontend/package-lock.json`, `shared/constants.js`
- Backend: `bcryptjs`, `jsonwebtoken`. Frontend: `vue-router`.
- Contratto: `export const RUOLI = ["cittadino", "operatore", "ufficio_tecnico", "amministratore"]` in `shared/constants.js`.
- Verifica: `npm test` → test di US-05 verdi; `cd frontend && npm test` → 8/8.

### Task 2 – Modello Utente
- File: `src/models/Utente.js`
- Contratto: schema della sezione 2 della spec; `export default mongoose.model("Utente", utenteSchema, "utenti")`.
- Verifica: `node -e 'import("./src/models/Utente.js").then(m=>console.log(m.default.collection.collectionName))'` → `utenti`.

### Task 3 – Dati di prova degli utenti
- File: `scripts/seed-utenti.js` (nuovo; `scripts/seed.js` non si modifica)
- Contratto:
  - `export const PASSWORD_PROVA = "Password-2026"`;
  - `export async function preparaUtenti()` → array di 3 oggetti pronti per `Utente.insertMany`, con `passwordHash` calcolato con `bcryptjs`:
    - Anna Rossi, `anna@example.com`, cittadino, attivo;
    - Operatore Comunale, `operatore@comune.trento.it`, operatore, attivo;
    - Utente Inattivo, `inattivo@example.com`, cittadino, non attivo;
  - `export async function seedUtenti()`: si connette con `DB_URL`, sostituisce gli utenti con quelli di `preparaUtenti()`, si disconnette; eseguita solo con `node scripts/seed-utenti.js`.
- Verifica: `node -e 'import("./scripts/seed-utenti.js").then(async m=>{const u=await m.preparaUtenti();console.log(u.length,u[0].passwordHash.startsWith("$2"))})'` → `3 true`. Lo script non va eseguito: lo lancia il team.
- AC: dati di prova di AC-US01-01..03.

### Task 4 – Test del backend (rossi)
- File: `tests/auth.test.js`
- Usa solo `DB_URL_TEST`; prima di ogni test svuota e ripopola **solo** la collezione `utenti` con `preparaUtenti()`.
- Test (ID nel nome):
  - AC-US01-01: login di anna → 200, `token` stringa, `utente` con `id, nome, cognome, email, ruolo`, ruolo `cittadino`, nessun `passwordHash` nella risposta.
  - AC-US01-01: email o password mancanti → 400 `{ error }`.
  - AC-US01-03: password sbagliata e email inesistente → entrambe 401 con **lo stesso** `error`.
  - AC-US01-03: 5 password sbagliate (tutte 401), poi la password corretta → 423.
  - AC-US01-03: durante il blocco un ulteriore tentativo → 423 e `bloccoFino` invariato nel database.
  - AC-US01-03: con `bloccoFino` impostato nel passato e 5 tentativi registrati, la password corretta → 200 e `tentativiFalliti` torna 0.
  - Profilo non attivato: `inattivo@example.com` con password corretta → 403 `{ error }`.
  - `/me`: con il token di anna → 200 con i suoi dati; senza token o con token non valido → 401.
- Verifica: `npm test` → i nuovi test falliscono con 404; i test di US-05 restano verdi.

### Task 5 – Middleware e rotte di autenticazione
- File: `src/middleware/auth.js`, `src/routes/auth.js`, `src/app.js`
- Contratto:
  - `export function autenticazione(req, res, next)`: JWT dall'header `Authorization: Bearer`; 401 `{ error }` se assente o non valido; altrimenti `req.utente = { id, ruolo }`.
  - `export function richiediRuolo(...ruoli)`: middleware, 403 `{ error }` se `req.utente.ruolo` non è tra i ruoli.
  - Router montato con `app.use("/api/v1/auth", authRouter)`; logica del login esattamente come nella sezione 3 della spec.
- Verifica: `npm test` → tutti i test verdi (US-05 e US-01).
- AC: AC-US01-01, AC-US01-03, profilo non attivato.

### Task 6 – Router e ristrutturazione del frontend (senza nuove funzionalità)
- File: `frontend/src/router/index.js`, `frontend/src/views/MappaView.vue`, `frontend/src/components/LinguaSelector.vue`, `frontend/src/components/FilterBar.vue`, `frontend/src/App.vue`, `frontend/src/main.js`, `frontend/src/__tests__/i18n.spec.js`
- Contratto:
  - `MappaView.vue` contiene FilterBar, MapView e DetailPanel, con il comportamento attuale di `App.vue`.
  - `router/index.js` esporta `routes` (per ora solo `/` → `MappaView`) e `creaRouter(history)`; `main.js` usa `creaRouter(createWebHistory())`.
  - Il selettore di lingua passa da FilterBar a `LinguaSelector.vue` (stesso `data-test="lingua"`), mostrato in `App.vue`; il test di `i18n.spec.js` monta FilterBar insieme a LinguaSelector e verifica lo stesso comportamento (filtro invariato al cambio lingua).
  - `App.vue`: intestazione con titolo e `LinguaSelector`, poi `<router-view>`.
- Verifica: `cd frontend && npm test` → 8/8; `npm run build` ok; nel browser la mappa funziona come prima.

### Task 7 – Test del frontend (rossi)
- File: `frontend/src/__tests__/sessione.spec.js`, `frontend/src/__tests__/router.spec.js`, `frontend/src/__tests__/LoginView.spec.js`
- Contratto verificato dai test:
  - `frontend/src/auth/sessione.js`: `salvaSessione({ token, utente })`, `leggiSessione()` → `{ token, utente }` o `null`, `cancellaSessione()`, `percorsoIniziale(ruolo)` → `/`, `/operatore`, `/ufficio-tecnico`, `/amministratore`; dati in `sessionStorage` con la chiave `trento-segnala-sessione`.
  - `router/index.js`: rotte `/`, `/accesso`, `/operatore`, `/ufficio-tecnico`, `/amministratore`; le aree riservate hanno `meta.ruolo`; la guardia porta su `/accesso` chi non ha la sessione o ha un altro ruolo.
  - `LoginView.vue`: `data-test` `login-email`, `login-password`, `login-invia`, `login-errore` (con `role="alert"`); `<label>` associate ai campi; invia `POST /api/v1/auth/login`; in caso di 200 salva la sessione e naviga a `percorsoIniziale(ruolo)`; in caso di errore mostra il messaggio tradotto in base al codice: 400 `accesso.errori.campi`, 401 `accesso.errori.credenziali`, 403 `accesso.errori.nonAttivo`, 423 `accesso.errori.bloccato`, altro `accesso.errori.generico`.
  - Chiavi in `messages.js` (it e en): `accesso.titolo`, `accesso.email`, `accesso.password`, `accesso.invia`, `accesso.accedi`, `accesso.esci`, `accesso.errori.*` (5 chiavi), `aree.operatore`, `aree.ufficioTecnico`, `aree.amministratore`.
- Test: router con `createMemoryHistory`; `fetch` simulato con le risposte 200, 401, 403 e 423 di `oas3.yaml`; reindirizzamento di cittadino (`/`) e operatore (`/operatore`); cittadino che apre `/operatore` → `/accesso`; messaggi diversi in it e en.
- Verifica: `cd frontend && npm test` → i nuovi test falliscono per moduli mancanti; gli 8 di US-05 restano verdi.

### Task 8 – Accesso nel frontend
- File: `frontend/src/auth/sessione.js`, `frontend/src/router/index.js`, `frontend/src/views/LoginView.vue`, `frontend/src/views/OperatoreView.vue`, `frontend/src/views/UfficioTecnicoView.vue`, `frontend/src/views/AmministratoreView.vue`, `frontend/src/App.vue`, `frontend/src/i18n/messages.js`
- Contratto: quello del Task 7; le viste segnaposto mostrano solo il titolo (`aree.*`); in `App.vue` collegamento "Accedi" (`data-test="header-accedi"`) oppure email dell'utente e pulsante "Esci" (`data-test="header-esci"`), che cancella la sessione e porta a `/`.
- Verifica: `cd frontend && npm test` → tutti verdi; `npm run build` ok.
- AC: AC-US01-01, AC-US01-02, AC-US01-03.

### Task 9 – Documentazione
- File: `docs/data-model.md`, `docs/architecture.md` (aggiornamento incrementale, sezione 6 di AGENTS.md: il contenuto di US-05 resta invariato)
- Contratto:
  - `docs/data-model.md`: aggiungere una sezione "Utente" dopo quella della segnalazione, con:
    - campi e tipi di `src/models/Utente.js`, collezione `utenti`, email univoca in minuscolo;
    - `passwordHash` (bcryptjs) con `select: false`, mai restituito dalle API;
    - ruoli da `RUOLI` in `shared/constants.js`;
    - `tentativiFalliti` e `bloccoFino` per il blocco di 15 minuti dopo 5 tentativi (RNF7);
    - `consensoPrivacy` indicato come usato da US-02;
    - dati di prova in `scripts/seed-utenti.js`;
    - `autore` della segnalazione fa riferimento a Utente, senza `populate`.
  - `docs/architecture.md`:
    - titolo e introduzione: "US-05 e US-01";
    - diagramma: aggiungere `src/routes/auth.js`, `src/middleware/auth.js`, `src/models/Utente.js`, `router/index.js`, `LinguaSelector.vue`, `MappaView.vue` (che contiene FilterBar, MapView, DetailPanel), `LoginView.vue`, le tre viste delle aree, `auth/sessione.js`;
    - sezione backend: descrizione del login con i controlli nell'ordine di `src/routes/auth.js` e i codici 400, 401, 403, 423; messaggio 401 unico e hash fittizio per le email inesistenti; JWT HS256 di 8 ore con `SUPER_SECRET`, senza segreto di riserva; `/me`; middleware `autenticazione` e `richiediRuolo`;
    - test e script: `tests/auth.test.js` (solo collezione `utenti`), `scripts/seed-utenti.js` (`preparaUtenti()` per i test, `seedUtenti()` sul database di sviluppo `DB_URL`);
    - sezione frontend: `App.vue` con intestazione; rotte e guardia (ogni area riservata solo per il proprio ruolo); `MappaView`; `sessione.js` con `sessionStorage` e `sessioneCorrente`; `LoginView` con messaggi tradotti nel client in base al codice; `LinguaSelector`; nuovi test `sessione.spec.js`, `router.spec.js`, `LoginView.spec.js`;
    - configurazione: aggiungere `SUPER_SECRET`, le dipendenze `bcryptjs`, `jsonwebtoken`, `vue-router` e il contratto delle API in `oas3.yaml` nella radice;
    - decisioni: aggiungere quelle di US-01 (solo email e password, CH-TS-03; un ruolo per utente; account del personale da seed; nessun logout lato server; la guardia controlla il ruolo salvato, il server verifica il token).
- Verifica: `git diff docs/ | grep '^-' | grep -v '^---'` mostra solo le righe sostituite intenzionalmente (titolo, diagramma, righe di `app.js` e delle variabili d'ambiente); nessuna sezione di US-05 rimossa.

### Task 10 – Verifica finale
- `npm test` (radice) e `cd frontend && npm test && npm run build`.
- Il team esegue `node scripts/seed-utenti.js` e verifica a mano nel browser AC-US01-01..03 e il profilo non attivato, compreso il cambio di lingua nella schermata di accesso.
- Resoconto per AC con test ed esito.