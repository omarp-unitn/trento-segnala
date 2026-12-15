import mongoose from "mongoose";
import { RUOLI } from "../../shared/constants.js";

const utenteSchema = new mongoose.Schema({
  nome:             { type: String, required: true, trim: true },
  cognome:          { type: String, required: true, trim: true },
  email:            { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash:     { type: String, required: true, select: false }, // hash bcrypt, mai la password in chiaro (RNF7)
  ruolo:            { type: String, required: true, enum: RUOLI, default: "cittadino" },
  attivo:           { type: Boolean, default: false },  // diventa true con la conferma via email (US-02)
  tentativiFalliti: { type: Number, default: 0 },
  bloccoFino:       { type: Date, default: null },
  consensoPrivacy:  { type: Date }                       // usato da US-02 (RNF6)
});

export default mongoose.model("Utente", utenteSchema, "utenti");
