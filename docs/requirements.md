# Documento dei Requisiti – Trento Segnala

Documento generato a partire dal documento di specifica D1 e dalle Issue GitHub del repository (`gh issue list`).

---

## 1. Attori del Sistema

Il sistema coinvolge cinque categorie di utenti umani e un attore di sistema:

1. **Visitatore (utente anonimo)**: consulta la mappa pubblica delle segnalazioni validate, si registra o accede al sistema.
2. **Cittadino registrato**: crea nuove segnalazioni (indicando categoria, descrizione, posizione e fino a 3 foto), conferma segnalazioni già presenti, segue lo stato delle proprie segnalazioni e riceve notifiche.
3. **Operatore comunale (smistatore)**: valida le nuove segnalazioni, unisce i duplicati, verifica la priorità, assegna ciascuna segnalazione all'ufficio competente e gestisce la moderazione dei contenuti.
4. **Ufficio tecnico competente**: prende in carico le segnalazioni assegnate, ne aggiorna lo stato (fino a "Risolta") e può restituire le segnalazioni non pertinenti.
5. **Amministratore**: gestisce categorie, uffici, account di operatori e tecnici, luoghi sensibili e parametri dell'indice di priorità; consulta le statistiche e il cruscotto di servizio.
6. **Sistema (attore temporale)**: esegue attività periodiche di ricalcolo automatico dell'indice di priorità (IP) e generazione di avvisi di ritardo.

---

## 2. Requisiti Funzionali (RF)

Organizzati per area funzionale, completati dalle relative regole di dominio (BR-*):

### Accesso e Profilo
- **RF1 – Accesso al sistema**: Accesso per cittadini, operatori, uffici tecnici e amministratori tramite credenziali registrate, con riconoscimento del ruolo e blocco delle funzioni non autorizzate.
- **RF2 – Registrazione e profilo del cittadino**: Creazione del profilo da cittadino da parte di un visitatore (almeno nome, cognome ed email univoca), attivato solo dopo la conferma dell'email; consultazione e modifica di dati e preferenze di notifica.

### Segnalazioni
- **RF3 – Creazione di una segnalazione**: Inserimento da parte del cittadino registrato di categoria, descrizione, posizione (rilevata da dispositivo o scelta su mappa nel Comune di Trento) e fino a 3 foto facoltative, dichiarando eventuale pericolo immediato. Assegnazione automatica di ID, data/ora e stato «Inviata».
- **RF4 – Consultazione della mappa delle segnalazioni**: Visualizzazione pubblica su mappa, anche senza accesso, delle sole segnalazioni validate, cioè negli stati *Validata*, *Assegnata*, *In lavorazione* e *Risolta* (esclusi *Inviata*, *Respinta*, *Duplicata*). Filtri per categoria, stato, classe di priorità e circoscrizione, combinati in AND con un valore per filtro; nessun limite al numero di segnalazioni mostrate. Per ogni segnalazione sono visibili categoria, descrizione, foto, data, stato e classe di priorità; i dati personali dell'autore non sono mostrati.
- **RF5 – Conferma e rilevamento dei duplicati**: Durante la creazione, visualizzazione delle segnalazioni aperte della stessa categoria entro 50 metri per consentire la conferma (max una volta per utente per segnalazione). Il numero di conferme determina l'indice di comunità (RF15) e non influisce sull'indice di priorità.
- **RF6 – Indice di priorità**: Calcolo automatico di un IP da 0 a 100 e relativa classe (Critica, Alta, Media, Bassa) secondo BR-01. Ricalcolo al variare dei fattori. Tracciabilità dei fattori e possibilità di modifica manuale della classe da parte dell'operatore con motivazione obbligatoria registrata.
- **RF7 – Validazione e smistamento**: Coda delle segnalazioni per gli operatori ordinata per IP decrescente e, a parità di IP, per IC decrescente, con livello di affidabilità. Azioni di validazione, correzione categoria, respingimento con motivazione, unione duplicati e assegnazione all'ufficio competente.
- **RF8 – Ciclo di vita della segnalazione**: Gestione degli stati ammessi (*Inviata*, *Validata*, *Assegnata*, *In lavorazione*, *Risolta*, *Respinta*, *Duplicata*) e transizioni vincolate dal diagramma di stato con registrazione di data, autore e note.
- **RF9 – Notifiche**: Invio di notifiche ai cittadini (autore e confermatori) a ogni cambio di stato e avvisi agli operatori in caso di superamento dei tempi di presa in carico (BR-02).
- **RF10 – Consultazione delle proprie segnalazioni**: Elenco delle segnalazioni create o confermate dal cittadino, suddivise tra aperte e chiuse, con stato, classe di priorità e storico.
- **RF11 – Lavorazione da parte dell'ufficio tecnico**: Consultazione delle segnalazioni assegnate al proprio ufficio, presa in carico (*In lavorazione*), inserimento note e foto intervento, chiusura (*Risolta*) o restituzione all'operatore.

