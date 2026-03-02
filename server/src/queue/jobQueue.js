const { Queue } = require("bullmq");
const { connection } = require("./connection");

const queueName = process.env.QUEUE_NAME || "job-import-queue";

const jobQueue = new Queue(queueName, {
  connection,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 1000 },
    removeOnComplete: 1000,
    removeOnFail: 5000,
  },
});

module.exports = { jobQueue, queueName };