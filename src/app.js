import express from "express";
import segnalazioniRouter from "./routes/segnalazioni.js";

const app = express();

app.use(express.json());

app.use("/api/v1/segnalazioni", segnalazioniRouter);

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

export default app;
