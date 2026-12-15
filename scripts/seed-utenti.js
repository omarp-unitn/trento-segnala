import dotenv from "dotenv";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import Utente from "../src/models/Utente.js";

dotenv.config();

const DB_URI = process.env.DB_URL;

export const PASSWORD_PROVA = "Password-2026";

export async function preparaUtenti() {
  const passwordHash = await bcryptjs.hash(PASSWORD_PROVA, 10);
  return [
    {
      nome: "Anna",
      cognome: "Rossi",
      email: "anna@example.com",
      passwordHash,
      ruolo: "cittadino",
      attivo: true
    },
    {
      nome: "Operatore",
      cognome: "Comunale",
      email: "operatore@comune.trento.it",
      passwordHash,
      ruolo: "operatore",
      attivo: true
    },
    {
      nome: "Utente",
      cognome: "Inattivo",
      email: "inattivo@example.com",
      passwordHash,
      ruolo: "cittadino",
      attivo: false
    }
  ];
}

export async function seedUtenti() {
  if (!DB_URI) {
    throw new Error("DB_URL non definito in .env");
  }
  await mongoose.connect(DB_URI);
  await Utente.deleteMany({});
  const utenti = await preparaUtenti();
  await Utente.insertMany(utenti);
  console.log("Utenti seeded successfully.");
  await mongoose.disconnect();
}

if (process.argv[1] && process.argv[1].endsWith('seed-utenti.js')) {
  seedUtenti().catch(err => {
    console.error("Error seeding utenti:", err);
    process.exit(1);
  });
}
