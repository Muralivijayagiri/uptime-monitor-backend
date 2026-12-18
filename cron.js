import dotenv from "dotenv";
dotenv.config();

import cron from "node-cron";
import mongoose from "mongoose";
import { Website, Log } from "./models.js";

// 1. Connect to MongoDB FIRST
async function startMonitor() {
  try {
    const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/uptime_monitor";
    await mongoose.connect(mongoUri);
    console.log("Cron job connected to MongoDB using Mongoose!");

    // 2. Run once immediately after connecting
    await checkAllWebsites();

    // 3. Schedule it to run automatically every 1 minute
    cron.schedule("* * * * *", function () {
      checkAllWebsites();
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
  }
}


// 4. Define the worker function that checks every website
async function checkAllWebsites() {
  const allWebsites = await Website.find({});

  for (let i = 0; i < allWebsites.length; i = i + 1) {
    const currentWebsite = allWebsites[i];
    const url = currentWebsite.url;

    const startTime = Date.now();
    let status = "DOWN";

    try {
      const response = await fetch(url);

      if (response.ok === true) {
        status = "UP";
      } else {
        status = "DOWN";
      }
    } catch (error) {
      status = "DOWN";
    }

    const endTime = Date.now();
    const totalMilliseconds = endTime - startTime;
    const totalSeconds = (totalMilliseconds / 1000).toFixed(2);
    const latencyText = totalSeconds + " sec";

    const newLog = new Log({
      website_url: url,
      status: status,
      latency: latencyText
    });

    await newLog.save();
    console.log("Saved log:", newLog);
  }
}

// Start the application
startMonitor();
