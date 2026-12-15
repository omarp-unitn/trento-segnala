# Architettura del Sistema – Trento Segnala (US-05 e US-01)

Il documento descrive l'architettura implementata per le User Story **US-05 (Mappa delle segnalazioni)** e **US-01 (Accesso con email e password)**, sulla base dei componenti presenti nel codice (`src/`, `shared/`, `scripts/`, `tests/`, `frontend/src/`). Il contratto delle API è in `oas3.yaml`, nella radice del progetto.

---

## 1. Panoramica

L'applicazione ha un'architettura client-server:
- **Backend**: API REST con Node.js (ES Modules), Express 5 e MongoDB Atlas tramite Mongoose; autenticazione con JWT e password cifrate con `bcryptjs`.
- **Frontend** (`frontend/`): applicazione Vue 3 con Vite, vue-router, Leaflet e OpenStreetMap per la mappa, vue-i18n per l'italiano e l'inglese.

```mermaid
graph LR
    subgraph FE ["Frontend (Vue 3 + Vite + vue-router + Leaflet)"]
        A[App.vue] --> LS[LinguaSelector.vue]
        A --> RV[router/index.js]
        RV --> MV[MappaView.vue]
        RV --> LV[LoginView.vue]
        RV --> AV["OperatoreView / UfficioTecnicoView / AmministratoreView"]
        MV --> FB[FilterBar.vue]
        MV --> MP[MapView.vue]
        MV --> DP[DetailPanel.vue]
        LV --> SES[auth/sessione.js]
        RV --> SES
        A --> SES
    end
    P["Proxy di Vite /api (solo sviluppo)"]
    subgraph BE ["Backend (Node.js + Express 5)"]
        I[index.js] --> E[src/app.js]
        E --> R1[src/routes/segnalazioni.js]
        E --> R2[src/routes/auth.js]
        R1 --> M1[src/models/Segnalazione.js]
        R2 --> M2[src/models/Utente.js]
        R2 --> MW[src/middleware/auth.js]
    end
    S[shared/constants.js]
    H[("MongoDB Atlas")]
    MP -- "GET /api/v1/segnalazioni" --> P
    LV -- "POST /api/v1/auth/login" --> P
    P --> E
    M1 --> H
    M2 --> H
    S -.-> R1
    S -.-> M1
    S -.-> M2
    S -.-> FB
```

---

## 2. Backend (`src/`, `shared/`, `scripts/`, `tests/`)

### Avvio e configurazione dell'app
- **`src/app.js`**: crea l'app Express, configura il parsing JSON, espone `GET /` (stato del servizio) e monta i router su `/api/v1/segnalazioni` e `/api/v1/auth`. Non apre connessioni e non chiama `listen`: è l'app usata dai test e dal test di carico.
- **`index.js`**: carica `.env`, si connette a MongoDB con `DB_URL` e avvia il server sulla porta `PORT`.
- **`shared/constants.js`**: costanti di dominio condivise da backend e frontend: `CATEGORIE`, `CIRCOSCRIZIONI`, `STATI`, `STATI_VISIBILI`, `CLASSI`, `RUOLI`.

### Modelli
- **`src/models/Segnalazione.js`**: schema della segnalazione, collezione `segnalazioni`, indice composto su stato, categoria, circoscrizione e classe di priorità.
- **`src/models/Utente.js`**: schema dell'utente, collezione `utenti`; `passwordHash` (bcryptjs) con `select: false`, mai restituito dalle API; ruoli da `RUOLI`.

Il dettaglio dei campi è in `docs/data-model.md`.

### Segnalazioni (US-05)
- **`src/routes/segnalazioni.js`** – `GET /api/v1/segnalazioni`, pubblico:
  - restituisce sempre e solo le segnalazioni negli stati visibili (`STATI_VISIBILI`);
  - filtri facoltativi `categoria`, `stato`, `classePriorita`, `circoscrizione`, combinati in AND, ciascuno con un solo valore preso dagli elenchi di `shared/constants.js`;
  - valori non ammessi, parametri ripetuti o stati non visibili (es. `stato=Inviata`): 400 `{ error }`;
  - lettura con `lean()`, esclusione di `autore` e `__v`, `_id` restituito come `id`;
  - errori interni: 500 con messaggio generico.

