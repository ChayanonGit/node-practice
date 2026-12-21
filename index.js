const express = require("express");
require("dotenv").config();
const pool = require("./config/db");

//require//
//notify ------------------------------------------------------------
//ROUTE NOTIFY
const notifycationRoute = require("./src/route/notifycationRoute");
// ------------------------------------------------------------
const notificationConfig = require("./src/config/notificationConfig");
const { NotificationService } = require("./src/service/notificationService");
const {
  createNotificationController,
} = require("./src/controller/notificationController");
//Leave Balance------------------------------------------------------------
const { createLeaveBalanceRoute } = require("./src/route/leaveRoute");
const { LeaveBalanceService } = require("./src/service/leaveBalanceService");
const {
  LeaveBalanceController,
} = require("./src/controller/leaveBalanceController");

//Leave Request------------------------------------------------------------
const { createRequestLeave } = require("./src/route/leaveRoute");
const { LeaveRequestService } = require("./src/service/leaveRequestService");
const {
  LeaveRequestController,
} = require("./src/controller/leaveRequestController");
//------------------------------------------------------------
// Repository
const {
  leaveBalanceRepository,
} = require("./src/repository/leaveBalanceRepository");
const {
  leaveRequestRepository,
} = require("./src/repository/leaveRequestRepository");
const requestRepository = new leaveRequestRepository(pool);
//------------------------------------------------------------
//create
//notify ------------------------------------------------------------
const notificationService = new NotificationService(
  pool,
  notificationConfig.notifiers,
);

//send to controller
const notificationController =
  createNotificationController(notificationService);

//leave Balance------------------------------------------------------------
const leaveBalancesService = new LeaveBalanceService(pool,leaveBalanceRepository);
const leaveBalancesController = new LeaveBalanceController(
  leaveBalancesService,
);

//leaveRequest-------------------------------------------------------------
const leaveRequestService = new LeaveRequestService(
  pool,
  notificationService,
  notificationConfig,
  requestRepository,
);

const leaveRequestController = new LeaveRequestController(leaveRequestService);

// ------------------------------------------------------------
const app = express();
const port = process.env.PORT || 3000;
const route = require("./src/route/route");
app.use(express.json());

// route
app.use("/api", route);
app.use("/apiNotify", notifycationRoute(notificationController));

//leave route
app.use("/leave-balance", createLeaveBalanceRoute(leaveBalancesController));

//leave Request
app.use("/leave-request", createRequestLeave(leaveRequestController));
// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
