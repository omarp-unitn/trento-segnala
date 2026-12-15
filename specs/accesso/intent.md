# Intent – Epic: Accesso
Autore: Omar Pasalic · Stato: approvato

## Problema
I visitatori non possono registrarsi né autenticarsi per inviare e seguire segnalazioni, e il personale comunale (operatori, uffici tecnici, amministratori) non può accedere alle funzioni riservate al proprio ruolo.

## Risultato atteso
Un visitatore può registrarsi come cittadino (nome, cognome, email univoca, password, accettazione dell'informativa privacy) e attivare il profilo tramite il collegamento ricevuto via email. Tutti gli utenti accedono con email e password, con credenziali protette, blocco temporaneo dopo tentativi falliti e reindirizzamento alla schermata principale del proprio ruolo.

## Attori
- Visitatore (non autenticato)
- Cittadino registrato
- Operatore comunale
- Ufficio tecnico competente
- Amministratore

## Riferimenti
RF1, RF2, RNF6, RNF7, UC-01, UC-02, US-01 (Issue #2), US-02 (Issue ancora da aprire), CH-TS-03

## Vincoli
- Accesso solo con email e password, nessun servizio esterno (CH-TS-03).
- Password di almeno 10 caratteri, salvata con hash non reversibile (RNF7).
- Blocco dell'account per 15 minuti dopo 5 tentativi falliti (RNF7).
- Registrazione (RF2, US-02): nome, cognome, email univoca, password e accettazione dell'informativa privacy obbligatori; email già registrata rifiutata con proposta di accesso; profilo attivo solo dopo la conferma via email.
- Dopo l'accesso ogni ruolo vede la propria schermata principale (AC-US01-02).
- Dati di prova di US-01: cittadino «anna@example.com», operatore «operatore@comune.trento.it», password «Password-2026».
- Fuori ambito: creazione e conferma di segnalazioni (US-03, US-04), coda e lavorazione (US-07, US-10), gestione degli account da parte dell'amministratore (RF12, US-11), modifica del profilo e preferenze di notifica (RF2, seconda parte), recupero della password.

## Decisioni del team scaturite dal prompt

- **Ruoli**: cittadino, operatore, ufficio tecnico, amministratore. Un utente ha un solo ruolo.
- **Account del personale comunale**: creati con uno script di seed; la gestione da parte dell'amministratore è fuori ambito (RF12).
- **Sessione**: JWT firmato con la variabile d'ambiente SUPER_SECRET, durata 8 ore, inviato nell'header `Authorization: Bearer`; nessun logout lato server (il client scarta il token).
- **Blocco**: si conta per account (email registrata). Un'email inesistente non genera blocchi ma riceve lo stesso messaggio di errore. Il contatore si azzera dopo un accesso riuscito o alla scadenza del blocco.
- **Messaggi di errore**: un unico messaggio generico per email inesistente e password sbagliata; durante il blocco un messaggio che indica il blocco temporaneo.
- **Profilo non attivato**: l'accesso è rifiutato con un messaggio che invita ad aprire il collegamento ricevuto via email.
- **Collegamento di attivazione**: monouso, valido 24 ore.
- **Schermate principali**: cittadino → mappa (US-05); operatore, ufficio tecnico e amministratore → una pagina dell'area del proprio ruolo, con il solo titolo, che le user story successive completeranno.
- **Consenso privacy (RNF6)**: si salva la data di accettazione insieme al profilo.
- **Email in sviluppo e nei test**: servizio di prova (es. Ethereal); nei test automatici l'invio è simulato.
- **Nuove dipendenze** (da dichiarare nelle spec): una libreria per l'hash delle password, una per i JWT, vue-router nel frontend; per US-02 una libreria per l'invio di email.

