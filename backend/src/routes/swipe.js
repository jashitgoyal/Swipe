const express = require("express");
const { auth } = require("../middleware/auth");
const swipeController = require("../controllers/swipe.controller");

const router = express.Router();

router.post("/", auth, swipeController.recordSwipe.bind(swipeController));

module.exports = { swipeRouter: router };
