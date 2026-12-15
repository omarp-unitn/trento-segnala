import { describe, test, expect, beforeAll, beforeEach, afterAll } from "@jest/globals";
import dotenv from "dotenv";
import request from "supertest";
import mongoose from "mongoose";
import app from "../src/app.js";
import Utente from "../src/models/Utente.js";
import { preparaUtenti, PASSWORD_PROVA } from "../scripts/seed-utenti.js";

dotenv.config();

beforeAll(async () => {
  if (!process.env.DB_URL_TEST) throw new Error("DB_URL_TEST non definito in .env");
  await mongoose.connect(process.env.DB_URL_TEST);
});

beforeEach(async () => {
  await Utente.deleteMany({});
  const utenti = await preparaUtenti();
  await Utente.insertMany(utenti);
});

afterAll(async () => {
  await Utente.deleteMany({});
  await mongoose.connection.close();
});

describe("API Autenticazione (US-01)", () => {
  test("AC-US01-01: login di anna -> 200, token stringa, utente con id, nome, cognome, email, ruolo, ruolo cittadino, nessun passwordHash", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com", password: PASSWORD_PROVA });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.utente).toBeDefined();
    expect(res.body.utente).toHaveProperty("id");
    expect(res.body.utente).toHaveProperty("nome", "Anna");
    expect(res.body.utente).toHaveProperty("cognome", "Rossi");
    expect(res.body.utente).toHaveProperty("email", "anna@example.com");
    expect(res.body.utente).toHaveProperty("ruolo", "cittadino");
    expect(res.body.utente).not.toHaveProperty("passwordHash");
  });

  test("AC-US01-01: l'email non distingue maiuscole e minuscole", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "Anna@Example.COM", password: PASSWORD_PROVA });
    expect(res.status).toBe(200);
    expect(res.body.utente).toHaveProperty("email", "anna@example.com");
  });

  test("AC-US01-01: email o password mancanti -> 400 con error", async () => {
    const res1 = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com" });
    expect(res1.status).toBe(400);
    expect(res1.body).toHaveProperty("error");

    const res2 = await request(app)
      .post("/api/v1/auth/login")
      .send({ password: PASSWORD_PROVA });
    expect(res2.status).toBe(400);
    expect(res2.body).toHaveProperty("error");

    const res3 = await request(app)
      .post("/api/v1/auth/login")
      .send({});
    expect(res3.status).toBe(400);
    expect(res3.body).toHaveProperty("error");

    const res4 = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: { $ne: null }, password: PASSWORD_PROVA });
    expect(res4.status).toBe(400);
    expect(res4.body).toHaveProperty("error");

    const res5 = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com", password: 12345678901 });
    expect(res5.status).toBe(400);
    expect(res5.body).toHaveProperty("error");
  });


  test("AC-US01-03: password sbagliata e email inesistente -> entrambe 401 con lo stesso error", async () => {
    const resWrongPw = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com", password: "Sbagliata" });
    expect(resWrongPw.status).toBe(401);
    expect(resWrongPw.body).toHaveProperty("error");

    const resNotFound = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "inesistente@example.com", password: PASSWORD_PROVA });
    expect(resNotFound.status).toBe(401);
    expect(resNotFound.body).toHaveProperty("error");

    expect(resWrongPw.body.error).toBe(resNotFound.body.error);
  });

  test("AC-US01-03: 5 password sbagliate (tutte 401), poi la password corretta -> 423", async () => {
    for (let i = 0; i < 5; i++) {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "anna@example.com", password: "Sbagliata" });
      expect(res.status).toBe(401);
    }

    const resCorrect = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com", password: PASSWORD_PROVA });
    expect(resCorrect.status).toBe(423);
    expect(resCorrect.body).toHaveProperty("error");
  });

  test("AC-US01-03: durante il blocco un ulteriore tentativo -> 423 e bloccoFino invariato nel database", async () => {
    // 5 tentativi falliti per bloccare l'utente
    for (let i = 0; i < 5; i++) {
      await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "anna@example.com", password: "Sbagliata" });
    }

    const utentePrima = await Utente.findOne({ email: "anna@example.com" }).select("+passwordHash");
    const bloccoFinoPrima = utentePrima.bloccoFino;
    expect(bloccoFinoPrima).not.toBeNull();

    const resBlocked = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com", password: PASSWORD_PROVA });
    expect(resBlocked.status).toBe(423);
    expect(resBlocked.body).toHaveProperty("error");

    const utenteDopo = await Utente.findOne({ email: "anna@example.com" }).select("+passwordHash");
    expect(utenteDopo.bloccoFino.toISOString()).toBe(bloccoFinoPrima.toISOString());
  });

  test("AC-US01-03: con bloccoFino impostato nel passato e 5 tentativi registrati, la password corretta -> 200 e tentativiFalliti torna 0", async () => {
    const passato = new Date(Date.now() - 1000 * 60 * 10); // 10 minuti fa
    await Utente.updateOne(
      { email: "anna@example.com" },
      { tentativiFalliti: 5, bloccoFino: passato }
    );

    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com", password: PASSWORD_PROVA });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("token");

    const utenteAggiornato = await Utente.findOne({ email: "anna@example.com" });
    expect(utenteAggiornato.tentativiFalliti).toBe(0);
    expect(utenteAggiornato.bloccoFino).toBeNull();
  });

  test("Profilo non attivato: inattivo@example.com con password corretta -> 403 con error", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "inattivo@example.com", password: PASSWORD_PROVA });

    expect(res.status).toBe(403);
    expect(res.body).toHaveProperty("error");
  });

  test("/me: con il token di anna -> 200 con i suoi dati; senza token o con token non valido -> 401", async () => {
    const loginRes = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "anna@example.com", password: PASSWORD_PROVA });

    expect(loginRes.status).toBe(200);
    const token = loginRes.body.token;

    const meRes = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body).toHaveProperty("email", "anna@example.com");
    expect(meRes.body).toHaveProperty("ruolo", "cittadino");

    // Senza token
    const meNoToken = await request(app).get("/api/v1/auth/me");
    expect(meNoToken.status).toBe(401);
    expect(meNoToken.body).toHaveProperty("error");

    // Con token non valido
    const meInvalidToken = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", "Bearer invalidtoken123");
    expect(meInvalidToken.status).toBe(401);
    expect(meInvalidToken.body).toHaveProperty("error");
  });
});
