import express from "express";

import {
  downloadVideo,
  getDownloads,
} from "../controllers/download.js";

const routes = express.Router();

// Download Video
routes.post("/", downloadVideo);

// Get User Download History
routes.get("/:userid", getDownloads);

export default routes;