### Amministrazione e Statistiche
- **RF12 – Gestione di categorie, uffici e parametri**: L'amministratore crea, modifica o disattiva categorie (gravità base), uffici, account, luoghi sensibili e pesi dell'IP (entro i limiti di BR-01).
- **RF13 – Statistiche**: Cruscotto per amministratori e operatori con conteggi per stato, categoria, classe e circoscrizione, tempi medi di presa in carico e risoluzione, e percentuale gestita entro i tempi previsti.
- **RF14 – Moderazione dei contenuti**: L'operatore può nascondere testi o foto inappropriati o con dati personali di terzi senza eliminare la segnalazione.

### Qualità e Partecipazione
- **RF15 – Indice di comunità**: Calcolo di un indice (IC da 0 a 100) per segnalazioni aperte basato sulle conferme ricevute nella stessa circoscrizione (BR-04), usato come ordinamento secondario nella coda operatori.
- **RF16 – Livello di affidabilità**: Assegnazione di un livello (Alta, Media, Bassa) basato sulla coerenza di posizione e data delle foto rispetto alla segnalazione e sullo storico dell'autore (BR-05), visibile solo agli operatori.
- **RF17 – Limite giornaliero di segnalazioni**: Blocco della creazione di più di 20 segnalazioni nello stesso giorno solare per singolo cittadino (escluse le conferme).

### Regole di Dominio

**BR-01 – Calcolo dell'indice di priorità (IP)**

- IP = w_G · G + w_S · S + w_A · A + w_L · L, con w_G + w_S + w_A + w_L = 1
- Ogni fattore è normalizzato tra 0 e 100; l'IP è compreso tra 0 e 100.
- Pesi:
  - w_G = 0,40 (gravità)
  - w_S = 0,30 (sicurezza)
  - w_A = 0,15 (attesa)
  - w_L = 0,15 (luogo sensibile)
