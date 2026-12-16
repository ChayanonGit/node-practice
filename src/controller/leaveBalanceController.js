class LeaveBalanceController {
  constructor(LeaveBalanceService) {
    this.leaveBalanceService = LeaveBalanceService;
    this.insertQuota = this.insertQuota.bind(this);
  }

  async insertQuota(req, res) {
    const result = await this.leaveBalanceService.insertQuota(req.body);
    res.json(result);
  }

  async getData(id) {
    const result = await this.leaveBalanceService.getData(id);
    res.json(result);
  }
  async checkQuota(data) {

  }
}

module.exports = { LeaveBalanceController };
