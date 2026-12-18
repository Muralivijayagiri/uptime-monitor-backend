import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Website, Log } from "./models.js";

const app = express();

// 1. Connect to MongoDB and start the server
async function startServer() {
  const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/uptime_monitor";
  await mongoose.connect(mongoUri);
  console.log("Server connected to MongoDB using Mongoose!");

  app.listen(5000, function () {
    console.log("Backend server is running on http://localhost:5000");
  });
}

// 2. Basic middleware
app.use(cors());
app.use(express.json());

// 3. Route to save a new website from the frontend
app.post("/add-website", async function (request, response) {
  const websiteName = request.body.name;
  const websiteUrl = request.body.url;

  if (!websiteUrl) {
    return response.status(400).json({ message: "Website URL is required" });
  }

  const newWebsite = new Website({
    name: websiteName,
    url: websiteUrl
  });

  await newWebsite.save();
  console.log("Saved new website:", newWebsite);

  response.status(201).json({
    message: "Website saved successfully!",
    website: newWebsite
  });
});

// 4. Route to send all saved websites to the frontend
app.get("/websites", async function (request, response) {
  const allWebsites = await Website.find({});
  response.json(allWebsites);
});

// 5. Route to send the latest 50 logs to the frontend
app.get("/logs", async function (request, response) {
  // Sort by timestamp: -1 (newest first) and limit to 50 logs
  const recentLogs = await Log.find({}).sort({ timestamp: -1 }).limit(50);
  response.json(recentLogs);
});

// 6. Route to delete a website by its ID
app.delete("/websites/:id", async function (request, response) {
  const deletedWebsite = await Website.findByIdAndDelete(request.params.id);
  if (deletedWebsite) {
    await Log.deleteMany({ website_url: deletedWebsite.url });
  }
  response.json({ message: "Website deleted" });
});

startServer();
