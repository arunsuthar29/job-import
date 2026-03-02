const mongoose = require("mongoose");

const FailedItemSchema = new mongoose.Schema(
  {
    externalId: String,
    reason: String,
  },
  { _id: false }
);

const ImportLogSchema = new mongoose.Schema(
  {
    fileName: { type: String, required: true },  // URL
    importDateTime: { type: Date, default: Date.now },

    totalFetched: { type: Number, default: 0 },
    totalImported: { type: Number, default: 0 },

    newJobs: { type: Number, default: 0 },
    updatedJobs: { type: Number, default: 0 },
    failedJobs: { type: Number, default: 0 },

    failedReasons: { type: [FailedItemSchema], default: [] },
    status: { type: String, enum: ["success", "partial", "failed"], default: "success" },
    meta: { type: Object },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ImportLog", ImportLogSchema);