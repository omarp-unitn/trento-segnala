import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_URL = process.env.DB_URL;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

async function startServer() {
  try {
    if (DB_URL) {
      await mongoose.connect(DB_URL);
      console.log("Connesso a MongoDB");
    } else {
      console.warn("ATTENZIONE: DB_URL non definito in .env");
    }

    app.listen(PORT, () => {
      console.log(`Server in ascolto sulla porta ${PORT}`);
    });
  } catch (error) {
    console.error("Errore di connessione a MongoDB:", error);
    process.exit(1);
  }
}

startServer();
