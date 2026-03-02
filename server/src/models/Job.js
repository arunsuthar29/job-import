const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema(
  {
    sourceUrl: { type: String, required: true, index: true },   // "fileName will be your URL"
    externalId: { type: String, required: true, index: true },  // guid/id/link based
    title: String,
    company: String,
    location: String,
    jobType: String,
    category: String,
    link: String,
    description: String,
    publishedAt: Date,
    raw: { type: Object }, // store original parsed payload for safety
    hash: { type: String, index: true }, // for change detection (optional)
  },
  { timestamps: true }
);

// unique per feed + externalId (prevents duplication at scale)
JobSchema.index({ sourceUrl: 1, externalId: 1 }, { unique: true });

module.exports = mongoose.model("Job", JobSchema);