import dotenv from "dotenv";
import mongoose from "mongoose";
import autocannon from "autocannon";
import app from "../src/app.js";
import Segnalazione from "../src/models/Segnalazione.js";
import { CATEGORIE, CIRCOSCRIZIONI, STATI_VISIBILI, CLASSI } from "../shared/constants.js";

dotenv.config();

const N_SEGNALAZIONI = 1000;
const CONNESSIONI = 200;
const DURATA_S = 10;
const SOGLIA_MS = 2000;

function generaSegnalazioni(n) {
  return Array.from({ length: n }, (_, i) => ({
    categoria: CATEGORIE[i % CATEGORIE.length],
    descrizione: `Segnalazione di carico ${i + 1}`,
    foto: [],
    posizione: { type: "Point", coordinates: [11.10 + (i % 100) * 0.001, 46.04 + Math.floor(i / 100) * 0.005] },
    circoscrizione: CIRCOSCRIZIONI[i % CIRCOSCRIZIONI.length],
    stato: STATI_VISIBILI[i % STATI_VISIBILI.length],
    classePriorita: CLASSI[i % CLASSI.length],
    autore: new mongoose.Types.ObjectId(),
    dataInvio: new Date()
  }));
}

async function main() {
  if (!process.env.DB_URL_TEST) throw new Error("DB_URL_TEST non definito in .env");
  await mongoose.connect(process.env.DB_URL_TEST, { compressors: ["zlib"] });
  await Segnalazione.deleteMany({});
  await Segnalazione.insertMany(generaSegnalazioni(N_SEGNALAZIONI));
  console.log(`${N_SEGNALAZIONI} segnalazioni inserite nel database di test.`);

  const server = app.listen(0);
  const { port } = server.address();

  try {
    const result = await autocannon({
      url: `http://localhost:${port}/api/v1/segnalazioni`,
      connections: CONNESSIONI,
      duration: DURATA_S
    });

    // autocannon non fornisce il p95: p97.5 <= soglia garantisce che almeno il 95% sia entro la soglia
    const { p50, p90, p97_5, p99, max } = result.latency;
    console.log(`Richieste: ${result.requests.total}, errori: ${result.errors}, non 2xx: ${result.non2xx}`);
    console.log(`Latenza (ms) p50=${p50} p90=${p90} p97.5=${p97_5} p99=${p99} max=${max}`);

    const ok = p97_5 <= SOGLIA_MS && result.errors === 0 && result.non2xx === 0;
    console.log(ok ? "AC-US05-04 RISPETTATO" : "AC-US05-04 NON RISPETTATO");
    process.exitCode = ok ? 0 : 1;
  } finally {
    server.close();
    await Segnalazione.deleteMany({});
    await mongoose.disconnect();
  }
}

main().catch(err => {
  console.error("Errore nel test di carico:", err.message);
  process.exit(1);
});