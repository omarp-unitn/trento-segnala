# Modello Dati – Trento Segnala (US-05)

Il presente documento descrive il modello dati implementato nel backend (`src/models/Segnalazione.js`) e condiviso tramite le costanti (`shared/constants.js`) in relazione alla User Story **US-05 (Mappa delle segnalazioni)**.

---

## 1. Costanti Condivise (`shared/constants.js`)

Le costanti di dominio definiscono i valori ammessi (enumerativi) per le segnalazioni, utilizzati sia dal database, sia dalle API, sia dal frontend:

- **CATEGORIE** (BR-01):
  - `"Voragine o dissesto stradale grave"`
  - `"Albero o ramo pericolante"`
  - `"Semaforo guasto"`
  - `"Buca stradale"`
  - `"Barriera architettonica"`
  - `"Lampione spento"`
  - `"Rifiuti abbandonati"`
  - `"Verde non curato"`
  - `"Graffiti"`

- **CIRCOSCRIZIONI** (D1):
  - `"Gardolo"`, `"Meano"`, `"Bondone"`, `"Sardagna"`, `"Ravina-Romagnano"`, `"Argentario"`, `"Povo"`, `"Mattarello"`, `"Villazzano"`, `"Oltrefersina"`, `"San Giuseppe-Santa Chiara"`, `"Centro storico-Piedicastello"`

- **STATI** (RF8):
  - `"Inviata"`, `"Validata"`, `"Assegnata"`, `"In lavorazione"`, `"Risolta"`, `"Respinta"`, `"Duplicata"`

- **STATI_VISIBILI** (RF4):
  - `"Validata"`, `"Assegnata"`, `"In lavorazione"`, `"Risolta"` (unici stati visibili pubblicamente sulla mappa).

- **CLASSI** (BR-02):
  - `"Critica"`, `"Alta"`, `"Media"`, `"Bassa"`

---

## 2. Schema Mongoose: `Segnalazione` (`src/models/Segnalazione.js`)

Il modello rappresenta una segnalazione civica all'interno del database MongoDB.

```mermaid
classDiagram
    class Segnalazione {
        +ObjectId _id (esposto come id)
        +String categoria (Enum: CATEGORIE)
        +String descrizione
        +String[] foto
        +Object posizione (GeoJSON Point: coordinates [lng, lat])
        +String circoscrizione (Enum: CIRCOSCRIZIONI)
        +String stato (Enum: STATI, default: "Inviata")
        +String classePriorita (Enum: CLASSI)
        +Date dataInvio (default: Date.now)
        +ObjectId autore (Riferimento a Utente)
    }
```

### Dettaglio dei campi dello Schema:
1. **`categoria`**: `String`, obbligatorio, vincolato ai valori di `CATEGORIE` (BR-01).
2. **`descrizione`**: `String`, obbligatorio.
3. **`foto`**: Array di stringhe (`[{ type: String }]`) contenente gli URL o i path delle immagini allegate.
4. **`posizione`**: Oggetto GeoJSON di tipo `"Point"` con coordinate geografiche `[longitudine, latitudine]` (`coordinates: [Number]`, obbligatorio).
5. **`circoscrizione`**: `String`, obbligatorio, vincolato ai valori di `CIRCOSCRIZIONI` (D1).
6. **`stato`**: `String`, obbligatorio, vincolato ai valori di `STATI`, con valore di default `"Inviata"`.
7. **`classePriorita`**: `String`, vincolato ai valori di `CLASSI` (BR-02). Letta direttamente dal record (il calcolo automatico è previsto per successive user story, es. US-07).
8. **`dataInvio`**: `Date`, con default `Date.now`.
9. **`autore`**: `ObjectId` con riferimento al modello `"Utente"`, obbligatorio nello schema di persistenza ma escluso dalle proiezioni pubbliche della mappa per tutela della privacy (AC-US05-03). *Nota: Il modello Utente e la gestione dell'autenticazione saranno implementati nelle prossime user story.*

### Indici sul Database:
Per ottimizzare le query di ricerca e filtraggio combinato, lo schema definisce il seguente indice composto:
```javascript
segnalazioneSchema.index({ stato: 1, categoria: 1, circoscrizione: 1, classePriorita: 1 });
```

### Collezione e risposta dell'API
- Il modello usa esplicitamente la collezione `segnalazioni` (terzo argomento di `mongoose.model`).
- `autore` è salvato come ObjectId con `ref: "Utente"` ma non viene risolto con `populate`: US-05 non dipende dal modello Utente (collezione `utenti`, prevista da US-01).
- `GET /api/v1/segnalazioni` restituisce solo i campi dello schema `Segnalazione` di `specs/mappa-segnalazioni/us-05-mappa/oas3.yaml`: `_id` diventa `id`, `autore` e `__v` sono esclusi.

---

## 3. Modelli Futuri
- **`Utente`**: Previsto dalle prossime user story per la gestione dell'autenticazione e dell'anagrafica degli autori delle segnalazioni.
