import express from "express";
import segnalazioniRouter from "./routes/segnalazioni.js";
import authRouter from "./routes/auth.js";

const app = express();

app.use(express.json());

app.use("/api/v1/segnalazioni", segnalazioniRouter);
app.use("/api/v1/auth", authRouter);

app.get("/", (req, res) => {
  res.json({ status: "ok" });
});

export default app;
