import { describe, test, expect, beforeAll, beforeEach, afterAll } from "@jest/globals";
import dotenv from "dotenv";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";
import Segnalazione from "../src/models/Segnalazione.js";
import { datiDiProva } from "../scripts/seed.js";
import { STATI_VISIBILI } from "../shared/constants.js";

dotenv.config();

beforeAll(async () => {
  if (!process.env.DB_URL_TEST) throw new Error("DB_URL_TEST non definito in .env");
  await mongoose.connect(process.env.DB_URL_TEST);
});

beforeEach(async () => {
  await Segnalazione.deleteMany({});
  await Segnalazione.insertMany(datiDiProva);
});

afterAll(async () => {
  await Segnalazione.deleteMany({});
  await mongoose.connection.close();
});

describe("API Segnalazioni (US-05)", () => {
  test("AC-US05-01: restituisce solo gli stati visibili, anche senza filtri, ciascuno con la sua classe", async () => {
    const response = await request(app).get("/api/v1/segnalazioni");
    expect(response.status).toBe(200);

    const viste = response.body.map(s => [s.descrizione, s.classePriorita]).sort();
    expect(viste).toEqual([
      ["Buca in via Belenzani", "Alta"],
      ["Rifiuti abbandonati al parco", "Bassa"]
    ]);
    response.body.forEach(s => expect(STATI_VISIBILI).toContain(s.stato));
  });

  test("AC-US05-02: categoria «Buca stradale» + circoscrizione «Centro storico-Piedicastello» -> solo «Buca in via Belenzani»; stato=Inviata -> 400", async () => {
    const resFilter = await request(app)
      .get("/api/v1/segnalazioni")
      .query({ categoria: "Buca stradale", circoscrizione: "Centro storico-Piedicastello" });

    expect(resFilter.status).toBe(200);
    expect(resFilter.body.length).toBe(1);
    expect(resFilter.body[0].descrizione).toBe("Buca in via Belenzani");

    const resState = await request(app)
      .get("/api/v1/segnalazioni")
      .query({ stato: "Inviata" });

    expect(resState.status).toBe(400);
    expect(resState.body).toHaveProperty("error");
  });

  test("AC-US05-03: nessun campo autore nella risposta", async () => {
    const response = await request(app).get("/api/v1/segnalazioni");
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);

    response.body.forEach(item => {
      expect(item).not.toHaveProperty("autore");
      expect(item).not.toHaveProperty("author");
    });
  });
});