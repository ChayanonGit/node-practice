const express = require("express");
require("dotenv").config();
const pool = require("./config/db");

//create
const notificationConfig = require("./src/config/notificationConfig");
const { NotificationService } = require("./src/service/notificationService");
const { createNotificationController } = require("./src/controller/notificationController");
const notificationService = new NotificationService(pool, notificationConfig);


//send to controller
const notificationController = createNotificationController(notificationService);
// const pool = require("./config/db");

const app = express();
const port = process.env.PORT || 3000;
const route = require("./src/route/route");
const notifycationRoute = require("./src/route/notifycationRoute");
app.use(express.json());

// route
app.use("/api", route);
app.use("/apiNotify",notifycationRoute(notificationController));
// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
