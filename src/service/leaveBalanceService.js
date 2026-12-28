const { LeaveBalance } = require("../class/leaveBalance");
const { AppError } = require("../errors/appError");
class LeaveBalanceService {
  constructor(balanceRepository) {
    this.balanceRepository = balanceRepository;
  }

  async insertQuota(data) {
    const value = [];

    for (const leaveType in data.quotas) {
      const totalQuota = data.quotas[leaveType];
      const balance = new LeaveBalance(
        data.userId,
        leaveType,
        data.year,
        totalQuota,
      );

      value.push(
        balance.userId,
        balance.leaveType,
        balance.year,
        balance.quota,
      );
    }

    const balanceCreate = await this.balanceRepository.create(value);

    return balanceCreate;
  }

  async getData(id) {
    const balanceGetdata = await this.balanceRepository.getBalance(id);

    return balanceGetdata;
  }

  async checkQuota(leaveType, days, userId, pendingDays = 0) {
    const balance = await this.balanceRepository.findBalance(userId, leaveType);
    if (!balance) {
      throw new AppError("Not found", 404, "NOT_FOUND");
    }
    const remaining = balance.quota - balance.used - pendingDays;
    if (remaining >= days) {
      return {
        message: "Have Quota",
        status: true,
      };
    } else {
      throw new AppError("Quota not enough", 409, "NOT_ENOUGH_QUOTA");
    }
  }

  async checkType(leaveType, userId) {
    const checktype = await this.balanceRepository.findType(userId, leaveType);
    if (!checktype) {
      throw new AppError("Not found", 404, "NOT_FOUND");
    }

    return {
      message: "type correct",
      status: true,
    };
  }

  async deductQuota(userId, leaveType, totalDays) {
    await this.checkQuota(leaveType, totalDays, userId);

    const balance = await this.balanceRepository.deductQuota(
      userId,
      leaveType,
      totalDays,
    );

    if (!balance) {
      throw new AppError(
        "Unable to deduct quota",
        409,
        "QUOTA_DEDUCTION_CONFLICT",
      );
    }
    return {
      status: true,
      message: "Deduct quota success",
      data: balance,
    };
  }

  async refundQuota(userId, leaveType, totalDays, year) {
    const balance = await this.balanceRepository.findBalanceByYear(
      userId,
      leaveType,
      year,
    );
    if (!balance) {
      throw new AppError("Not found", 404, "NOT_FOUND");
    }
    if (balance.used >= totalDays) {
      const refundedBalance = await this.balanceRepository.refundQuota(
        userId,
        leaveType,
        totalDays,
        year,
      );
      if (!refundedBalance) {
        throw new AppError("Not found", 404, "NOT_FOUND");
      }
      return {
        status: true,
        message: "Refund quota success",
        data: refundedBalance,
      };
    } else {
      throw new AppError(
        "Refund exceeds used leave days",
        409,
        "INVALID_QUOTA_REFUND",
      );
    }
  }
}

module.exports = { LeaveBalanceService };
