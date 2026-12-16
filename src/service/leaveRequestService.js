const { LeaveRequest } = require("../class/leaveRequest");

class LeaveRequestService {
  constructor(pool) {
    this.pool = pool;
  }

  async insertData(data) {
    const leaveRequests = new LeaveRequest(
      data.userId,
      data.leaveType,
      data.days,
      data.reason,
    );

    const result = await this.pool.query(
      "INSERT INTO leave_requests (employee_id,leave_type,total_days,reason,status) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [
        leaveRequests.userId,
        leaveRequests.leaveType,
        leaveRequests.totalDays,
        leaveRequests.reason,
        leaveRequests.status,
      ],
    );

    return result.rows;
  }
}
module.exports = { LeaveRequestService };
