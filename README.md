Job Import Assessment

This is a scalable Job Import system built using:

Next.js (Frontend)

Node.js + Express (Backend)

MongoDB (Database)

Redis + BullMQ (Queue Processing)

Cron Job (Hourly)

Redis is required because the system uses BullMQ for background job processing.
Make sure Redis is running before starting the worker.

How It Works

A cron job runs every hour.

It fetches job data from the XML feed.

Jobs are pushed into a Redis queue.

A worker processes jobs concurrently.

Jobs are upserted into MongoDB.

Import logs are saved in the database.

The Next.js dashboard displays import history.

Manual Import (Testing)

You can manually trigger the import using Postman:

Method: POST
URL:

http://localhost:8000/import/run

Body:

{
  "url": "https://jobicy.com/?feed=job_feed"
}

You can change the URL as needed.

How To Run The Project

⚠ Run Frontend, Backend, and Worker in separate terminals.

1️⃣ Start MongoDB & Redis

Make sure MongoDB and Redis are running.

If using Docker:

docker compose up -d
2️⃣ Backend (API Server)
cd server
npm install
node src/app.js

Runs on:

http://localhost:8000

Runs cron every hour

Pushes jobs to Redis queue

3️⃣ Worker Thread (Required)
cd server
node src/worker/jobWorker.js

Processes queued jobs

Saves data into MongoDB

Updates import logs

⚠ Worker must be running or imports will not process.

4️⃣ Frontend
cd client/my-app
npm install
npm run dev

Runs on:

http://localhost:3000/import-logs

Dashboard Features:

View import history

Manual import trigger

Pagination

Database Collections
jobs

Stores imported job records (prevents duplicates using unique index).

import_logs

Stores:

fileName (Feed URL)

importDateTime

totalFetched

newJobs

updatedJobs

failedJobs

status

Environment Variables
Backend (.env)
PORT=8000
MONGO_URI=mongodb://localhost:27017/job_importer
REDIS_HOST=localhost
REDIS_PORT=6379
QUEUE_NAME=job-import-queue
WORKER_CONCURRENCY=20
BATCH_SIZE=500
Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000
Summary

Hourly cron automation

Manual API trigger available

Redis-based scalable processing

MongoDB upsert logic

Next.js dashboard for monitoring