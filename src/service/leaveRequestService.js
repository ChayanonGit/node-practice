const { LeaveRequestValidator } = require("../class/leaveRequestsValidator");
const { LeaveBalanceService } = require("./leaveBalanceService");
const { LeaveRequest } = require("../class/leaveRequest");
const { ref } = require("node:process");
class LeaveRequestService {
  constructor(pool) {
    this.pool = pool;
    this.validate = new LeaveRequestValidator();
    this.checkBalance = new LeaveBalanceService(pool);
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

    //insert to db
    const result = await this.pool.query(
      "INSERT INTO leave_requests (employee_id,leave_type,total_days,reason,status,start_date,end_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [
        leaveRequests.userId,
        leaveRequests.leaveType,
        leaveRequests.totalDays,
        leaveRequests.reason,
        leaveRequests.status,
        leaveRequests.startDate,
        leaveRequests.endDate,
      ],
    );

    return result.rows;
  }

  async getData(id) {
    //query from leave_requests in db
    const result = await this.pool.query(
      "SELECT * FROM leave_requests WHERE employee_id = $1 ",
      [id],
    );
    return result.rows;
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
    leaveRequest.cancel();
    const year = new Date(leaveRequest.startDate).getFullYear();
    const refundquota = await this.checkBalance.refundQuota(
      leaveRequest.userId,
      leaveRequest.leaveType,
      leaveRequest.totalDays,
      year,
    );
    if(!refundquota.status){
      return {
        message: "Refund not success",
        status : false 
      }
    }
    const update = await this.pool.query(
      "UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *",
      [leaveRequest.status, id],
    );

    return update.rows;
  }
}
module.exports = { LeaveRequestService };