- Fattori:
  - G – Gravità (gravità tipica della categoria): valore base della categoria, modificabile dall'amministratore.
  - S – Sicurezza (rischio per l'incolumità delle persone):
    - 100 se il pericolo immediato è confermato dall'operatore;
    - 50 se è solo dichiarato dal cittadino;
    - 0 altrimenti, anche quando l'operatore non lo conferma.
  - A – Attesa (tempo trascorso dall'invio): min(giorni dall'invio, 30) / 30 × 100.
  - L – Luogo sensibile (vicinanza a scuole, ospedali e ambulatori, RSA, parchi giochi): 100 se la segnalazione è entro 100 m da un luogo sensibile, 0 altrimenti.
- Gravità base (G) delle categorie iniziali; l'amministratore può aggiungere categorie e modificarne la gravità (RF12):
  - Voragine o dissesto stradale grave: 90
  - Albero o ramo pericolante: 85
  - Semaforo guasto: 80
  - Buca stradale: 70
  - Barriera architettonica: 60
  - Lampione spento: 50
  - Rifiuti abbandonati: 35
  - Verde non curato: 25
  - Graffiti: 15
- Le conferme non entrano nell'IP, così che conferme organizzate in massa non possano alterare la priorità (vedi BR-04).
- Con questi pesi, senza un pericolo per le persone l'IP non supera 66 (classe Alta): la classe Critica è riservata ai rischi per l'incolumità.
- Attesa e luogo sensibile aggiungono al massimo 15 punti ciascuno, quindi possono far salire una segnalazione di una sola classe; il fattore attesa evita che le segnalazioni meno gravi restino aperte per sempre.
- L'amministratore può modificare ogni peso di ±0,05, purché la somma resti 1 (RF12).
- Esempi di calcolo (G + S + A + L pesati) con le soglie di BR-02:
  - Buca vicino a una scuola, appena inviata: 28 + 0 + 0 + 15 = 43 → Media
  - Voragine, pericolo dichiarato dal cittadino: 36 + 15 + 0 + 0 = 51 → Alta
  - Lampione spento vicino a una scuola, dopo 30 giorni: 20 + 0 + 15 + 15 = 50 → Alta
  - Rifiuti abbandonati, dopo 30 giorni: 14 + 0 + 15 + 0 = 29 → Media
  - Albero pericolante vicino a una RSA, pericolo confermato: 34 + 30 + 0 + 15 = 79 → Critica

**BR-02 – Classi di priorità e tempi di presa in carico**

- Critica: IP ≥ 75, oppure pericolo immediato confermato dall'operatore → presa in carico entro 24 ore
- Alta: IP 50–74 → entro 3 giorni lavorativi
- Media: IP 25–49 → entro 15 giorni lavorativi
- Bassa: IP < 25 → entro 30 giorni lavorativi
- Un pericolo immediato confermato dall'operatore porta la segnalazione in classe Critica qualunque sia il punteggio.
- Una modifica manuale della classe (RF6) prevale sul calcolo fino a una nuova modifica manuale.

**BR-03 – Duplicati**

- Quando una segnalazione è segnata come duplicato, le sue conferme (e il suo autore, come conferma) vengono trasferite alla segnalazione principale, il cui IC viene ricalcolato.

**BR-04 – Calcolo dell'indice di comunità (IC)**

- N = numero di segnalazioni aperte nella circoscrizione della segnalazione s; n(s) = numero di conferme di s.
- Se n(s) = 0, IC = 0.
- Altrimenti: IC(s) = 100 · |{ t aperta nella circoscrizione di s : n(t) ≤ n(s) }| / N
- L'IC è quindi la percentuale di segnalazioni aperte della stessa circoscrizione che hanno al massimo tante conferme quante s.
- Il confronto avviene solo all'interno della circoscrizione, così che la diversa densità di popolazione e di passaggio tra le zone (ad esempio tra il centro storico e le frazioni) non avvantaggi le aree più frequentate.
- Poiché l'IC è relativo, può diminuire quando altre segnalazioni della zona ricevono conferme.

**BR-05 – Livello di affidabilità**

- Alta: ogni foto riporta posizione e data, la posizione è entro la distanza massima dal punto indicato e la data non è anteriore di più di 3 giorni all'invio.
- Media: segnalazione senza foto, oppure almeno una foto priva dei dati di posizione o di data, senza incoerenze nelle altre.
- Bassa: almeno una foto oltre la distanza massima dal punto indicato o anteriore di più di 3 giorni all'invio, oppure autore con più di 15 segnalazioni respinte in totale.
- Se sono soddisfatte più condizioni vale il livello più basso.
- Il livello non modifica l'IP né l'IC; serve all'operatore per decidere quanto verificare la segnalazione prima della validazione.
- La distanza massima tra la posizione della foto e quella della segnalazione è di 50 metri.

**BR-06 – Limite giornaliero**

- Un cittadino può creare al massimo 20 segnalazioni per giorno solare; le conferme non sono conteggiate.

**Circoscrizioni**

Le 12 circoscrizioni del Comune di Trento, usate per i filtri della mappa (RF4) e per il calcolo dell'IC (BR-04):
1 Gardolo, 2 Meano, 3 Bondone, 4 Sardagna, 5 Ravina-Romagnano, 6 Argentario, 7 Povo, 8 Mattarello, 9 Villazzano, 10 Oltrefersina, 11 San Giuseppe-Santa Chiara, 12 Centro storico-Piedicastello.

---

## 3. Requisiti Non Funzionali (RNF)

- **RNF1 – Compatibilità e dispositivi**: Utilizzabile su Chrome, Firefox, Safari ed Edge (ultime 2 versioni) su desktop e smartphone (Android/iOS) da 360 px in su, senza installazione di app.
- **RNF2 – Performance**: Operazioni interattive completate entro 2 secondi per il 95% delle richieste con 200 utenti concorrenti (foto fino a 10s su 4G).
- **RNF3 – Disponibilità**: Disponibilità annua $\ge 99,5\%$ (manutenzioni programmate 0:00 - 6:00).
- **RNF4 – Tempestività della priorità**: Aggiornamento IP entro 1 minuto da validazione/cambio categoria (giornaliero per attesa) e IC entro 1 minuto da conferma.
- **RNF5 – Trasparenza e tracciabilità**: Registri di priorità, stati e modifiche conservati per almeno 5 anni.
- **RNF6 – Protezione dei dati personali (GDPR)**: Minimizzazione dati, consenso, oscuramento volti/targhe nelle foto pubblicate, rimozione metadati foto prima della pubblicazione, diritto alla cancellazione account.
- **RNF7 – Sicurezza**: Canale cifrato, password $\ge 10$ caratteri con hash non reversibile, blocco account per 15 minuti dopo 5 tentativi falliti, controllo accessi basato sui ruoli.
- **RNF8 – Accessibilità**: Conformità WCAG 2.1 livello AA per le interfacce cittadino.
- **RNF9 – Usabilità**: Segnalazione completa in max 2 minuti e 5 schermate per nuovi utenti (test $\ge 9/10$ utenti).
- **RNF10 – Lingua**: Interfaccia in italiano e inglese, modificabile in qualsiasi momento.
- **RNF11 – Scalabilità**: Tenuta delle performance fino a 1.000 utenti concorrenti e 100.000 segnalazioni archiviate.

---

## 4. Casi d'Uso (UC)

- **UC-01**: Effettuare il login (Attore: Visitatore / Tutti i ruoli | Rif: RF1)
- **UC-02**: Registrarsi come cittadino (Attore: Visitatore | Rif: RF2)
- **UC-03**: Consultare la mappa delle segnalazioni (Attore: Visitatore / Cittadino | Rif: RF4)
- **UC-04**: Creare una segnalazione (Attore: Cittadino registrato | Rif: RF3, RF5, RF6, RF16, RF17)
- **UC-05**: Confermare una segnalazione esistente (Attore: Cittadino registrato | Rif: RF5, RF15)
- **UC-06**: Consultare le proprie segnalazioni (Attore: Cittadino registrato | Rif: RF9, RF10)
- **UC-07**: Consultare la coda per priorità (Attore: Operatore comunale | Rif: RF6, RF7, RF15, RF16)
- **UC-08**: Validare e assegnare una segnalazione (Attore: Operatore comunale | Rif: RF7, RF8, RF14, RF16)
- **UC-09**: Modificare manualmente la priorità (Attore: Operatore comunale | Rif: RF6)
- **UC-10**: Segnare una segnalazione come duplicato (Attore: Operatore comunale | Rif: RF5, RF7, RF8)
- **UC-11**: Gestire una segnalazione assegnata (Attore: Ufficio tecnico competente | Rif: RF8, RF9, RF11)
- **UC-12**: Gestire categorie, uffici e parametri dell'indice (Attore: Amministratore | Rif: RF6, RF12)
- **UC-13**: Consultare le statistiche (Attore: Amministratore / Operatore | Rif: RF13)
- **UC-14**: Ricalcolare la priorità e segnalare i ritardi (Attore: Sistema - temporale | Rif: RF6, RF9)

---

### 5.1 User Story

**US-01 – Accesso con email e password** (RF1, RNF7; UC-01) – modificata da CH-TS-03
Come cittadino o dipendente comunale, voglio accedere con la mia email e la mia password, in modo da usare le funzioni previste per il mio ruolo.
- AC-US01-01: La schermata di accesso richiede email e password, entrambe obbligatorie.
- AC-US01-02: Dopo l'accesso, ogni ruolo vede la propria schermata principale (per i ruoli diversi dal cittadino, un'area dedicata che le user story successive completeranno).
- AC-US01-03: Con credenziali errate viene mostrato un messaggio di errore; dopo 5 tentativi falliti l'account è bloccato per 15 minuti.

