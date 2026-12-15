class LeaveBalanceService {
  constructor(pool) {
    this.pool = pool;
  }

  async insertQuota(data) {
    const sickBalance = new LeaveBalance(
        data.usersId,
        "sick",
        data.year,
        data.quota.sick,
    )
    const businessBalance = new LeaveBalance(
        data.usersId,
        "sick",
        data.year,
        data.quota.sick,
    )
  }
}
