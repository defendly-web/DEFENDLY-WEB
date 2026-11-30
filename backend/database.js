const fs = require("node:fs");
const path = require("node:path");

const DATA_DIR = path.join(__dirname, "data");

function ensureFile(name) {
  const file = path.join(DATA_DIR, name);

  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "[]", "utf8");
  }

  return file;
}

function readData(name) {
  const file = ensureFile(name);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function saveData(name, data) {
  const file = ensureFile(name);
  const temp = file + ".tmp";

  fs.writeFileSync(temp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(temp, file);
}

module.exports = { readData, saveData };
