import express from "express";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import Utente from "../models/Utente.js";
import { autenticazione } from "../middleware/auth.js";

const router = express.Router();

const MAX_TENTATIVI = 5;
const DURATA_BLOCCO_MS = 15 * 60 * 1000;
const DURATA_TOKEN = "8h";

const ERRORE_CREDENZIALI = "Credenziali non valide";
const ERRORE_CAMPI = "Email e password obbligatorie";
const ERRORE_BLOCCO = "Account temporaneamente bloccato per troppi tentativi falliti";
const ERRORE_NON_ATTIVO = "Profilo non attivato. Apri il collegamento ricevuto via email.";
const ERRORE_INTERNO = "Errore interno del server";

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res.status(400).json({ error: ERRORE_CAMPI });
    }
    if (!process.env.SUPER_SECRET) {
      return res.status(500).json({ error: ERRORE_INTERNO });
    }

    const utente = await Utente.findOne({ email: email.toLowerCase().trim() }).select("+passwordHash");

    if (!utente) {
      return res.status(401).json({ error: ERRORE_CREDENZIALI });
    }

    const adesso = new Date();
    if (utente.bloccoFino && utente.bloccoFino > adesso) {
      return res.status(423).json({ error: ERRORE_BLOCCO });
    }
    if (utente.bloccoFino && utente.bloccoFino <= adesso) {
      utente.tentativiFalliti = 0;
      utente.bloccoFino = null;
    }

    const passwordCorretta = await bcryptjs.compare(password, utente.passwordHash);

    if (!passwordCorretta) {
      utente.tentativiFalliti += 1;
      if (utente.tentativiFalliti >= MAX_TENTATIVI) {
        utente.bloccoFino = new Date(Date.now() + DURATA_BLOCCO_MS);
      }
      await utente.save();
      return res.status(401).json({ error: ERRORE_CREDENZIALI });
    }

    if (!utente.attivo) {
      await utente.save(); // salva l'eventuale azzeramento di un blocco scaduto
      return res.status(403).json({ error: ERRORE_NON_ATTIVO });
    }

    utente.tentativiFalliti = 0;
    utente.bloccoFino = null;
    await utente.save();

    const token = jwt.sign(
      { sub: utente._id.toString(), ruolo: utente.ruolo },
      process.env.SUPER_SECRET,
      { algorithm: "HS256", expiresIn: DURATA_TOKEN }
    );

    return res.status(200).json({
      token,
      utente: {
        id: utente._id.toString(),
        nome: utente.nome,
        cognome: utente.cognome,
        email: utente.email,
        ruolo: utente.ruolo
      }
    });
  } catch (err) {
    return res.status(500).json({ error: ERRORE_INTERNO });
  }
});

router.get("/me", autenticazione, async (req, res) => {
  try {
    const utente = await Utente.findById(req.utente.id);
    if (!utente) {
      return res.status(401).json({ error: "Token non valido o scaduto" });
    }
    return res.status(200).json({
      id: utente._id.toString(),
      nome: utente.nome,
      cognome: utente.cognome,
      email: utente.email,
      ruolo: utente.ruolo
    });
  } catch (err) {
    return res.status(500).json({ error: ERRORE_INTERNO });
  }
});

export default router;