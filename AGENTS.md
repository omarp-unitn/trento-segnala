# AGENTS.md – Guida per le sessioni OpenCode (Trento Segnala)

Questo file definisce le convenzioni, i vincoli e le linee guida per gli agenti OpenCode nelle sessioni di sviluppo del progetto **Trento Segnala**.

---

## 1. Stack Tecnologico

- **Backend**: Node.js (ES Modules), Express 5, MongoDB Atlas con Mongoose; JWT previsto per l'autenticazione (US-01).
- **Frontend** (`frontend/`): Vue 3, Vite, Leaflet + OpenStreetMap, vue-i18n (it/en).
- **Test**: Jest + Supertest (backend), Vitest + @vue/test-utils + jsdom (frontend), autocannon (test di carico).

---

## 2. Vincoli Espliciti

1. **Non inventare requisiti o regole di dominio**: specifiche funzionali, non funzionali, casi d'uso e regole di calcolo (es. Indice di Priorità IP, Indice di Comunità IC, Livelli di Affidabilità) devono fare riferimento al D1 (`docs/D1.pdf`) e a `docs/requirements.md`.
2. **Nessun dettaglio architetturale non specificato**: non inventare strutture di database, endpoint o componenti non derivati dalle User Story, dalla spec e dal plan. Prima di modificare codice esistente, leggilo.
3. **Tracciabilità con GitHub Issue**: ogni User Story e ogni modifica significativa è collegata alla relativa Issue (`gh issue list`) e tracciata nei documenti di specifica e nelle Pull Request.
4. **Variabili d'ambiente**:
   - non aprire né leggere il file `.env`, che contiene credenziali; per i nomi delle variabili consulta `.env.example`;
   - il codice (server, test, script) carica `.env` a runtime con `dotenv.config()` senza argomenti; non caricare mai `.env.example` dal codice;
   - test e script che scrivono o cancellano dati usano solo `DB_URL_TEST`, senza fallback su `DB_URL` o localhost;
   - nessun valore di riserva nel codice per segreti e credenziali (es. `process.env.SUPER_SECRET || "..."`): se la variabile manca, l'operazione risponde 500 con messaggio generico e non usa un valore scritto nel codice.
5. **Dipendenze**: non aggiungere dipendenze non elencate nella spec o nel plan e non cambiare le versioni di quelle esistenti; se ne serve una nuova, fermati e chiedi.

---

## 3. Convenzioni del Codice

### Modelli Mongoose
- Indica sempre il nome della collezione come terzo argomento: `mongoose.model("Utente", schema, "utenti")`.
- Le costanti di dominio (categorie, circoscrizioni, stati, classi) stanno in `shared/constants.js` e si importano da lì, sia nel backend sia nel frontend (alias `@shared`).

### API
- Gli endpoint sono sotto `/api/v1/`; `src/app.js` esporta l'app senza connessione né `listen`, che stanno in `index.js`.
- Le risposte di errore sono `{ "error": "<messaggio>" }`, come lo schema `Error` di `oas3.yaml`.
- Gli errori 500 usano un messaggio generico: non restituire mai `err.message` o lo stack trace.
- La risposta contiene solo i campi dichiarati nello schema di `oas3.yaml`.

### Frontend
- I testi inseriti dagli utenti non vanno mai inseriti nell'HTML di Leaflet (`bindPopup`, `bindTooltip`, `divIcon`): si mostrano nei componenti Vue.
- Le traduzioni stanno in `frontend/src/i18n/messages.js`; nessun testo visibile scritto direttamente nei componenti.

---

## 4. Esecuzione di un Task del Plan

Quando ti viene chiesto di eseguire un task di un `plan.md`:
- esegui solo quel task; non anticipare i task successivi;
- modifica solo i file elencati nel task; se ne serve un altro, fermati e chiedi;
- non modificare i test esistenti: il codice si adatta ai test, non il contrario;
- non aggiungere dipendenze né cambiare versioni rispetto alla spec;
- non eseguire comandi che dipendono dalla rete o dal carico (test di carico, seed) se il task non lo chiede esplicitamente;
- alla fine esegui i comandi di verifica indicati nel task e riporta l'output; elenca i file creati o modificati e ogni decisione presa che non era scritta nella spec o nel plan;
- prima di dichiarare concluso un task, verifica che ogni file elencato sia stato creato o modificato come indica il contratto.

