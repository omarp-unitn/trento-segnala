# AGENTS.md – Guida per le sessioni OpenCode (Trento Segnala)

Questo file definisce le convenzioni, i vincoli e le linee guida per gli agenti OpenCode nelle future sessioni di sviluppo del progetto **Trento Segnala**.

---

## 1. Stack Tecnologico

- **Backend**: Node.js, Express 5, MongoDB (Mongoose), JWT.
- **Frontend**: Vue 3, Vite, Leaflet + OpenStreetMap.
- **Test**: Jest, Supertest.

---

## 2. Vincoli Espliciti

1. **Non inventare requisiti o regole di dominio**: Tutte le specifiche funzionali, non funzionali, i casi d'uso e le regole di calcolo (es. Indice di Priorità IP, Indice di Comunità IC, Livelli di Affidabilità) devono fare rigorosamente riferimento al documento D1 (`docs/D1.pdf`) e al documento dei requisiti (`docs/requirements.md`).
2. **Nessun dettaglio architetturale non specificato**: Il codice applicativo non esiste ancora (tranne lo scheletro iniziale ove previsto); non inventare strutture di database, endpoint o componenti frontend non derivati direttamente dalle User Story e dai requisiti.
3. **Tracciabilità con GitHub Issue**: Ogni User Story (US) e modifica significativa deve essere collegata alla relativa Issue GitHub (`gh issue list`) e tracciata nei documenti di specifica e nelle Pull Request.

---

## 3. Dove Trovare Requisiti e Artefatti

- **Specifiche di Progetto (D1)**: `docs/D1.pdf` (documento ufficiale di Requirements Engineering).
- **Requisiti strutturati, Attori, RF, RNF, UC e Product Backlog**: `docs/requirements.md`.
- **Panoramica del progetto e Team**: `README.md`.
- **Issue e Backlog di sviluppo**: GitHub Issues (`gh issue list`).

---

## 4. Convenzioni per la Citazione degli Identificatori

Nei messaggi, nei task, nei piani e nei commenti di codice, utilizzare sempre i prefissi standard definiti in D1:

- **RFxx**: Requisiti Funzionali (es. `RF1`, `RF3`, `RF6`).
- **RNFxx**: Requisiti Non Funzionali (es. `RNF2`, `RNF7`, `RNF9`).
- **UC-xx**: Casi d'Uso (es. `UC-01`, `UC-03`, `UC-04`).
- **US-xx**: User Story (es. `US-01`, `US-05`).
- **AC-USxx-yy**: Criteri di Accettazione (es. `AC-US01-01`, `AC-US05-01`).
- **BR-xx**: Regole di Dominio (es. `BR-01` per il calcolo IP, `BR-02` per le classi di priorità, `BR-04` per l'IC, `BR-05` per l'affidabilità).
- **MU-Fig.x**: Mockup di Front-end (es. `MU-Fig.2` per la mappa pubblica).
