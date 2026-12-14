import mongoose from "mongoose";
import { CATEGORIE, CIRCOSCRIZIONI, STATI, CLASSI } from "../../shared/constants.js";

const segnalazioneSchema = new mongoose.Schema({
  categoria:      { type: String, required: true, enum: CATEGORIE },
  descrizione:    { type: String, required: true },
  foto:           [{ type: String }],
  posizione:      { 
                    type: { type: String, enum: ["Point"], default: "Point" },
                    coordinates: { type: [Number], required: true } 
                  },   // [lng, lat]
  circoscrizione: { type: String, required: true, enum: CIRCOSCRIZIONI },
  stato:          { type: String, required: true, enum: STATI, default: "Inviata" },
  classePriorita: { type: String, enum: CLASSI },
  dataInvio:      { type: Date, default: Date.now },
  autore:         { type: mongoose.Schema.Types.ObjectId, ref: "Utente", required: true }
});

segnalazioneSchema.index({ stato: 1, categoria: 1, circoscrizione: 1, classePriorita: 1 });

const Segnalazione = mongoose.model("Segnalazione", segnalazioneSchema, "segnalazioni");

export default Segnalazione;
