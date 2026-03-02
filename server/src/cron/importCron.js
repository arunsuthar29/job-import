const cron = require("node-cron");
const feeds = require("../config/feeds");
const { runImportForFeed } = require("../services/importRunner");

function startCron() {
  // every hour
  cron.schedule("0 * * * *", async () => {
    for (const url of feeds) {
      try {
        console.log("Starting import for feed:", url);
        await runImportForFeed(url);
      } catch (e) {
        // log error but continue
        console.error("Import failed for feed:", url, e.message);
      }
    }
  });

  console.log("🕒 Cron scheduled: every 1 hour");
}

module.exports = { startCron };