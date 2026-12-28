const { LeaveRequestValidator } = require("../class/leaveRequestsValidator");
const { LeaveRequest } = require("../class/leaveRequest");
const { AppError } = require("../errors/appError");

class LeaveRequestService {
  constructor(
    notifier,
    notificationConfig,
    leaveRequestRepository,
    leaveBalanceService,
  ) {
    this.validate = new LeaveRequestValidator();
    this.checkBalance = leaveBalanceService;
    this.notifier = notifier;
    this.notificationConfig = notificationConfig;
    this.leaveRequestRepository = leaveRequestRepository;
  }

  async insertData(data) {
    //create leaveRequests
    const leaveRequests = new LeaveRequest(
      data.userId,
      data.leaveType,
      data.days,
      data.reason,
      data.startDate,
      data.endDate,
    );

    const requestDate = new Date();
    //send to validate Rule class leaveRequsetValidate
    const valitDays = this.validate.validateDays(data.days);
    const valttMedCert = this.validate.validateMedCert(
      data.leaveType,
      data.days,
      data.cert,
    );
    const validVacationAdvance = this.validate.validateVacationAdvance(
      data.leaveType,
      data.startDate,
      requestDate,
    );

    if (!valitDays.status) {
      throw new AppError(valitDays.message, 400);
    }
    if (!valttMedCert.status) {
      throw new AppError(valttMedCert.message, 400);
    }
    if (!validVacationAdvance.status) {
      throw new AppError(validVacationAdvance.message, 400);
    }

    //send to check quota / check type  class leaveBalanceService
    await this.checkBalance.checkQuota(data.leaveType, data.days, data.userId);
    await this.checkBalance.checkType(data.leaveType, data.userId);

    const requests = await this.leaveRequestRepository.create(leaveRequests);
    return requests;
  }

  async getData(id) {
    const requests = await this.leaveRequestRepository.findByEmployeeId(id);
    if (requests.length === 0) {
      throw new AppError("Requests not found", 404, "REQUEST_NOT_FOUND");
    }
    return requests;
  }

  async submitRequest(id) {
    const requests = await this.leaveRequestRepository.findRequest(id);
    if (!requests) {
      throw new AppError(
        "Leave requests not found",
        404,
        "LEAVE_REQUEST_NOT_FOUND",
      );
    }
    const leaveRequest = new LeaveRequest(
      requests.employee_id,
      requests.leave_type,
      requests.total_days,
      requests.reason,
      requests.start_date,
      requests.end_date,
      requests.status,
    );
    leaveRequest.submit();
    const pendingDays = await this.leaveRequestRepository.sumTotalDays(
      leaveRequest.userId,
      leaveRequest.leaveType,
      leaveRequest.status,
    );

    await this.checkBalance.checkQuota(
      leaveRequest.leaveType,
      leaveRequest.totalDays,
      leaveRequest.userId,
      pendingDays,
    );
    const update = await this.leaveRequestRepository.updateStatus(
      leaveRequest.status,
      id,
    );

    return update.rows;
  }

  async approveRequest(id) {
    const requests = await this.leaveRequestRepository.findRequest(id);
    if (!requests) {
      throw new AppError(
        "Leave requests not found",
        404,
        "LEAVE_REQUEST_NOT_FOUND",
      );
    }
    const leaveRequest = new LeaveRequest(
      requests.employee_id,
      requests.leave_type,
      requests.total_days,
      requests.reason,
      requests.start_date,
      requests.end_date,
      requests.status,
    );
    leaveRequest.approve();

    await this.checkBalance.deductQuota(
      leaveRequest.userId,
      leaveRequest.leaveType,
      leaveRequest.totalDays,
    );

    const update = await this.leaveRequestRepository.updateStatus(
      leaveRequest.status,
      id,
    );
    const notificationData = {
      userId: leaveRequest.userId,
      channels: this.notificationConfig.leaveNotificationConfig.channels,
      fallback: this.notificationConfig.leaveNotificationConfig.fallback,
      message: "Your leave request has been approved.",
    };
    try {
      await this.notifier.sendNotification(notificationData);
    } catch (error) {
      console.error("Approval notification failed:", error);
    }

    return update.rows;
  }

  async RejectRequest(id) {
    const requests = await this.leaveRequestRepository.findRequest(id);
    if (!requests) {
      throw new AppError(
        "Leave requests not found",
        404,
        "LEAVE_REQUEST_NOT_FOUND",
      );
    }
    const leaveRequest = new LeaveRequest(
      requests.employee_id,
      requests.leave_type,
      requests.total_days,
      requests.reason,
      requests.start_date,
      requests.end_date,
      requests.status,
    );
    leaveRequest.reject();

    const update = await this.leaveRequestRepository.updateStatus(
      leaveRequest.status,
      id,
    );
    const notificationData = {
      userId: leaveRequest.userId,
      channels: this.notificationConfig.leaveNotificationConfig.channels,
      fallback: this.notificationConfig.leaveNotificationConfig.fallback,
      message: "Your leave request has been Rejected.",
    };

    try {
      await this.notifier.sendNotification(notificationData);
    } catch (error) {
      console.error("Rejection notification failed:", error);
    }
    return update.rows;
  }

  async cancelRequest(id) {
    const requests = await this.leaveRequestRepository.findRequest(id);

    if (!requests) {
      throw new AppError(
        "Leave requests not found",
        404,
        "LEAVE_REQUEST_NOT_FOUND",
      );
    }
    const leaveRequest = new LeaveRequest(
      requests.employee_id,
      requests.leave_type,
      requests.total_days,
      requests.reason,
      requests.start_date,
      requests.end_date,
      requests.status,
    );
    const previousStatus = leaveRequest.status;
    leaveRequest.cancel();
    if (previousStatus === "APPROVED") {
      const year = new Date(leaveRequest.startDate).getFullYear();
      await this.checkBalance.refundQuota(
        leaveRequest.userId,
        leaveRequest.leaveType,
        leaveRequest.totalDays,
        year,
      );
    }

    const update = await this.leaveRequestRepository.updateStatus(
      leaveRequest.status,
      id,
    );

    const notificationData = {
      userId: leaveRequest.userId,
      channels: this.notificationConfig.leaveNotificationConfig.channels,
      fallback: this.notificationConfig.leaveNotificationConfig.fallback,
      message: "Your leave request has been Cancelled.",
    };

    try {
      await this.notifier.sendNotification(notificationData);
    } catch (error) {
      console.error("Cancellation notification failed:", error);
    }

    return update.rows;
  }
}
module.exports = { LeaveRequestService };