**US-02 – Registrazione** (RF2; UC-02)
Come visitatore, voglio registrarmi con pochi dati, in modo da poter inviare segnalazioni.
- AC-US02-01: Sono obbligatori nome, cognome, email, password e accettazione dell'informativa privacy.
- AC-US02-02: Un'email già registrata viene rifiutata con un messaggio che propone l'accesso.
- AC-US02-03: Il profilo diventa attivo solo dopo l'apertura del collegamento ricevuto via email.

**US-03 – Segnalare un problema dalla strada** (RF3, RNF8, RNF9; UC-04)
Come cittadino, voglio inviare una segnalazione con foto e posizione dal mio smartphone, in modo che il Comune sappia esattamente dove intervenire.
- AC-US03-01: La posizione viene proposta dal dispositivo e può essere spostata sulla mappa.
- AC-US03-02: Una posizione fuori dal Comune di Trento impedisce l'invio.
- AC-US03-03: Categoria e descrizione sono obbligatorie; si possono allegare da 0 a 3 foto.
- AC-US03-04: Dopo l'invio vengono mostrati il numero della segnalazione e lo stato «Inviata».
- AC-US03-05: Un nuovo utente completa l'invio in non più di 2 minuti e 5 schermate (RNF9).
- AC-US03-06: Il modulo di segnalazione si può compilare e inviare usando solo la tastiera e con uno screen reader (RNF8).