### Accesso (US-01)
- **`src/routes/auth.js`** – `POST /api/v1/auth/login`, controlli in quest'ordine:
  1. 400 se `email` o `password` mancano o non sono stringhe (impedisce iniezioni come `{ "$ne": null }`);
  2. 500 generico se manca `SUPER_SECRET` (nessun segreto di riserva nel codice);
  3. ricerca dell'utente per email in minuscolo; se non esiste, 401 con il messaggio generico, dopo un confronto con un hash fittizio, così i tempi di risposta non rivelano quali email sono registrate;
  4. 423 se l'account è bloccato (`bloccoFino` nel futuro); il tentativo non è contato e il blocco non si allunga; un blocco scaduto viene azzerato;
  5. confronto della password con bcryptjs; se errata, 401 con lo stesso messaggio generico e incremento di `tentativiFalliti`; al quinto errore `bloccoFino` = adesso + 15 minuti (RNF7);
  6. 403 se il profilo non è attivo, solo dopo una password corretta;
  7. accesso riuscito: azzeramento dei contatori e JWT HS256 di 8 ore con payload `{ sub, ruolo }`, firmato con `SUPER_SECRET`; risposta `{ token, utente: { id, nome, cognome, email, ruolo } }`.
- **`src/routes/auth.js`** – `GET /api/v1/auth/me`: protetto da `autenticazione`; restituisce i dati dell'utente del token, oppure 401 se l'utente non esiste più.
- **`src/middleware/auth.js`**:
  - `autenticazione`: verifica il JWT dell'header `Authorization: Bearer` (solo HS256); 401 se manca o non è valido; altrimenti `req.utente = { id, ruolo }`; 500 generico se manca `SUPER_SECRET`;
  - `richiediRuolo(...ruoli)`: 403 se il ruolo non è tra quelli ammessi; sarà usato dagli endpoint delle user story successive.

### Test e script
- **`tests/segnalazioni.test.js`**: test di accettazione di US-05 (Jest + Supertest) su `DB_URL_TEST`; la collezione `segnalazioni` è ripopolata con `datiDiProva` prima di ogni test.
- **`tests/auth.test.js`**: test di accettazione di US-01 su `DB_URL_TEST`; svuota e ripopola solo la collezione `utenti` con `preparaUtenti()`, così le due suite possono girare in parallelo.
- **`scripts/seed.js`**: popola il database di sviluppo (`DB_URL`) con le 4 segnalazioni di prova di AC-US05-01; esporta `datiDiProva`, riusati dai test.
- **`scripts/seed-utenti.js`**: `preparaUtenti()` restituisce i 3 utenti di prova con la password cifrata (usata dai test); `seedUtenti()`, eseguita lanciando lo script, li scrive nel database di sviluppo (`DB_URL`).
- **`scripts/load-test.js`**: test di carico con autocannon per AC-US05-04: 1.000 segnalazioni nei 4 stati visibili su `DB_URL_TEST`, 200 connessioni per 10 s, richiesta senza filtri. Criterio: p97,5 ≤ 2000 ms (autocannon non fornisce il p95), nessun errore e nessuna risposta non 2xx.

---

## 3. Frontend (`frontend/src/`)

### Struttura e navigazione
- **`App.vue`**: intestazione con il titolo, `LinguaSelector`, il collegamento "Accedi" oppure l'email dell'utente e il pulsante "Esci", e `<router-view>`.
- **`router/index.js`**: `creaRouter(history)` con le rotte:
  - `/` – `MappaView`, pubblica (visitatori e cittadini, RF4);
  - `/accesso` – `LoginView`, pubblica;
  - `/operatore`, `/ufficio-tecnico`, `/amministratore` – pagine segnaposto, ciascuna accessibile solo al proprio ruolo (`meta.ruolo`).
  
  Una guardia globale (`router.beforeEach`) agisce solo sulle rotte con `meta.ruolo`: se manca la sessione o il ruolo è diverso, reindirizza a `/accesso`.
- **`auth/sessione.js`**: sessione in `sessionStorage` con la chiave `trento-segnala-sessione` (`salvaSessione`, `leggiSessione`, `cancellaSessione`); stato reattivo `sessioneCorrente`, usato dall'intestazione; `percorsoIniziale(ruolo)` per il reindirizzamento dopo l'accesso. "Esci" cancella solo la chiave della sessione.

