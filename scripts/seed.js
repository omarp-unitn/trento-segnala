import dotenv from "dotenv";
import mongoose from "mongoose";
import Segnalazione from "../src/models/Segnalazione.js";

dotenv.config();

const DB_URI = process.env.DB_URL;
if (!DB_URI) {
  console.error("DB_URL non definito in .env");
  process.exit(1);
}

export const datiDiProva = [
  {
    _id: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000001"),
    categoria: "Buca stradale",
    descrizione: "Buca in via Belenzani",
    foto: [],
    posizione: { type: "Point", coordinates: [11.12108, 46.06787] },
    circoscrizione: "Centro storico-Piedicastello",
    stato: "Validata",
    classePriorita: "Alta",
    dataInvio: new Date("2026-06-01T10:00:00.000Z"),
    autore: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000999")
  },
  {
    _id: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000002"),
    categoria: "Lampione spento",
    descrizione: "Lampione spento in via Sommarive",
    foto: [],
    posizione: { type: "Point", coordinates: [11.15000, 46.07000] },
    circoscrizione: "Povo",
    stato: "Inviata",
    dataInvio: new Date("2026-06-02T11:00:00.000Z"),
    autore: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000999")
  },
  {
    _id: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000003"),
    categoria: "Rifiuti abbandonati",
    descrizione: "Rifiuti abbandonati al parco",
    foto: [],
    posizione: { type: "Point", coordinates: [11.13000, 46.05000] },
    circoscrizione: "Oltrefersina",
    stato: "Risolta",
    classePriorita: "Bassa",
    dataInvio: new Date("2026-06-03T12:00:00.000Z"),
    autore: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000999")
  },
  {
    _id: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000004"),
    categoria: "Graffiti",
    descrizione: "Graffito in via Manci",
    foto: [],
    posizione: { type: "Point", coordinates: [11.12000, 46.06800] },
    circoscrizione: "Centro storico-Piedicastello",
    stato: "Respinta",
    dataInvio: new Date("2026-06-04T13:00:00.000Z"),
    autore: new mongoose.Types.ObjectId("64a2f1c8e4b0000000000999")
  }
];

export async function seedDatabase() {
  await mongoose.connect(DB_URI);
  await Segnalazione.deleteMany({});
  await Segnalazione.insertMany(datiDiProva);
  console.log("Database seeded successfully with test data.");
  await mongoose.disconnect();
}

// Se eseguito direttamente via node scripts/seed.js
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase().catch(err => {
    console.error("Error seeding database:", err);
    process.exit(1);
  });
}
