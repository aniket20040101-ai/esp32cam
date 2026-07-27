const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema(
  {
    ip: {
      type: String,
      required: true,
      unique: true,
      trim: true
    }
  },
  { timestamps: true } // gives us createdAt/updatedAt for free — updatedAt doubles as "lastSeen"
);

module.exports = mongoose.model("Device", deviceSchema);