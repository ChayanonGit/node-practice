const test = require("node:test");
const assert = require("node:assert/strict");
const { LeaveBalanceService } = require("../service/leaveBalanceService");
const { LeaveRequest } = require("../class/leaveRequest");
const { LeaveRequestService } = require("../service/leaveRequestService");
const { LeaveRequestValidator } = require("../class/leaveRequestsValidator");

test("check Quota", async () => {
  const balanceRepository = {
    async findBalance() {
      return { quota: 5, used: 3 };
    },
  };
  const balanceService = new LeaveBalanceService(balanceRepository);

  await assert.rejects(balanceService.checkQuota("personal", 3, 5), {
    statusCode: 409,
    code: "NOT_ENOUGH_QUOTA",
    message: "Quota not enough",
  });
});

test("chage status ข้ามขั้น", async () => {
  const data = {
    userId: 5,
    leaveType: "personal",
    totalDays: 1,
    reason: "reason",
    startDate: "2026-12-29",
    endDate: "2026-12-30",
  };

  const leaveRequest = new LeaveRequest(
    data.userId,
    data.leaveType,
    data.totalDays,
    data.reason,
    data.startDate,
    data.endDate,
  );
  assert.throws(() => leaveRequest.approve(), {
    statusCode: 409,
    code: "INVALID_STATUS",
    message: "Invalid status",
  });
  assert.strictEqual(leaveRequest.status, "DRAFT");
});

function createRequestRepository(request) {
  return {
    async findRequest(id) {
      if (id === request.id) {
        return request;
      }

      return null;
    },

    async updateStatus(status, id) {
      if (id === request.id) {
        request.status = status;
        return { rows: [request] };
      }

      return null;
    },
  };
}

test("cancel approve refund quota", async () => {
  const request = {
    id: 10,
    employee_id: 5,
    leave_type: "personal",
    total_days: 3,
    reason: "Family",
    start_date: "2026-12-29",
    end_date: "2026-12-31",
    status: "APPROVED",
  };

  const balance = {
    quota: 10,
    used: 5,
    year: 2026,
  };

  const requestRepository = createRequestRepository(request);

  const balanceRepository = {
    async findBalanceByYear(userId, leaveType, year) {
      if (
        userId === request.employee_id &&
        leaveType === request.leave_type &&
        year === balance.year
      ) {
        return balance;
      }
      return null;
    },

    async refundQuota(userId, leaveType, totalDays, year) {
      const employeeBalance = await this.findBalanceByYear(
        userId,
        leaveType,
        year,
      );
      if (!employeeBalance) {
        return null;
      }
      employeeBalance.used -= totalDays;
      return employeeBalance;
    },
  };

  const notifier = {
    async sendNotification() {},
  };
  const notificationConfig = {
    leaveNotificationConfig: { channels: ["email"], fallback: "sms" },
  };
  const balanceService = new LeaveBalanceService(balanceRepository);
  const requestService = new LeaveRequestService(
    notifier,
    notificationConfig,
    requestRepository,
    balanceService,
  );

  await requestService.cancelRequest(request.id);

  assert.strictEqual(request.status, "CANCELLED");
  assert.strictEqual(balance.used, 2);
});

test("Sick leave over 3 days without a medical certificate", async () => {
  const validator = new LeaveRequestValidator();
  const result = validator.validateMedCert("sick", 4, null);

  assert.strictEqual(result.status, false);
  assert.strictEqual(result.message, "Please attach Medical Certificate");
});
test("Vacation leave create  close up request", async () => {
  const validator = new LeaveRequestValidator();
  const result = validator.validateVacationAdvance(
    "vacation",
    "2026-12-30",
    "2026-12-28",
  );

  assert.strictEqual(result.status, false);
  assert.strictEqual(result.message, "Please give 3 days' notice for leave.");
});

function createNotificationTestData() {
  const request = {
    id: 10,
    employee_id: 5,
    leave_type: "personal",
    total_days: 3,
    reason: "Family",
    start_date: "2026-12-29",
    end_date: "2026-12-31",
    status: "PENDING",
  };

  const balance = { quota: 10, used: 2 };

  const notifications = [];
  const requestRepository = createRequestRepository(request);
  const balanceRepository = {
    async findBalance(userId, leaveType) {
      if (userId === request.employee_id && leaveType === request.leave_type) {
        return balance;
      }
      return null;
    },

    async deductQuota(userId, leaveType, totalDays) {
      const employeeBalance = await this.findBalance(userId, leaveType);
      if (!employeeBalance) {
        return null;
      }
      employeeBalance.used += totalDays;
      return employeeBalance;
    },
  };

  const notifier = {
    async sendNotification(data) {
      notifications.push(data);
    },
  };
  const notificationConfig = {
    leaveNotificationConfig: { channels: ["email"], fallback: "sms" },
  };
  const requestService = new LeaveRequestService(
    notifier,
    notificationConfig,
    requestRepository,
    new LeaveBalanceService(balanceRepository),
  );

  return { request, requestService, notifications };
}

test("Notify user when  leave request is approved", async () => {
  const { request, requestService, notifications } =
    createNotificationTestData();

  await requestService.approveRequest(request.id);

  assert.strictEqual(request.status, "APPROVED");
  assert.strictEqual(notifications[0].userId, request.employee_id);
  assert.strictEqual(
    notifications[0].message,
    "Your leave request has been approved.",
  );
});

test("Notify user when  leave request is rejected", async () => {
  const { request, requestService, notifications } =
    createNotificationTestData();

  await requestService.RejectRequest(request.id);

  assert.strictEqual(request.status, "REJECTED");
  assert.strictEqual(notifications[0].userId, request.employee_id);
  assert.strictEqual(
    notifications[0].message,
    "Your leave request has been Rejected.",
  );
});
