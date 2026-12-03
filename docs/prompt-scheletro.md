# Prompt per lo scheletro minimo (OpenCode)

```
Crea lo scheletro minimo di un backend Node.js per il progetto Trento Segnala
(segnalazioni dei cittadini sui problemi del territorio del Comune di Trento).
Il repository contiene solo README.md.

Crea:
- package.json con "type": "module", script "start": "node index.js",
  dipendenze express (v5), mongoose, dotenv
- index.js che carica .env, si connette a MongoDB (DB_URL) e avvia
  Express sulla porta PORT, con GET / che risponde { status: "ok" }
- .env.example con PORT, DB_URL, SUPER_SECRET (valori di esempio)
- .gitignore con node_modules e .env

Vincoli:
- niente modelli, route o cartelle per le entità (segnalazioni, utenti,
  categorie, uffici): nasceranno con le User Story
- niente test e test runner: arriveranno dopo
- nessuna dipendenza oltre a quelle elencate
- non modificare README.md
```

