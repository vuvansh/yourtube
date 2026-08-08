import express from "express";

import {
  deletecomment,
  getallcomment,
  postcomment,
  editcomment,
  likeComment,
  dislikeComment,
  reportComment,
  translateComment,
} from "../controllers/comment.js";

const routes = express.Router();

// ==========================
// Get All Comments
// ==========================
routes.get("/:videoid", getallcomment);

// ==========================
// Add Comment
// ==========================
routes.post("/postcomment", postcomment);

// ==========================
// Edit Comment
// ==========================
routes.post("/editcomment/:id", editcomment);

// ==========================
// Delete Comment
// ==========================
routes.delete("/deletecomment/:id", deletecomment);

// ==========================
// Like Comment
// ==========================
routes.patch("/like/:id", likeComment);

// ==========================
// Dislike Comment
// ==========================
routes.patch("/dislike/:id", dislikeComment);

// ==========================
// Report Comment
// ==========================
routes.patch("/report/:id", reportComment);

// ==========================
// Translate Comment
// ==========================
routes.post("/translate", translateComment);

export default routes;