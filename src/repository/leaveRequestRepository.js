class leaveRequestRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create(leaveRequest) {
    const result = await this.pool.query(
      "INSERT INTO leave_requests (employee_id,leave_type,total_days,reason,status,start_date,end_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [
        leaveRequest.userId,
        leaveRequest.leaveType,
        leaveRequest.totalDays,
        leaveRequest.reason,
        leaveRequest.status,
        leaveRequest.startDate,
        leaveRequest.endDate,
      ],
    );

    return result.rows;
  }

  async findByEmployeeId(userId) {
    const result = await this.pool.query(
      "SELECT * FROM leave_requests WHERE employee_id = $1 ",
      [userId],
    );

    return result.rows;
  }
}
module.exports = {leaveRequestRepository};
