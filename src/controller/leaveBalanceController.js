class LeaveBalanceController {
  constructor(LeaveBalanceService) {
    this.leaveBalanceService = LeaveBalanceService;
    this.insertQuota = this.insertQuota.bind(this);
    this.getData = this.getData.bind(this);
  }

  async insertQuota(req, res) {
    const result = await this.leaveBalanceService.insertQuota(req.body);
    res.json(result);
  }

  async getData(req, res) {
    const user_id = req.params.id;
    const result = await this.leaveBalanceService.getData(user_id);
    res.json(result);
  }
  async checkQuota(data) {}
}

module.exports = { LeaveBalanceController };
