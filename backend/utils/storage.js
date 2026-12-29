const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "..", "data", "lists.json");

function readLists() {
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

function saveLists(lists) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(lists, null, 2), "utf-8");
}

module.exports = { readLists, saveLists };
