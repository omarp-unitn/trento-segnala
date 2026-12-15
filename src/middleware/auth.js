import jwt from "jsonwebtoken";

export function autenticazione(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token mancante o non valido" });
  }

  if (!process.env.SUPER_SECRET) {
    return res.status(500).json({ error: "Errore interno del server" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.SUPER_SECRET, { algorithms: ["HS256"] });
    req.utente = {
      id: decoded.sub,
      ruolo: decoded.ruolo
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token non valido o scaduto" });
  }
}

export function richiediRuolo(...ruoli) {
  return (req, res, next) => {
    if (!req.utente || !ruoli.includes(req.utente.ruolo)) {
      return res.status(403).json({ error: "Accesso non autorizzato" });
    }
    next();
  };
}
