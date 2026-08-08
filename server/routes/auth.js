import express from "express";
import {
  login,
  updateprofile,
  upgradePlan,
  updateTheme,
  verifyOTP,
} from "../controllers/auth.js";
const routes = express.Router();

routes.post("/login", login);
routes.patch("/update/:id", updateprofile);
routes.patch("/upgrade/:id", upgradePlan);
routes.patch("/theme/:id", updateTheme);
routes.post("/verify-otp", verifyOTP);
export default routes;
