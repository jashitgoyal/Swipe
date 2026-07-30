const express = require("express");
const authController = require("../controllers/auth.controller");

const router = express.Router();

router.post("/login", authController.login.bind(authController));
router.post("/dev-login", authController.devLogin.bind(authController));
router.post("/send-otp", authController.sendOtp.bind(authController));
router.post("/verify-otp", authController.verifyOtp.bind(authController));

module.exports = { authRouter: router };
