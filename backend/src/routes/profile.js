const express = require("express");
const multer = require("multer");
const { auth } = require("../middleware/auth");
const profileController = require("../controllers/profile.controller");

const router = express.Router();
const upload = multer();

router.get("/", auth, profileController.getProfile.bind(profileController));
router.post("/", auth, profileController.updateProfile.bind(profileController));
router.post("/resume", auth, upload.none(), profileController.processResume.bind(profileController));
router.post("/parse", auth, upload.single("resumePdf"), profileController.parseResume.bind(profileController));

module.exports = { profileRouter: router };
