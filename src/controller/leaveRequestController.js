class LeaveRequestController {
  constructor(leaveServiceController) {
    this.leaveServiceController = leaveServiceController;
    this.insertData = this.insertData.bind(this);
  }

  async insertData(req, res) {
    const result = await this.leaveServiceController.insertData(req.body);
    res.json(result);
  }
}
module.exports = { LeaveRequestController };
