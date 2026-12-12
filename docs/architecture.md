# Architettura del Sistema – Trento Segnala (US-05)

Il presente documento descrive l'architettura software implementata per la User Story **US-05 (Mappa delle segnalazioni)**, basandosi esclusivamente sui componenti presenti nel codice sorgente (`src/`, `shared/`, `scripts/`, `tests/`, `frontend/src/`).

---

## 1. Panoramica Architetturale

L'applicazione adotta un'architettura client-server disaccoppiata:
- **Backend**: API REST basata su Node.js, Express 5 e MongoDB (Mongoose).
- **Frontend**: Single Page Application (SPA) basata su Vue 3, Vite, Leaflet (mappe) e `vue-i18n` (internazionalizzazione IT/EN).

```mermaid
graph LR
    subgraph FE ["Frontend (Vue 3 + Vite + Leaflet)"]
        A[App.vue] --> B[FilterBar.vue]
        A --> C[MapView.vue]
        A --> D[DetailPanel.vue]
    end
    P["Proxy di Vite /api (solo sviluppo)"]
    subgraph BE ["Backend (Node.js + Express 5)"]
        E[src/app.js] --> F[src/routes/segnalazioni.js]
        F --> G[src/models/Segnalazione.js]
        I[index.js] --> E
    end
    S[shared/constants.js]
    H[("MongoDB Atlas")]
    C -- "GET /api/v1/segnalazioni" --> P --> E
    G --> H
    S -.-> F
    S -.-> B
```

---

## 2. Architettura Backend (`src/`, `shared/`, `tests/`, `scripts/`)

Il backend è strutturato per separare la configurazione dell'applicazione Express dalla logica di avvio del server:

- **`src/app.js`**: Inizializza l'applicazione Express, configura il middleware JSON e monta il router delle segnalazioni su `/api/v1/segnalazioni`. Include inoltre un health check endpoint (`GET /`).
- **`index.js`**: Gestisce la connessione a MongoDB tramite Mongoose e avvia il server HTTP sulla porta configurata (`PORT`).
- **`shared/constants.js`**: Modulo condiviso contenente le costanti di dominio (`CATEGORIE`, `CIRCOSCRIZIONI`, `STATI`, `STATI_VISIBILI`, `CLASSI`).
- **`src/models/Segnalazione.js`**: schema Mongoose della segnalazione, collezione `segnalazioni`, indice composto su stato, categoria, circoscrizione e classe di priorità.
- **`src/routes/segnalazioni.js`**: Implementa l'endpoint pubblico di consultazione:
  - **`GET /api/v1/segnalazioni`**:
    - Accetta parametri di query opzionali e combinati in **AND**: `categoria`, `stato`, `classePriorita`, `circoscrizione`.
    - **Validazione rigorosa (400)**: Se un parametro non è compreso nei valori ammessi (inclusi gli stati non visibili come `"Inviata"`), l'API restituisce uno status `400` con `{ error: "..." }`.
    - **Filtro Stati Visibili**: Restituisce di default (o se filtrato) esclusivamente le segnalazioni appartenenti a `STATI_VISIBILI` (`"Validata"`, `"Assegnata"`, `"In lavorazione"`, `"Risolta"`).
    - **Proiezione Privacy (AC-US05-03)**: Il campo `autore` e i metadati interni (`__v`) vengono esclusi dalla risposta (`.select("-autore -__v")`), e l'identificativo MongoDB `_id` viene convertito nella proprietà stringa `id`.

