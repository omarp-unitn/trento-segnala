# Specifica tecnica – US-05: Mappa delle segnalazioni (Issue #1)

Epic: Mappa delle segnalazioni (specs/mappa-segnalazioni/intent.md)
Riferimenti: RF4, RNF2, RNF10, UC-03, Issue #1
Stato: approvato
Scope tecnico: backend (Node.js, Express 5, Mongoose) e frontend (Vue 3, Vite, Leaflet + OpenStreetMap)

## 1. Obiettivo
Consentire a chiunque, senza accesso, di consultare su mappa le segnalazioni
validate, filtrarle per categoria, stato, classe di priorità e circoscrizione
e vederne il dettaglio senza dati personali dell'autore.

## 2. Modello dati – Segnalazione

```javascript
const CATEGORIE = ["Voragine o dissesto stradale grave", "Albero o ramo pericolante",
  "Semaforo guasto", "Buca stradale", "Barriera architettonica", "Lampione spento",
  "Rifiuti abbandonati", "Verde non curato", "Graffiti"];          // BR-01
const CIRCOSCRIZIONI = ["Gardolo", "Meano", "Bondone", "Sardagna", "Ravina-Romagnano",
  "Argentario", "Povo", "Mattarello", "Villazzano", "Oltrefersina",
  "San Giuseppe-Santa Chiara", "Centro storico-Piedicastello"];     // D1, Circoscrizioni
const STATI = ["Inviata", "Validata", "Assegnata", "In lavorazione", "Risolta", "Respinta", "Duplicata"]; // RF8
const STATI_VISIBILI = ["Validata", "Assegnata", "In lavorazione", "Risolta"];                          // RF4
const CLASSI = ["Critica", "Alta", "Media", "Bassa"];                                                  // BR-02

const segnalazioneSchema = new mongoose.Schema({
  categoria:      { type: String, required: true, enum: CATEGORIE },
  descrizione:    { type: String, required: true },
  foto:           [{ type: String }],
  posizione:      { type: { type: String, enum: ["Point"], default: "Point" },
                    coordinates: { type: [Number], required: true } },   // [lng, lat]
  circoscrizione: { type: String, required: true, enum: CIRCOSCRIZIONI },
  stato:          { type: String, required: true, enum: STATI, default: "Inviata" },
  classePriorita: { type: String, enum: CLASSI },                       // letta, non calcolata (US-07)
  dataInvio:      { type: Date, default: Date.now },
  autore:         { type: mongoose.Schema.Types.ObjectId, ref: "Utente", required: true }
});
segnalazioneSchema.index({ stato: 1, categoria: 1, circoscrizione: 1, classePriorita: 1 });
```

Le costanti stanno in un modulo condiviso, usato anche dal seed e dal frontend.

## 3. Endpoint

GET /api/v1/segnalazioni
- Autenticazione: nessuna
- Query (tutte opzionali, combinate in AND, un valore per filtro):
  categoria (CATEGORIE), stato (STATI_VISIBILI), classePriorita (CLASSI), circoscrizione (CIRCOSCRIZIONI)
- Restituisce sempre e solo segnalazioni in STATI_VISIBILI, anche senza filtro di stato; nessun limite al numero di risultati
- Proiezione: id, categoria, descrizione, foto, posizione, circoscrizione, stato, classePriorita, dataInvio; il campo autore non è mai restituito
- Risposte:
  - 200: array (anche vuoto)
  - 400: un parametro ha un valore fuori dagli elenchi ammessi (compreso uno stato non visibile, es. stato=Inviata)
  - 500: errore interno

## 4. Frontend
- Progetto Vite + Vue 3 nella cartella frontend/; in sviluppo le chiamate /api passano dal proxy di Vite al backend
- MapView.vue: mappa Leaflet centrata sul Comune di Trento; un marcatore per segnalazione, colorato per classe
- FilterBar.vue: quattro menu a tendina (con "Tutte"), applicati in AND; un filtro su "Tutte" non viene inviato
- DetailPanel.vue: al clic su un marcatore mostra categoria, descrizione, foto, data, stato e classe; nessun dato dell'autore
- Messaggio localizzato se la lista è vuota (UC-03, eccezione 1)
- Selettore lingua it/en con vue-i18n; i filtri attivi restano invariati al cambio lingua
- Colori delle classi, sempre accompagnati da legenda ed etichetta testuale (RNF8):
  Critica #B71C1C (rosso) · Alta #E65100 (arancione) · Media #F9A825 (giallo) · Bassa #616161 (grigio)

Nuove dipendenze:
- backend (sviluppo): autocannon (test di carico, AC-US05-04)
- frontend: vue, leaflet, vue-i18n
- frontend (sviluppo): vite, @vitejs/plugin-vue, vitest, @vue/test-utils, jsdom (build e test dei componenti)

## 5. Scenari Given-When-Then

Dati di prova (Issue #1): «Buca in via Belenzani» (Buca stradale, Centro storico-Piedicastello,
Validata, Alta) · «Lampione spento in via Sommarive» (Lampione spento, Povo, Inviata) ·
«Rifiuti abbandonati al parco» (Rifiuti abbandonati, Oltrefersina, Risolta, Bassa) ·
«Graffito in via Manci» (Graffiti, Centro storico-Piedicastello, Respinta)

- AC-US05-01
  Given i dati di prova
  When richiedo GET /api/v1/segnalazioni e apro la mappa
  Then ricevo e vedo solo «Buca in via Belenzani» (classe Alta) e «Rifiuti abbandonati al parco» (classe Bassa), ciascuna con il colore e l'etichetta della sua classe
- AC-US05-02
  Given i dati di prova
  When filtro per categoria «Buca stradale» e circoscrizione «Centro storico-Piedicastello»
  Then ricevo solo «Buca in via Belenzani»
  (e: When filtro per stato «Inviata», Then ricevo 400)
- AC-US05-03
  Given «Buca in via Belenzani» creata da un cittadino
  When ne apro il dettaglio
  Then vedo categoria, descrizione, foto, data, stato e classe, e la risposta API non contiene il campo autore né altri dati dell'autore
- AC-US05-04
  Given 1.000 segnalazioni validate nel database e 200 connessioni simultanee
  When eseguo GET /api/v1/segnalazioni con filtri per categoria e circoscrizione
  Then il 95% delle risposte arriva entro 2 secondi
- AC-US05-05
  Given la mappa in italiano con filtri attivi
  When seleziono l'inglese
  Then etichette, filtri e messaggi sono in inglese e i filtri restano gli stessi

## 6. Aree di concern e decisioni del team
1. Path dell'endpoint → GET /api/v1/segnalazioni.
2. Dettaglio → nessun endpoint dedicato: la lista contiene già tutti i campi visibili.
3. Filtri "Tutte" → il parametro viene omesso.
4. Valori non ammessi nei filtri (compresi gli stati non visibili) → 400.
5. Categorie → le 9 di BR-01 come elenco fisso; la gestione da amministratore (RF12, US-11) potrà trasformarle in una collezione.
6. Colori → 4 colori distinti con legenda ed etichetta testuale (RNF8), come in sezione 4.
7. Misura di AC-US05-04 → test di carico con autocannon (200 connessioni, 1.000 segnalazioni di prova); il risultato viene riportato nella PR.
8. Autore → riferimento a Utente (US-01); il seed usa identificativi fissi e l'endpoint non esegue populate, quindi US-05 non dipende dal modello Utente.