**US-04 – Confermare invece di duplicare** (RF5, RF15; UC-04, UC-05)
Come cittadino, voglio sapere se il problema è già stato segnalato e poterlo confermare, in modo da dargli più peso senza creare un doppione.
- AC-US04-01: Dopo la scelta della categoria vengono mostrate le segnalazioni aperte della stessa categoria entro 50 m.
- AC-US04-02: Il pulsante «Segnala anche tu» registra una conferma e aggiorna l'IC entro 1 minuto.
- AC-US04-03: Un cittadino non può confermare due volte la stessa segnalazione né confermare la propria.
- AC-US04-04: Le conferme non modificano l'IP né la classe di priorità.

**US-05 – Vedere i problemi del mio quartiere** (RF4, RNF2, RNF10; UC-03)
Come cittadino o visitatore, voglio consultare la mappa delle segnalazioni filtrando per zona e categoria, in modo da sapere cosa è già stato segnalato e cosa è stato risolto.
- AC-US05-01: La mappa mostra solo segnalazioni validate, colorate per classe di priorità.
- AC-US05-02: I filtri per categoria, stato, classe e circoscrizione si possono combinare.
- AC-US05-03: Nel dettaglio non compare alcun dato personale dell'autore.
- AC-US05-04: Con i filtri applicati, la mappa si carica entro 2 secondi (RNF2).
- AC-US05-05: La mappa e i filtri sono disponibili in italiano e in inglese, e la lingua si può cambiare in qualsiasi momento (RNF10).

**US-07 – Lavorare prima sui problemi più gravi** (RF6, RF7, RF15, RNF2; UC-07, UC-14)
Come operatore comunale, voglio una coda ordinata per indice di priorità, in modo da occuparmi subito delle segnalazioni più pericolose.
- AC-US07-01: La coda è ordinata per IP decrescente; a parità di IP viene prima quella con IC più alto e, a parità anche di IC, la più vecchia.
- AC-US07-02: Una segnalazione con pericolo immediato confermato è in classe Critica indipendentemente dal punteggio.
- AC-US07-03: Le segnalazioni oltre il tempo di presa in carico della propria classe sono evidenziate.
- AC-US07-04: Il dettaglio mostra il valore di G, S, A, L e il punteggio finale, oltre all'IC e al numero di conferme.
- AC-US07-05: La coda si apre entro 2 secondi anche con 200 utenti attivi contemporaneamente (RNF2).


## 5.2 Indice del Product Backlog e Tracciabilità con le Issue GitHub

La tabella seguente elenca le User Story (US) definite in D1, i riferimenti a requisiti e casi d'uso, e il numero della **Issue GitHub** associata nel repository (`gh issue list`).

| ID User Story | Titolo US | RF Collegati | UC Collegati | Issue GitHub |
| :--- | :--- | :--- | :--- | :--- |
| **US-01** | Accesso con email e password | RF1 | UC-01 | **Issue #2** |
| **US-02** | Registrazione | RF2 | UC-02 | *Non ancora creata* |
| **US-03** | Segnalare un problema dalla strada | RF3, RNF8, RNF9 | UC-04 | *Non ancora creata* |
| **US-04** | Confermare invece di duplicare | RF5, RF15 | UC-04, UC-05 | *Non ancora creata* |
| **US-05** | Vedere i problemi del mio quartiere | RF4, RNF2, RNF10 | UC-03 | **Issue #1** |
| **US-06** | Seguire la mia segnalazione | RF9, RF10 | UC-06 | *Non ancora creata* |
| **US-07** | Lavorare prima sui problemi più gravi | RF6, RF7, RF15, RNF2 | UC-07, UC-14 | *Non ancora creata* |
| **US-08** | Correggere la priorità | RF6 | UC-09 | *Non ancora creata* |
| **US-09** | Validare e smistare | RF7, RF8, RF14 | UC-08, UC-10 | *Non ancora creata* |
| **US-10** | Chiudere un intervento | RF8, RF11 | UC-11 | *Non ancora creata* |
| **US-11** | Configurare l'indice | RF6, RF12 | UC-12 | *Non ancora creata* |
| **US-12** | Misurare il servizio | RF13 | UC-13 | *Non ancora creata* |
| **US-13** | Capire quanto un problema è sentito | RF15 | UC-05, UC-07 | *Non ancora creata* |
| **US-14** | Sapere quanto fidarmi di una segnalazione | RF16 | UC-07, UC-08 | *Non ancora creata* |
| **US-15** | Accorgermi di una foto sbagliata | RF16 | UC-04 | *Non ancora creata* |
| **US-16** | Limite giornaliero | RF17 | UC-04 | *Non ancora creata* |