### Mappa (US-05)
- **`views/MappaView.vue`**: vista della rotta `/`; contiene FilterBar, MapView e DetailPanel e ne tiene lo stato (filtri attivi, segnalazione selezionata).
- **`components/MapView.vue`**: mappa Leaflet centrata su Trento, con tessere OpenStreetMap e relativa attribuzione; chiama l'API con i soli filtri attivi; un marcatore `L.divIcon` per segnalazione, colorato per classe, con le coordinate GeoJSON `[lng, lat]` convertite in `[lat, lng]`; legenda con colore ed etichetta per ogni classe (RNF8); messaggio localizzato se la lista è vuota (UC-03, eccezione 1).
- **`components/FilterBar.vue`**: quattro menu (categoria, stato, classe, circoscrizione) con l'opzione "Tutte" e i valori di `@shared/constants.js`; emette `cambia` con i soli filtri diversi da "Tutte".
- **`components/DetailPanel.vue`**: categoria, descrizione, foto, data formattata secondo la lingua, stato e classe tradotti; nessun dato dell'autore.
- **Colori delle classi**: definiti in un solo punto (`constants/colors.js`) e usati da marcatori e legenda.

### Accesso (US-01)
- **`views/LoginView.vue`**: modulo con email e password, etichette associate ai campi, pulsante "Accedi"; in caso di successo salva la sessione e porta alla schermata del ruolo; gli errori sono tradotti nel client in base al codice (400, 401, 403, 423; altri codici ed errore di rete → messaggio generico), senza mostrare il testo del server; il messaggio ha `role="alert"` e cambia lingua insieme all'interfaccia.
- **`views/OperatoreView.vue`**, **`UfficioTecnicoView.vue`**, **`AmministratoreView.vue`**: pagine segnaposto con il titolo dell'area, che le user story successive completeranno.

### Lingua
- **`components/LinguaSelector.vue`**: selettore it/en nell'intestazione, disponibile in tutte le schermate; cambiare lingua non modifica i filtri attivi.
- **`i18n/messages.js`**: tutti i testi dell'interfaccia in italiano e inglese (RNF10).

---

## 4. Test del frontend

`frontend/src/__tests__/`, con Vitest e @vue/test-utils in ambiente jsdom; `fetch` e Leaflet sono simulati, quindi i test non usano la rete:
- `MapView.spec.js`: marcatori, colori, legenda, filtri passati all'API, lista vuota, FilterBar e DetailPanel (US-05);
- `i18n.spec.js`: cambio lingua con FilterBar e LinguaSelector, filtri invariati;
- `sessione.spec.js`: salvataggio, lettura e cancellazione della sessione, percorso iniziale per ruolo;
- `router.spec.js`: rotte pubbliche, aree riservate e guardia, con `createMemoryHistory`;
- `LoginView.spec.js`: campi ed etichette, richiesta di accesso, reindirizzamento per ruolo, messaggi di errore tradotti per codice.

---

## 5. Configurazione

- Variabili d'ambiente (nomi in `.env.example`): `PORT`, `DB_URL` (sviluppo), `DB_URL_TEST` (test e test di carico), `SUPER_SECRET` (firma dei JWT, obbligatoria, senza valore di riserva).
- In sviluppo il proxy di Vite inoltra `/api` al backend sulla porta 3000.
- `shared/constants.js` è importato dal frontend con l'alias Vite `@shared`; `server.fs.allow` consente a Vite di servirlo in sviluppo, essendo fuori da `frontend/`.
- Dipendenze introdotte da US-01: `bcryptjs`, `jsonwebtoken` (backend), `vue-router` (frontend).
- Contratto delle API: `oas3.yaml` nella radice.

---

## 6. Decisioni

### US-05
- Endpoint pubblico, senza autenticazione; nessun endpoint di dettaglio: il pannello usa i dati già ricevuti dalla lista.
- Valori di filtro non ammessi, ripetuti o con stati non visibili: 400 `{ error }`.
- Errori interni: 500 con messaggio generico, senza dettagli tecnici.
- Marcatori disegnati con `L.divIcon` contenente solo il colore: i testi inseriti dai cittadini sono mostrati solo nel pannello di dettaglio, dove Vue ne fa l'escape.

### US-01
- Accesso solo con email e password (CH-TS-03); un ruolo per utente.
- Account del personale comunale creati con lo script di seed; la loro gestione da parte dell'amministratore è fuori ambito (RF12).
- Nessun logout lato server: il client cancella la sessione.
- La guardia del frontend controlla il ruolo salvato nella sessione; la validità del token è verificata dal server sulle API protette.
