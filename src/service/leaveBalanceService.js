const { LeaveBalance } = require("../class/leaveBalance");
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

  async getData(id) {
    const result = await this.pool.query(
      "SELECT * FROM leave_balances WHERE employee_id = $1 ",
      [id],
    );
    return result.rows;
  }

  async checkQuota(leaveType, days, userId) {
    const result = await this.pool.query(
      "SELECT leave_type,quota,used FROM leave_balances where employee_id = $1 AND leave_type = $2",
      [userId, leaveType],
    );
    if (result.rows.length === 0) {
      return {
        message: "Not Found",
        status: false,
      };
    }
    const remaining = result.rows[0].quota - result.rows[0].used;
    if (remaining >= days) {
      return {
        message: "Have Quota",
        status: true,
      };
    } else {
      return {
        message: "Quota not enough",
        status: false,
      };
    }
  }

  async checkType(leaveType, userId) {
    const result = await this.pool.query(
      "SELECT leave_type FROM leave_balances where employee_id = $1 AND leave_type = $2 ",
      [userId, leaveType],
    );
    if (result.rows.length === 0) {
      return {
        message: "Not Found",
        status: false,
      };
    }

    return {
      message: "type correct",
      status: true,
    };
  }

  async deductQuota(userId, leaveType, totalDays) {
    const checkquota = await this.checkQuota(leaveType, totalDays, userId);
    if (!checkquota.status) {
      return {
        message: checkquota.message,
        status: false,
      };
    }

    const result = await this.pool.query(
      "UPDATE leave_balances SET used = used +$1 WHERE employee_id = $2 AND leave_type = $3 AND quota - used >= $1 RETURNING *",
      [totalDays, userId, leaveType],
    );

    if (result.rows.length === 0) {
      return {
        message: "Not Found",
        status: false,
      };
    }
    return {
      status: true,
      message: "Deduct quota success",
      data: result.rows[0],
    };
  }
  async refundQuota(userId, leaveType, totalDays, year) {
    const result = await this.pool.query(
      "SELECT leave_type,quota,used,year  FROM leave_balances where employee_id = $1 AND leave_type = $2 AND year = $3",
      [userId, leaveType, year],
    );
    if (result.rows.length === 0) {
      return {
        message: "Not Found",
        status: false,
        data: year,
      };
    }
    if (result.rows[0].used >= totalDays) {
      const updateResult = await this.pool.query(
        "UPDATE leave_balances SET USED = used - $1 WHERE employee_id = $2 AND leave_type = $3 AND year = $4 RETURNING *",
        [totalDays, userId, leaveType, year],
      );
      if (updateResult.rows.length === 0) {
        return {
          message: "Not Found",
          status: false,
        };
      }
      return {
        status: true,
        message: "Refund quota success",
        data: updateResult.rows[0],
      };
    } else {
      return {
        status: false,
      };
    }
  }
}

module.exports = { LeaveBalanceService };
