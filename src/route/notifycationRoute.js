const createNotificationRoute = (notificationController) => {
  const express = require("express");
  const route = express.Router();

  route.post("/notifications", notificationController.createNotification);

  return route;
};

module.exports = createNotificationRoute;
