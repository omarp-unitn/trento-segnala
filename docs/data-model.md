# Modello Dati – Trento Segnala (US-05 e US-01)

Il presente documento descrive il modello dati implementato nel backend (`src/models/Segnalazione.js`, `src/models/Utente.js`) e condiviso tramite le costanti (`shared/constants.js`) in relazione alle User Story **US-05 (Mappa delle segnalazioni)** e **US-01 (Accesso con email e password)**.

---

## 1. Costanti Condivise (`shared/constants.js`)

Le costanti di dominio definiscono i valori ammessi (enumerativi) per le segnalazioni e gli utenti, utilizzati sia dal database, sia dalle API, sia dal frontend:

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

- **RUOLI** (US-01):
  - `"cittadino"`, `"operatore"`, `"ufficio_tecnico"`, `"amministratore"`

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
9. **`autore`**: `ObjectId` con riferimento al modello `"Utente"`, obbligatorio nello schema di persistenza. Nelle query pubbliche di US-05 è escluso dalla proiezione per tutela della privacy; in US-01 fa riferimento al modello `Utente` senza utilizzo di `populate`.

### Indici sul Database:
Per ottimizzare le query di ricerca e filtraggio combinato, lo schema definisce il seguente indice composto:
```javascript
segnalazioneSchema.index({ stato: 1, categoria: 1, circoscrizione: 1, classePriorita: 1 });
```

### Collezione e risposta dell'API
- Il modello usa esplicitamente la collezione `segnalazioni` (terzo argomento di `mongoose.model`).
- `autore` è salvato come ObjectId con `ref: "Utente"` ma non viene risolto con `populate`.
- `GET /api/v1/segnalazioni` restituisce solo i campi dello schema `Segnalazione` di `oas3.yaml`: `_id` diventa `id`, `autore` e `__v` sono esclusi.

---

## 3. Schema Mongoose: `Utente` (`src/models/Utente.js`)

Il modello rappresenta l'utente del sistema (cittadino o personale comunale/amministratore) per la gestione dell'autenticazione e dei ruoli.

```mermaid
classDiagram
    class Utente {
        +ObjectId _id (esposto come id)
        +String nome
        +String cognome
        +String email (univoca, lowercase)
        +String passwordHash (select: false)
        +String ruolo (Enum: RUOLI, default: "cittadino")
        +Boolean attivo (default: false)
        +Number tentativiFalliti (default: 0)
        +Date bloccoFino (default: null)
        +Date consensoPrivacy
    }
```

### Dettaglio dei campi dello Schema:
1. **`nome`**: `String`, obbligatorio, con `trim: true`.
2. **`cognome`**: `String`, obbligatorio, con `trim: true`.
3. **`email`**: `String`, obbligatorio, univoco (`unique: true`), convertito in minuscolo (`lowercase: true`) e con `trim: true`.
4. **`passwordHash`**: `String`, obbligatorio, memorizzato come hash tramite `bcryptjs` con opzione `select: false` per evitare che venga mai restituito per errore dalle interrogazioni standard delle API.
5. **`ruolo`**: `String`, obbligatorio, vincolato ai valori di `RUOLI` (`"cittadino"`, `"operatore"`, `"ufficio_tecnico"`, `"amministratore"`), con default `"cittadino"`.
6. **`attivo`**: `Boolean`, con default `false` (diventa `true` con la conferma via email in US-02; i profili non attivati non possono effettuare il login).
7. **`tentativiFalliti`**: `Number`, con default `0`, traccia i tentativi di accesso falliti consecutivi.
8. **`bloccoFino`**: `Date`, con default `null`, indica la scadenza del blocco temporaneo di 15 minuti attivato dopo 5 tentativi falliti consecutivi (RNF7).
9. **`consensoPrivacy`**: `Date`, memorizzato per tracciare l'accettazione della privacy (utilizzato in US-02).

### Collezione e Dati di Prova:
- Il modello utilizza la collezione `utenti` (`mongoose.model("Utente", utenteSchema, "utenti")`).
- I dati di prova per i test e lo sviluppo sono definiti in `scripts/seed-utenti.js` (`preparaUtenti()`), includendo un cittadino attivo (`anna@example.com`), un operatore attivo (`operatore@comune.trento.it`) e un utente non attivo (`inattivo@example.com`), tutti protetti da password di prova (`Password-2026`).

---

## 4. Modelli Futuri
- Ulteriori modelli di dominio previsti dalle prossime user story (es. notifiche, log operativi).
