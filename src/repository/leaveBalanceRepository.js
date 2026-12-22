class leaveBalanceRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async create(value) {
    const result = await this.pool.query(
      "INSERT INTO leave_balances (employee_id,leave_type,year,quota) VALUES ($1,$2,$3,$4) , ($5,$6,$7,$8) , ($9,$10,$11,$12) RETURNING *",
      value,
    );

    return result.rows;
  }

  async getBalance(id) {
    const result = await this.pool.query(
      "SELECT * FROM leave_balances WHERE employee_id = $1 ",
      [id],
    );
    return result.rows;
  }

  async findBalance(userId, leaveType) {
    const result = await this.pool.query(
      "SELECT leave_type,quota,used FROM leave_balances where employee_id = $1 AND leave_type = $2",
      [userId, leaveType],
    );
    return result.rows[0];
  }

  async findType(userId, leaveType) {
    const result = await this.pool.query(
      "SELECT leave_type FROM leave_balances where employee_id = $1 AND leave_type = $2 ",
      [userId, leaveType],
    );
    return result.rows[0];
  }

  async deductQuota(userId, leaveType, totalDays) {
    const result = await this.pool.query(
      "UPDATE leave_balances SET used = used +$1 WHERE employee_id = $2 AND leave_type = $3 AND quota - used >= $1 RETURNING *",
      [totalDays, userId, leaveType],
    );

    return result.rows[0];
  }

  async findBalanceByYear(userId, leaveType, year) {
    const result = await this.pool.query(
      "SELECT leave_type,quota,used,year FROM leave_balances WHERE employee_id = $1 AND leave_type = $2 AND year = $3",
      [userId, leaveType, year],
    );

    return result.rows[0];
  }

  async refundQuota(userId, leaveType, totalDays, year) {
    const result = await this.pool.query(
      "UPDATE leave_balances SET used = used - $1 WHERE employee_id = $2 AND leave_type = $3 AND year = $4 RETURNING *",
      [totalDays, userId, leaveType, year],
    );

    return result.rows[0];
  }
}

module.exports = { leaveBalanceRepository };
