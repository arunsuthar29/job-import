require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const ImportLog = require("./models/ImportLog");
const feeds = require("./config/feeds");
const { runImportForFeed } = require("./services/importRunner");
const { startCron } = require("./cron/importCron");
const cors = require("cors");

const app = express();
app.use(express.json());

app.get("/health", (_, res) => res.json({ ok: true }));

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
// Trigger manually
app.post("/import/run", async (req, res) => {
  const { url } = req.body;
  if (!url || !feeds.includes(url)) {
    return res.status(400).json({ message: "Invalid feed url" });
  }
  const logId = await runImportForFeed(url);
  res.json({ message: "queued", logId });
});

// List import logs (pagination + filter)
app.get("/import/logs", async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 10)));
  const fileName = req.query.fileName?.trim();
  const q = {};
  if (fileName) q.fileName = fileName;

  const [rows, total] = await Promise.all([
    ImportLog.find(q).sort({ importDateTime: -1 }).skip((page - 1) * limit).limit(limit),
    ImportLog.countDocuments(q),
  ]);

  res.json({ page, limit, total, rows });
});

async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  startCron();

  const port = Number(process.env.PORT || 8000);
  app.listen(port, () => console.log(`🚀 Server running on :${port}`));
}

start().catch((e) => {
  console.error("Server fatal:", e);
  process.exit(1);
});