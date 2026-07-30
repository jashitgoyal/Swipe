const express = require("express");
const { auth } = require("../middleware/auth");
const jobsController = require("../controllers/jobs.controller");

const router = express.Router();

router.get("/feed", auth, jobsController.getFeed.bind(jobsController));

module.exports = { jobsRouter: router };
