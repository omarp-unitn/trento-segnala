# Intent – Epic: Mappa delle segnalazioni
Autore: Omar Pasalic · Stato: approvato

## Problema
Cittadini e visitatori non hanno un modo semplice per sapere quali problemi
del territorio sono già stati segnalati al Comune di Trento, a che punto è la
loro gestione e quale priorità hanno.

## Risultato atteso
Chiunque, anche senza accesso, consulta su mappa le segnalazioni validate,
distinte per classe di priorità, filtrandole per categoria, stato, classe e
circoscrizione, e ne vede il dettaglio senza dati personali dell'autore.

## Attori
- Visitatore (utente anonimo)
- Cittadino registrato

## Riferimenti
- RF4, UC-03, US-05 (Issue #1)
- RNF2 (caricamento entro 2 secondi con i filtri), RNF10 (interfaccia in italiano e inglese)

## Vincoli
- Nessun login richiesto
- Solo segnalazioni validate; la classe di priorità è letta, non calcolata (il calcolo è BR-01 e BR-02, US-07)
- Dettaglio: categoria, descrizione, foto (se presenti), data di invio, stato, classe; nessun dato personale dell'autore (nome, email, identificativo)
- Messaggio informativo se nessuna segnalazione corrisponde ai filtri (UC-03, eccezione 1)
- Fuori scope: creazione (RF3, US-03), conferma dalla mappa (UC-05, US-04), indice di comunità (RF15, BR-04, US-13), coda degli operatori (RF7, UC-07, UC-08)
- Dati di prova per test e demo: quelli della Issue #1 (Buca in via Belenzani, Lampione spento in via Sommarive, Rifiuti abbandonati al parco, Graffito in via Manci)

## Decisioni del team scaturite dal prompt
- Stati visibili: Validata, Assegnata, In lavorazione, Risolta (stati successivi
  alla validazione nel diagramma di stato; US-05 include "cosa è stato risolto").
  Esclusi Inviata, Respinta, Duplicata.
- Nessun limite al numero di segnalazioni mostrate senza filtri (il D1 non lo prevede).
- La circoscrizione è un campo della segnalazione, con uno dei 12 valori ufficiali
  del Comune di Trento; la sua assegnazione alla creazione è materia di US-03.
- I filtri si combinano in AND, un valore per filtro (scenario di AC-US05-02).
- Le categorie sono quelle di BR-01; i dati di prova usano Buca stradale,
  Lampione spento, Rifiuti abbandonati, Graffiti.