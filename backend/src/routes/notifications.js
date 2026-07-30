const express = require("express");
const { auth } = require("../middleware/auth");
const { respondSuccess } = require("../utils/apiResponse");

const router = express.Router();

router.get("/", auth, async (req, res, next) => {
  try {
    const notifications = [];

    if (Math.random() < 0.3) {
      notifications.push({
        type: "viewed",
        message: "👀 A recruiter viewed your profile",
      });
    }

    if (Math.random() < 0.1) {
      notifications.push({
        type: "shortlisted",
        message: "🎉 You were shortlisted by a recruiter",
      });
    }

    return respondSuccess(res, notifications, "Request successful");
  } catch (error) {
    return next(error);
  }
});

module.exports = { notificationsRouter: router };