### Test e Script di Carico:
- **`tests/segnalazioni.test.js`**: Test di integrazione backend (Jest + Supertest) che coprono la validazione dei parametri, i filtri combinati, gli errori 400 e l'assenza del campo autore. I test vanno a inficiare sui dati in **DB_URL_TEST** e viene ripopolato con **datiDiProva** prima di ogni test.
- **`scripts/seed.js`**: popola il database di sviluppo (`DB_URL`) con i 4 dati di prova di AC-US05-01; esporta `datiDiProva`, riusati dai test.
- **`scripts/load-test.js`**: test di carico con autocannon per AC-US05-04: 1.000 segnalazioni nei 4 stati visibili su DB_URL_TEST, 200 connessioni per 10 s, richiesta senza filtri. Criterio: p97,5 ≤ 2000 ms (autocannon non fornisce il p95), nessun errore e nessuna risposta non 2xx.

---

## 3. Architettura Frontend (`frontend/src/`)

Il frontend è un'applicazione Vue 3 gestita con Vite. Durante lo sviluppo, il server di sviluppo effettua il proxy delle richieste `/api` verso il backend.

### Componenti Principali:
1. **`App.vue`**: Componente radice che coordina lo stato globale della vista:
   - Gestisce i filtri attivi (`filtri`) e la segnalazione attualmente selezionata (`selezionata`).
2. **`FilterBar.vue`**: Barra dei filtri e selettore della lingua:
   - Fornisce menu a tendina per **Categoria**, **Stato** (limitato a `STATI_VISIBILI`), **Classe di Priorità** e **Circoscrizione** (con opzione iniziale `"Tutte"`). I filtri non valorizzati vengono omessi (AND logico).
   - Contiene il selettore della lingua (`it` / `en`).
3. **`MapView.vue`**: Mappa interattiva basata su Leaflet e OpenStreetMap:
   - Centrata sul Comune di Trento.
   - Mostra un marcatore personalizzato per ciascuna segnalazione, colorato in base alla classe di priorità (`COLORI`: Critica `#B71C1C`, Alta `#E65100`, Media `#F9A825`, Bassa `#616161`) corredato da legenda ed etichetta testuale (RNF8).
   - Visualizza un messaggio localizzato qualora la lista delle segnalazioni sia vuota (UC-03, eccezione 1).
4. **`DetailPanel.vue`**: Pannello di dettaglio:
   - Mostra categoria, descrizione, foto, data di invio formattata, stato e classe di priorità della segnalazione selezionata, garantendo la totale assenza di dati personali dell'autore (AC-US05-03).
5. **Internazionalizzazione (`frontend/src/i18n/messages.js`)**:
   - Gestione delle traduzioni IT / EN tramite `vue-i18n`. Al cambio lingua, i filtri attivi rimangono invariati (AC-US05-05).

---

## 4. Test del frontend
- **`frontend/src/__tests__/`**: test dei componenti con Vitest e @vue/test-utils in ambiente jsdom; `fetch` e Leaflet sono simulati, quindi i test non usano la rete.

---

## 5. Configurazione
- Variabili d'ambiente (nomi in `.env.example`): `PORT`, `DB_URL` (sviluppo), `DB_URL_TEST` (test e test di carico).
- `shared/constants.js` è importato dal frontend tramite l'alias Vite `@shared`; `server.fs.allow` consente a Vite di servirlo in sviluppo, essendo fuori da `frontend/`.
- In sviluppo il proxy di Vite inoltra `/api` al backend sulla porta 3000.

---

## 6. Decisioni di US-05
- Endpoint pubblico, senza autenticazione; nessun endpoint di dettaglio: il pannello usa i dati già ricevuti dalla lista.
- Valori di filtro non ammessi, ripetuti o con stati non visibili: 400 `{ error }`.
- Errori interni: 500 con messaggio generico, senza dettagli tecnici.
- Marcatori disegnati con `L.divIcon` contenente solo il colore: i testi inseriti dai cittadini sono mostrati solo nel pannello di dettaglio, dove Vue ne fa l'escape.

---

## 7. Funzionalità Future
Le funzionalità non ancora implementate in questa fase — quali l'autenticazione degli utenti, l'invio e la creazione di nuove segnalazioni da parte dei cittadini, i flussi operativi e la gestione amministrativa — sono previste e pianificate per le prossime user story.
