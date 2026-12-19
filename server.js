const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Use /tmp on Vercel because the project directory is read-only
const DB_FILE = process.env.VERCEL
  ? path.join("/tmp", "history.json")
  : path.join(__dirname, "history.json");

if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ logs: [], quizScores: [] }, null, 2));
}

const readDB = () => JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
const writeDB = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// 1. Health Check Route
app.get("/", (req, res) => {
  res.json({ status: "CryptoLab Backend Running!", version: "1.0.0" });
});

// 2. Save Encryption / Decryption Operation Log
app.post("/api/history", (req, res) => {
  const { cipher, mode, input, output } = req.body;
  if (!cipher || !mode || !input) {
    return res.status(400).json({ error: "Missing required fields." });
  }
  const db = readDB();
  const entry = {
    id: Date.now(),
    cipher,
    mode,
    input: input.slice(0, 40),
    output: output ? output.slice(0, 40) : "",
    timestamp: new Date().toISOString()
  };
  db.logs.unshift(entry);
  db.logs = db.logs.slice(0, 50); // Keep latest 50 records
  writeDB(db);
  res.status(201).json({ message: "Log saved!", entry });
});

// 3. Get Operation History
app.get("/api/history", (req, res) => {
  const db = readDB();
  res.json(db.logs);
});

// 4. Clear Operation History
app.delete("/api/history", (req, res) => {
  const db = readDB();
  db.logs = [];
  writeDB(db);
  res.json({ message: "History cleared." });
});

// 5. Save Viva Quiz Score
app.post("/api/quiz/score", (req, res) => {
  const { score, total } = req.body;
  const db = readDB();
  const record = {
    id: Date.now(),
    score,
    total,
    percentage: Math.round((score / total) * 100),
    timestamp: new Date().toISOString()
  };
  db.quizScores.unshift(record);
  writeDB(db);
  res.status(201).json({ message: "Score recorded!", record });
});

// 6. Get Quiz Leaderboard / History
app.get("/api/quiz/scores", (req, res) => {
  const db = readDB();
  res.json(db.quizScores);
});

if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`CryptoLab Backend running at http://localhost:${PORT}`);
  });
}

module.exports = app;
