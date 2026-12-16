// leaveBalance
const createLeaveBalanceRoute = (LeaveBalanceController) => {
  const express = require("express");
  const route = express.Router();

  route.post("/leave", LeaveBalanceController.insertQuota);
  route.get("/leave:id", LeaveBalanceController.getData);
  return route;
};
//leave Request
const createRequestLeave = (leaveRequestController) => {
  const express = require("express");
  const route = express.Router();

  route.post("/leave-request", leaveRequestController.insertData);

  return route;
};

module.exports = { createRequestLeave, createLeaveBalanceRoute };
