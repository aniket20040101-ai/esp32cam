require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const esp32Routes = require("./routes/esp32.js");

const dns = require("dns")

dns.setServers([
  '1.1.1.1',
  '8.8.8.8'
])


const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI in .env — copy .env.example to .env and fill it in.");
  process.exit(1);
}

app.use(cors({ origin: CORS_ORIGIN.split(",") }));
app.use(express.json());

app.use("/api/esp32", esp32Routes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Backend listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  });