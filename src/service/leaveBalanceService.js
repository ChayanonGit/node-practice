const {LeaveBalance} = require("../class/leaveBalance");
class LeaveBalanceService {
  constructor(pool) {
    this.pool = pool;
  }

  async insertQuota(data) {
    const balances = [];

    for (const leaveType in data.quotas) {
      const totalQuota = data.quotas[leaveType];

      const balance = new LeaveBalance(
        data.userId,
        leaveType,
        data.year,
        totalQuota,
      );

      balances.push(balance);
    }

    const value = [];

    for (const balance of balances) {
      value.push(
        balance.userId,
        balance.leaveType,
        balance.year,
        balance.quota,
      );
    }

    const result = await this.pool.query(
      "INSERT INTO leave_balances (employee_id,leave_type,year,quota) VALUES ($1,$2,$3,$4) , ($5,$6,$7,$8) , ($9,$10,$11,$12) RETURNING *",
      value,
    );

    return result.rows; 
  }

  async getData(id){
    const result = await this.pool.query(
      "SELECT * FROM leave_balances WHERE userId VALUES ($1) ",
      [id],
    )
    return result.rows;
  }
}

module.exports = { LeaveBalanceService };
