require("dotenv").config();

const express = require("express");
const cors = require("cors");

const scriptsRoutes = require("./routes/scripts");
const keysRoutes = require("./routes/keys");
const whitelistRoutes = require("./routes/whitelist");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: process.env.WEB_ORIGIN || "http://localhost:8080"
}));

app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => {
  res.json({
    name: "DEFENDLY API",
    status: "online",
    version: "1.0.0"
  });
});

app.get("/api/status", (req, res) => {
  res.json({
    success: true,
    service: "DEFENDLY",
    message: "API funcionando correctamente"
  });
});

app.use("/api/scripts", scriptsRoutes);
app.use("/api/keys", keysRoutes);
app.use("/api/whitelist", whitelistRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Ruta no encontrada"
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DEFENDLY API escuchando en el puerto ${PORT}`);
});
