# Trento Segnala

Applicazione web per segnalare i problemi del territorio del Comune di Trento.
I cittadini segnalano su mappa buche, lampioni spenti, rifiuti abbandonati o
barriere architettoniche, con foto e posizione. Gli operatori comunali validano
le segnalazioni, le ordinano per indice di priorità e le assegnano all'ufficio
competente, che le prende in carico e le risolve.

## Attori

- **Visitatore**: consulta la mappa pubblica delle segnalazioni
- **Cittadino registrato**: crea e conferma segnalazioni, ne segue lo stato
- **Operatore comunale**: valida, ordina per priorità e assegna le segnalazioni
- **Ufficio tecnico**: prende in carico e risolve le segnalazioni assegnate
- **Amministratore**: gestisce categorie, uffici e parametri dell'indice

## Stack

- **Backend**: Node.js, Express 5, MongoDB (Mongoose), JWT
- **Frontend**: Vue 3, Vite, Leaflet + OpenStreetMap
- **Test**: Jest, Supertest

## Documentazione

- Requisiti (D1): `docs/D1.pdf`
- Product Backlog: `docs/backlog.md` 

## Team

- Omar Pasalic   (@omarp-unitn)
- Mattia Scariot (@MattiaScariot)
