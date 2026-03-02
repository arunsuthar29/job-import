require("dotenv").config();
const crypto = require("crypto");
const mongoose = require("mongoose");
const { Worker } = require("bullmq");
const { connection } = require("../queue/connection");
const { queueName } = require("../queue/jobQueue");
const Job = require("../models/Job");

function makeHash(obj) {
  return crypto.createHash("sha256").update(JSON.stringify(obj)).digest("hex");
}

async function upsertJob(payload) {
  const { sourceUrl, externalId, job } = payload;

  // optional change detection
  const hash = makeHash(job);

  const update = {
    ...job,
    sourceUrl,
    externalId,
    hash,
    raw: job,
  };

  const existing = await Job.findOne({ sourceUrl, externalId }).select("_id hash");

  if (!existing) {
    await Job.create(update);
    return { action: "new" };
  }

  if (existing.hash === hash) {
    return { action: "noop" }; // unchanged
  }

  await Job.updateOne({ _id: existing._id }, { $set: update });
  return { action: "updated" };
}

async function start() {
  await mongoose.connect(process.env.MONGO_URI);

  const concurrency = Number(process.env.WORKER_CONCURRENCY || 10);

  const worker = new Worker(
    queueName,
    async (bullJob) => {
      // validate minimal fields
      const data = bullJob.data;
      if (!data?.sourceUrl || !data?.externalId || !data?.job) {
        throw new Error("Invalid job payload");
      }
      return await upsertJob(data);
    },
    { connection, concurrency }
  );

  worker.on("completed", (job, result) => {
    // you can log if needed
  });

  worker.on("failed", (job, err) => {
    // centralized logging can go here
  });

  console.log(`✅ Worker started: queue=${queueName}, concurrency=${concurrency}`);
}

start().catch((e) => {
  console.error("Worker fatal:", e);
  process.exit(1);
});