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
  const entries = readData("whitelist.json")
    .filter(item => item.ownerId === req.ownerId);

  res.json({ success: true, entries });
});

router.post("/", (req, res) => {
  const { accountId, note = "" } = req.body;

  if (typeof accountId !== "string" || !/^[0-9]{5,25}$/.test(accountId)) {
    return res.status(400).json({ success: false, error: "ID de cuenta inválido" });
  }

  const entries = readData("whitelist.json");

  if (entries.some(item =>
    item.ownerId === req.ownerId && item.accountId === accountId
  )) {
    return res.status(409).json({ success: false, error: "Cuenta ya autorizada" });
  }

  const entry = {
    id: crypto.randomUUID(),
    ownerId: req.ownerId,
    accountId,
    note: typeof note === "string" ? note.slice(0, 200) : "",
    createdAt: new Date().toISOString()
  };

  entries.push(entry);
  saveData("whitelist.json", entries);
  res.status(201).json({ success: true, entry });
});

router.delete("/:id", (req, res) => {
  const entries = readData("whitelist.json");
  const filtered = entries.filter(item =>
    !(item.id === req.params.id && item.ownerId === req.ownerId)
  );

  if (filtered.length === entries.length) {
    return res.status(404).json({ success: false, error: "Registro no encontrado" });
  }

  saveData("whitelist.json", filtered);
  res.json({ success: true });
});

module.exports = router;