---

## 5. Scrittura di un plan.md (plan mode)

Ogni task del plan deve indicare:
- i file da creare o modificare, con il percorso completo;
- il contratto: nomi di funzioni, endpoint, props, eventi, attributi `data-test`, chiavi di traduzione, formati dei dati;
- i criteri di accettazione (AC-USxx-yy) che il task copre;
- il comando di verifica e il risultato atteso (es. "`npm test`: 3 test rossi con 404").

Inoltre:
- **frontend**: i test dei componenti si scrivono prima dei componenti e fissano il contratto; Leaflet e `fetch` vanno simulati; colori ed etichette vengono da un solo punto;
- **test di carico**: indicare lo strumento, le metriche effettivamente disponibili e la soglia.

---

## 6. Aggiornamento della Documentazione (`docs/`)

- I documenti di `docs/` descrivono l'intero sistema: aggiornali in modo **incrementale**. Aggiungi o modifica solo le parti che riguardano la user story corrente; non riscrivere, riassumere o togliere il contenuto delle user story precedenti.
- Prima di scrivere, leggi il documento esistente e il codice che descrivi; ogni affermazione deve corrispondere al codice (nomi, percorsi, ordine dei controlli, codici di risposta, ruoli ammessi).
- Mantieni la struttura e la numerazione delle sezioni esistenti; le parti nuove vanno nelle sezioni indicate dal plan.
- I diagrammi Mermaid si aggiornano aggiungendo nodi e collegamenti; i componenti già presenti restano. Le etichette con caratteri speciali vanno tra virgolette.
- Non descrivere come esistenti funzionalità previste da user story future.
- Alla fine mostra `git diff --stat docs/` e indica ogni riga rimossa e il motivo.

---

## 7. Comandi

- `npm test` (radice): test di accettazione del backend su `DB_URL_TEST`.
- `npm run test:load` (radice): test di carico; non eseguirlo, lo lancia il team.
- `node scripts/seed.js`: dati di prova nel database di sviluppo; non eseguirlo, lo lancia il team.
- `cd frontend && npm test`: test dei componenti; `npm run build`: build del frontend.

---

## 8. Dove Trovare Requisiti e Artefatti

- **Requisiti strutturati, attori, RF, RNF, UC, BR e Product Backlog**: `docs/requirements.md`.
- **Intent, spec, contratto API e plan di ogni User Story**: `specs/<epic>/intent.md`, `specs/<epic>/<us-id>-<nome>/spec.md`, `oas3.yaml`, `plan.md`.
- **Modello dati e architettura**: `docs/data-model.md`, `docs/architecture.md`.
- **Panoramica del progetto e team**: `README.md`.
- **Issue e backlog di sviluppo**: GitHub Issues (`gh issue list`).

---

## 9. Convenzioni per la Citazione degli Identificatori

Nei messaggi, nei task, nei piani e nei commenti di codice, utilizzare sempre i prefissi standard definiti in D1:

- **RFxx**: Requisiti Funzionali (es. `RF1`, `RF3`, `RF6`).
- **RNFxx**: Requisiti Non Funzionali (es. `RNF2`, `RNF7`, `RNF9`).
- **UC-xx**: Casi d'Uso (es. `UC-01`, `UC-03`, `UC-04`).
- **US-xx**: User Story (es. `US-01`, `US-05`).
- **AC-USxx-yy**: Criteri di Accettazione (es. `AC-US01-01`, `AC-US05-01`).
- **BR-xx**: Regole di Dominio (es. `BR-01` per il calcolo IP, `BR-02` per le classi di priorità, `BR-04` per l'IC, `BR-05` per l'affidabilità).
- **MU-Fig.x**: Mockup di Front-end (es. `MU-Fig.2` per la mappa pubblica).