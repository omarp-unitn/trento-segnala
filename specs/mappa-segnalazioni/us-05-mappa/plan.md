# Piano di Implementazione – US-05: Mappa delle segnalazioni (Issue #1)

Riferimenti: RF4, RNF2, RNF10, UC-03, BR-01, BR-02, AC-US05-01..05

---

## 1. Panoramica
Il presente piano definisce i task di sviluppo, le dipendenze e la strategia di test (TDD - Test Driven Development) per l'implementazione della User Story **US-05 (Mappa delle segnalazioni)**. L'obiettivo è consentire agli utenti (visitatori anonimi e cittadini) di consultare su mappa interattiva le segnalazioni validate del Comune di Trento, filtrarle per categoria, stato visibile, classe di priorità e circoscrizione, e visualizzarne il dettaglio privo di dati personali dell'autore.

---

## 2. Strategia di Test (TDD) e Tracciabilità con AC
Prima di scrivere l'implementazione effettiva, verranno predisposti i test automatizzati per validare ogni Criterio di Accettazione (AC):

| Criterio di Accettazione | Tipo di Test | Strumento | File di Test / Script |
|--------------------------|--------------|-----------|------------------------|
| **AC-US05-01** (Visualizzazione segnalazioni validate con colori/etichette) | Integrazione API & Componente Frontend | Jest / Supertest + Vue Test Utils | `tests/segnalazioni.test.js`, `frontend/src/__tests__/MapView.spec.js` |
| **AC-US05-02** (Filtri combinati in AND e validazione 400 per stati non visibili) | Test di Integrazione API | Jest / Supertest | `tests/segnalazioni.test.js` |
| **AC-US05-03** (Dettaglio segnalazione senza dati autore) | Test di Integrazione API & Frontend | Jest / Supertest | `tests/segnalazioni.test.js` |
| **AC-US05-04** (Test di carico: 1.000 segnalazioni, 200 connessioni, <2s nel 95% dei casi) | Test di Carico | Autocannon | `scripts/load-test.js` |
| **AC-US05-05** (Selettore lingua IT/EN e persistenza filtri) | Test Frontend i18n | Vue Test Utils / Vitest | `frontend/src/__tests__/i18n.spec.js` |

---

## 3. Task in ordine

### Task 1 – Dipendenze di test
- Modifica: package.json
- Installa jest e supertest (dev) se assenti; script "test" con supporto ES Modules
- Dipendenze: nessuna

### Task 2 – Costanti condivise
- Crea: shared/constants.js (ES Module, usato da backend, seed e frontend)
- CATEGORIE (BR-01), CIRCOSCRIZIONI (D1), STATI (RF8), STATI_VISIBILI (RF4), CLASSI (BR-02)
- Dipendenze: nessuna

### Task 3 – Modello e seed
- Crea: src/models/Segnalazione.js, scripts/seed.js
- Schema come da spec, indici su stato, categoria, circoscrizione, classePriorita
- Seed con i 4 dati di prova della Issue #1 (autore con ObjectId fisso)
- Dipendenze: Task 2

### Task 4 – Separazione app / server
- Crea: src/app.js (app Express esportata, senza listen)
- Modifica: index.js (connessione a MongoDB e listen)
- Dipendenze: nessuna

### Task 5 – Test backend (prima dell'endpoint)
- Crea: tests/segnalazioni.test.js
- Database di test separato (DB_URL_TEST in .env); prima di ogni test i 4 dati di prova vengono ricreati, dopo il database viene svuotato
- Test, ognuno con l'ID dell'AC nel nome:
  - AC-US05-01 solo gli stati visibili, anche senza filtri, ciascuno con la sua classe
  - AC-US05-02 categoria «Buca stradale» + circoscrizione «Centro storico-Piedicastello» → solo «Buca in via Belenzani»; stato=Inviata → 400
  - AC-US05-03 nessun campo autore nella risposta
- Attesi rossi
- Dipendenze: Task 1, Task 3, Task 4

### Task 6 – Endpoint
- Crea: src/routes/segnalazioni.js; modifica: src/app.js
- GET /api/v1/segnalazioni come da spec e oas3.yaml: validazione dei parametri (400), filtro su STATI_VISIBILI, filtri in AND, proiezione senza autore, errore { error } per 400 e 500
- Obiettivo: test del Task 5 verdi
- Dipendenze: Task 5

### Task 7 – Test di carico
- Crea: scripts/load-test.js; script "load-test" in package.json; autocannon (dev)
- Su DB_URL_TEST: inserisce 1.000 segnalazioni validate, 200 connessioni con filtri categoria + circoscrizione, verifica che il 95% delle risposte sia entro 2 s (AC-US05-04); svuota il database alla fine
- Dipendenze: Task 6

### Task 8 – Setup frontend
- Crea: frontend/ (Vite + Vue 3), vite.config.js con proxy /api verso il backend e accesso a ../shared
- Dipendenze: vue, vite, @vitejs/plugin-vue, leaflet, vue-i18n; dev: vitest, @vue/test-utils, jsdom
- Dipendenze tra task: Task 2

### Task 9 – Test frontend (prima dei componenti)
- Crea: frontend/src/__tests__/MapView.spec.js, frontend/src/__tests__/i18n.spec.js
  - AC-US05-01 ogni classe ha il suo colore (Critica #B71C1C, Alta #E65100, Media #F9A825, Bassa #616161) e la sua etichetta; legenda presente
  - AC-US05-05 cambio it → en: etichette tradotte, filtri invariati
  - UC-03 eccezione 1: lista vuota → messaggio localizzato
- Attesi rossi
- Dipendenze: Task 8

### Task 10 – Componenti e i18n
- Crea: frontend/src/components/MapView.vue, FilterBar.vue, DetailPanel.vue, frontend/src/i18n/ (it, en), selettore lingua
- Obiettivo: test del Task 9 verdi
- Dipendenze: Task 6, Task 9

### Task 11 – Artefatti della DoD
- Modifica: docs/data-model.md (categoria come attributo, circoscrizione), docs/architecture.md (frontend Vue, API Segnalazioni)
- Dipendenze: Task 6, Task 10

### Task 12 – Verifica finale
- npm test, npm run load-test, test e build in frontend/
- Per ogni AC-US05-01..05: AC → scenario in spec.md → test verde
- Dipendenze: Task 7, Task 10, Task 11

## 4. Dipendenze
Task 1, 2, 4 → Task 3 → Task 5 → Task 6 → Task 7
Task 2 → Task 8 → Task 9 → Task 10 (anche dopo Task 6)
Task 6, 10 → Task 11 → Task 12 (anche dopo Task 7)