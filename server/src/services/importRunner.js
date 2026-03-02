const ImportLog = require("../models/ImportLog");
const { jobQueue } = require("../queue/jobQueue");
const { fetchJobsFromFeed } = require("./feedService");

async function runImportForFeed(url) {
  const startedAt = new Date();

  const logDoc = await ImportLog.create({
    fileName: url,
    importDateTime: startedAt,
    status: "success",
  });

  let totalFetched = 0;
  let newJobs = 0;
  let updatedJobs = 0;
  let failedJobs = 0;
  const failedReasons = [];

  try {
    const jobs = await fetchJobsFromFeed(url);
    totalFetched = jobs.length;

    // Add to queue in bulk for performance
    const payloads = jobs.map((j) => ({
      name: "IMPORT_ONE_JOB",
      data: j,
    }));

    // batch insert into queue
    await jobQueue.addBulk(payloads);

    // NOTE:
    // For “accurate new/updated/failed counts”, best practice is:
    // - push a "runId" with each job
    // - worker updates counters in Redis atomically
    // - then finalize log by reading counters
    //
    // For simplicity in assignment: we can compute later by querying DB diffs,
    // but scalable approach is Redis counters per run.

    // Minimal “run” log now, and update later via finalize endpoint (or separate finalizer)
    await ImportLog.updateOne(
      { _id: logDoc._id },
      {
        $set: {
          totalFetched,
          meta: { note: "Queued all jobs. Final counts will be updated by finalizer." },
        },
      }
    );

    return logDoc._id;
  } catch (e) {
    failedJobs += totalFetched;
    failedReasons.push({ externalId: "", reason: e.message });

    await ImportLog.updateOne(
      { _id: logDoc._id },
      {
        $set: {
          status: "failed",
          totalFetched,
          failedJobs,
          failedReasons,
        },
      }
    );
    throw e;
  }
}

module.exports = { runImportForFeed };