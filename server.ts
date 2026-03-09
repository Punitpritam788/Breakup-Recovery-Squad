import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("mood.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS mood_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mood_score INTEGER NOT NULL,
    note TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post("/api/mood", (req, res) => {
    const { mood_score, note } = req.body;
    if (typeof mood_score !== 'number') {
      return res.status(400).json({ error: "mood_score is required" });
    }
    const stmt = db.prepare("INSERT INTO mood_logs (mood_score, note) VALUES (?, ?)");
    const info = stmt.run(mood_score, note || "");
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/mood", (req, res) => {
    const logs = db.prepare("SELECT * FROM mood_logs ORDER BY timestamp ASC").all();
    res.json(logs);
  });

  app.get("/api/mood/recent", (req, res) => {
    const logs = db.prepare("SELECT * FROM mood_logs ORDER BY timestamp DESC LIMIT 5").all();
    res.json(logs);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
