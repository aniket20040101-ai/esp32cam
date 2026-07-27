const express = require("express");
const router = express.Router();
const Device = require("../models/device.js");

// A device is considered "online" if it reported within the last 2 minutes.
const ONLINE_THRESHOLD_MS = 2 * 60 * 1000;

function withOnlineStatus(deviceDoc) {
  const device = deviceDoc.toObject();
  const isOnline = Date.now() - new Date(device.updatedAt).getTime() < ONLINE_THRESHOLD_MS;
  return { ...device, online: isOnline };
}

// POST /api/esp32/register
router.post("/register", async (req, res) => {
  try {
    const { ip } = req.body;
    if (!ip) {
      return res.status(400).json({ error: "ip is required" });
    }

    const device = await Device.findOneAndUpdate(
      { ip },
      { ip }, // updatedAt bumps automatically via timestamps
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log(`[esp32] registered ${ip}`);
    res.json({ status: "ok", device });
  } catch (err) {
    console.error("Error registering device:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/esp32/devices
router.get("/devices", async (req, res) => {
  try {
    const devices = await Device.find().sort({ updatedAt: -1 });
    res.json(devices.map(withOnlineStatus));
  } catch (err) {
    console.error("Error fetching devices:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/esp32/devices/:ip
router.delete("/devices/:ip", async (req, res) => {
  try {
    const result = await Device.findOneAndDelete({ ip: req.params.ip });
    if (!result) {
      return res.status(404).json({ error: "Device not found" });
    }
    res.json({ status: "deleted" });
  } catch (err) {
    console.error("Error deleting device:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;