import mongoose from "mongoose";
import dotenv from "dotenv";
import app from "./src/app.js";

dotenv.config();

const PORT = process.env.PORT || 3000;
const DB_URL = process.env.DB_URL;

async function startServer() {
  try {
    if (DB_URL) {
      await mongoose.connect(process.env.DB_URL, { compressors: ["zlib"] });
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
