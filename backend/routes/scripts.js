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
  const scripts = readData("scripts.json")
    .filter(item => item.ownerId === req.ownerId)
    .map(({ code, ...item }) => item);

  res.json({ success: true, scripts });
});

router.post("/", (req, res) => {
  const { name, description = "", code } = req.body;

  if (typeof name !== "string" || !name.trim() || name.length > 80 ||
      typeof code !== "string" || !code.trim() || code.length > 100000) {
    return res.status(400).json({ success: false, error: "Datos inválidos" });
  }

  const scripts = readData("scripts.json");
  const script = {
    id: crypto.randomUUID(),
    ownerId: req.ownerId,
    name: name.trim(),
    description: typeof description === "string" ? description.slice(0, 500) : "",
    code,
    createdAt: new Date().toISOString()
  };

  scripts.push(script);
  saveData("scripts.json", scripts);

  res.status(201).json({
    success: true,
    script: {
      id: script.id,
      name: script.name,
      description: script.description,
      createdAt: script.createdAt
    }
  });
});

router.delete("/:id", (req, res) => {
  const scripts = readData("scripts.json");
  const index = scripts.findIndex(item =>
    item.id === req.params.id && item.ownerId === req.ownerId
  );

  if (index === -1) {
    return res.status(404).json({ success: false, error: "Script no encontrado" });
  }

  scripts.splice(index, 1);
  saveData("scripts.json", scripts);
  res.json({ success: true });
});

module.exports = router;
