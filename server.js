// server.js
import express from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3000;

// 👇 use /app/data/medicines.json (persistent volume)
const DB_FILE = path.join(process.cwd(), "data", "medicines.json");

app.use(express.json());
app.use(express.static(".")); // serve index.html + assets

// Ensure JSON file exists
if (!fs.existsSync(DB_FILE)) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, "[]");
}

const loadMedicines = () => JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
const saveMedicines = (data) =>
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// --- routes (same as before) ---
app.get("/api/medicines", (req, res) => res.json(loadMedicines()));

app.post("/api/medicines", (req, res) => {
  const medicines = loadMedicines();
  const index = medicines.findIndex((m) => m.id === req.body.id);

  if (index >= 0) medicines[index] = req.body;
  else medicines.push(req.body);

  saveMedicines(medicines);
  res.json({ success: true });
});

app.delete("/api/medicines/:id", (req, res) => {
  let medicines = loadMedicines();
  medicines = medicines.filter((m) => m.id !== req.params.id);
  saveMedicines(medicines);
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
