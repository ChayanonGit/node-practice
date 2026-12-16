class LeaveBalanceController {
  constructor(LeaveBalanceService) {
    this.leaveBalanceService = LeaveBalanceService;
    this.insertQuota = this.insertQuota.bind(this);
  }

  async insertQuota(req, res) {
    const result = await this.leaveBalanceService.insertQuota(req.body);
    res.json(result);
  }
}

module.exports = { LeaveBalanceController };
