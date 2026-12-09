import express from "express";
import Segnalazione from "../models/Segnalazione.js";
import { CATEGORIE, STATI_VISIBILI, CLASSI, CIRCOSCRIZIONI } from "../../shared/constants.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { categoria, stato, classePriorita, circoscrizione } = req.query;

    // Validate query parameters if provided
    if (categoria !== undefined && !CATEGORIE.includes(categoria)) {
      return res.status(400).json({ error: "Categoria non valida" });
    }
    if (stato !== undefined && !STATI_VISIBILI.includes(stato)) {
      return res.status(400).json({ error: "Stato non valido" });
    }
    if (classePriorita !== undefined && !CLASSI.includes(classePriorita)) {
      return res.status(400).json({ error: "Classe di priorità non valida" });
    }
    if (circoscrizione !== undefined && !CIRCOSCRIZIONI.includes(circoscrizione)) {
      return res.status(400).json({ error: "Circoscrizione non valida" });
    }

    const filter = {
      stato: stato !== undefined ? stato : { $in: STATI_VISIBILI }
    };

    if (categoria !== undefined) filter.categoria = categoria;
    if (classePriorita !== undefined) filter.classePriorita = classePriorita;
    if (circoscrizione !== undefined) filter.circoscrizione = circoscrizione;

    const segnalazioni = await Segnalazione.find(filter).select("-autore -__v");

    const result = segnalazioni.map(s => {
      const obj = s.toObject();
      obj.id = obj._id.toString();
      delete obj._id;
      return obj;
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Errore interno del server" });
  }
});

export default router;
