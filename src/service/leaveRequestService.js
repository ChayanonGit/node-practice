const { LeaveRequestValidator } = require("../class/leaveRequestsValidator");
const { LeaveBalanceService } = require("./leaveBalanceService");
const { LeaveRequest } = require("../class/leaveRequest");
const { ref } = require("node:process");
class LeaveRequestService {
  constructor(pool, notifier, notificationConfig, leaveRequestRepository) {
    this.pool = pool;
    this.validate = new LeaveRequestValidator();
    this.checkBalance = new LeaveBalanceService(pool);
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
      throw new Error(valitDays.message);
    }
    if (!valttMedCert.status) {
      throw new Error(valttMedCert.message);
    }
    if (!validVacationAdvance.status) {
      throw new Error(validVacationAdvance.message);
    }

    //send to check quota / check type  class leaveBalanceService
    const checkQuota = await this.checkBalance.checkQuota(
      data.leaveType,
      data.days,
      data.userId,
    );
    const checkType = await this.checkBalance.checkType(
      data.leaveType,
      data.userId,
    );

    if (!checkType.status) {
      throw new Error(checkType.message);
    }

    if (!checkQuota.status) {
      throw new Error(checkQuota.message);
    }

    const requests = await this.leaveRequestRepository.create(leaveRequests);
    return requests;
  }

  async getData(id) {
    const requests = await this.leaveRequestRepository.findByEmployeeId(id);
    return requests;
  }

  async submitRequest(id) {
    const result = await this.pool.query(
      "SELECT employee_id, leave_Type, total_days, reason, start_date, end_date , status from leave_requests where id = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return {
        message: "not found",
      };
    }
    const leaveRequest = new LeaveRequest(
      result.rows[0].employee_id,
      result.rows[0].leave_type,
      result.rows[0].total_days,
      result.rows[0].reason,
      result.rows[0].start_date,
      result.rows[0].end_date,
      result.rows[0].status,
    );
    leaveRequest.submit();

    const update = await this.pool.query(
      "UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *",
      [leaveRequest.status, id],
    );

    return update.rows;
  }

  async approveRequest(id) {
    const result = await this.pool.query(
      "SELECT employee_id, leave_Type, total_days, reason, start_date, end_date , status from leave_requests where id = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return {
        message: "not found",
      };
    }
    const leaveRequest = new LeaveRequest(
      result.rows[0].employee_id,
      result.rows[0].leave_type,
      result.rows[0].total_days,
      result.rows[0].reason,
      result.rows[0].start_date,
      result.rows[0].end_date,
      result.rows[0].status,
    );
    leaveRequest.approve();

    const data = await this.checkBalance.deductQuota(
      leaveRequest.userId,
      leaveRequest.leaveType,
      leaveRequest.totalDays,
    );
    if (!data.status) {
      throw new Error(data.message);
    }
    const update = await this.pool.query(
      "UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *",
      [leaveRequest.status, id],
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
    const result = await this.pool.query(
      "SELECT employee_id, leave_Type, total_days, reason, start_date, end_date , status from leave_requests where id = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return {
        message: "not found",
      };
    }
    const leaveRequest = new LeaveRequest(
      result.rows[0].employee_id,
      result.rows[0].leave_type,
      result.rows[0].total_days,
      result.rows[0].reason,
      result.rows[0].start_date,
      result.rows[0].end_date,
      result.rows[0].status,
    );
    leaveRequest.reject();

    const update = await this.pool.query(
      "UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *",
      [leaveRequest.status, id],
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
    const result = await this.pool.query(
      "SELECT employee_id, leave_Type, total_days, reason, start_date, end_date , status from leave_requests where id = $1",
      [id],
    );
    if (result.rows.length === 0) {
      return {
        message: "not found",
      };
    }
    const leaveRequest = new LeaveRequest(
      result.rows[0].employee_id,
      result.rows[0].leave_type,
      result.rows[0].total_days,
      result.rows[0].reason,
      result.rows[0].start_date,
      result.rows[0].end_date,
      result.rows[0].status,
    );
    const previousStatus = leaveRequest.status;
    leaveRequest.cancel();
    if (previousStatus === "APPROVED") {
      const year = new Date(leaveRequest.startDate).getFullYear();
      const refundquota = await this.checkBalance.refundQuota(
        leaveRequest.userId,
        leaveRequest.leaveType,
        leaveRequest.totalDays,
        year,
      );
      if (!refundquota.status) {
        return {
          message: refundquota.message,
          status: false,
          data: refundquota.data,
        };
      }
    }
    const update = await this.pool.query(
      "UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *",
      [leaveRequest.status, id],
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
