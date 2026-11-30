const express = require("express");
const crypto = require("node:crypto");
const { readData, saveData } = require("../database");

const router = express.Router();

router.use((req, res, next) => {
  const ownerId = req.header("x-user-id");

  if (!ownerId || !/^[0-9]{1,25}$/.test(ownerId)) {
    return res.status(401).json({ success: false, error: "Autenticación requerida" });
  }

  req.ownerId = ownerId;
  next();
});

router.get("/", (req, res) => {
  const keys = readData("keys.json")
    .filter(item => item.ownerId === req.ownerId);

  res.json({ success: true, keys });
});

router.post("/", (req, res) => {
  const { name, expiresAt = null } = req.body;

  if (typeof name !== "string" || !name.trim() || name.length > 80) {
    return res.status(400).json({ success: false, error: "Nombre inválido" });
  }

  if (expiresAt !== null &&
      (typeof expiresAt !== "string" ||
       !Number.isFinite(Date.parse(expiresAt)) ||
       Date.parse(expiresAt) <= Date.now())) {
    return res.status(400).json({ success: false, error: "Fecha inválida" });
  }

  const keys = readData("keys.json");
  const key = {
    id: crypto.randomUUID(),
    ownerId: req.ownerId,
    key: "DEF-" + crypto.randomBytes(18).toString("hex").toUpperCase(),
    name: name.trim(),
    status: "active",
    createdAt: new Date().toISOString(),
    expiresAt
  };

  keys.push(key);
  saveData("keys.json", keys);
  res.status(201).json({ success: true, key });
});

router.delete("/:id", (req, res) => {
  const keys = readData("keys.json");
  const key = keys.find(item =>
    item.id === req.params.id && item.ownerId === req.ownerId
  );

  if (!key) {
    return res.status(404).json({ success: false, error: "Key no encontrada" });
  }

  key.status = "revoked";
  saveData("keys.json", keys);
  res.json({ success: true });
});

module.exports = router;
