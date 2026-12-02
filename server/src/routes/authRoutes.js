import express from "express";
import { register, login, forgotPassword, checkResetStatus, checkRegistrationStatus, loginQR } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.post("/login-qr", loginQR);

router.get("/registration-status/:email", checkRegistrationStatus);
router.post("/forgot-password", forgotPassword);
router.get("/reset-status/:email", checkResetStatus);

export default router;