const fs = require("fs");
const path = require("path");

const SEED_FILE = path.join(__dirname, "..", "data", "lists.json");
const DATA_FILE = process.env.VERCEL
  ? path.join("/tmp", "spinoff-lists.json")
  : SEED_FILE;

const DEFAULT_SEED = [
  {
    id: 1,
    title: "Tonight's Dinner",
    options: [
      { id: 1, name: "Pizza", weight: 3 },
      { id: 2, name: "Shawarma", weight: 2 },
      { id: 3, name: "Burger", weight: 1 },
    ],
    eliminated: [],
    history: [],
  },
];

function ensureDataFile() {
  if (!fs.existsSync(DATA_FILE)) {
    if (fs.existsSync(SEED_FILE)) {
      const seed = fs.readFileSync(SEED_FILE, "utf-8");
      fs.writeFileSync(DATA_FILE, seed, "utf-8");
    } else {
      fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_SEED, null, 2), "utf-8");
    }
  }
}

function readLists() {
  ensureDataFile();
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

function saveLists(lists) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(lists, null, 2), "utf-8");
}

module.exports = { readLists, saveLists };
