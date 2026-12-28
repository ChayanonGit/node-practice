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

    return result.rows[0];
  }

  async findByEmployeeId(userId) {
    const result = await this.pool.query(
      "SELECT * FROM leave_requests WHERE employee_id = $1 ",
      [userId],
    );

    return result.rows;
  }

  async findRequest(id) {
    const result = await this.pool.query(
      "SELECT employee_id, leave_Type, total_days, reason, start_date, end_date , status from leave_requests where id = $1",
      [id],
    );

    return result.rows[0];
  }

  async updateStatus(status, id) {
    const update = await this.pool.query(
      "UPDATE leave_requests SET status = $1 WHERE id = $2 RETURNING *",
      [status, id],
    );
    return update;
  }

  async sumTotalDays(userId, leaveType, status) {
    const sum = await this.pool.query(
      "select COALESCE(SUM(total_days), 0) AS pending_days from leave_requests where employee_id = $1 AND leave_type = $2 AND status =$3",
      [userId, leaveType, status],
    );
    return Number(sum.rows[0].pending_days);
  }
}
module.exports = { leaveRequestRepository };
