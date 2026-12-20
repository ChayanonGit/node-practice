// leaveBalance
const createLeaveBalanceRoute = (leaveBalanceController) => {
  const express = require("express");
  const route = express.Router();

  route.post("/leave", leaveBalanceController.insertQuota);
  route.get("/leave/userId/:id", leaveBalanceController.getData);
  return route;
};
//leave Request
const createRequestLeave = (leaveRequestController) => {
  const express = require("express");
  const route = express.Router();

  route.post("/leave", leaveRequestController.insertData);
  route.get("/leave/userId/:id", leaveRequestController.getData);
  route.post("/leave/:id/submit", leaveRequestController.submitRequest);
  route.post("/leave/:id/approve", leaveRequestController.approveRequest);
  route.post("/leave/:id/reject", leaveRequestController.RejectRequest);
  route.post("/leave/:id/cancel", leaveRequestController.cancelRequest);

  return route;
};

module.exports = { createRequestLeave, createLeaveBalanceRoute };
