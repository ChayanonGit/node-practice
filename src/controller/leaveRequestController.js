class LeaveRequestController {
  constructor(leaveServiceController) {
    this.leaveServiceController = leaveServiceController;
    this.insertData = this.insertData.bind(this);
    this.getData = this.getData.bind(this);
    this.submitRequest = this.submitRequest.bind(this);
  }

  async insertData(req, res) {
    const result = await this.leaveServiceController.insertData(req.body);
    res.json(result);
  }

  async getData(req, res) {
    // console.log(req);
    const user_id = req.params.id;
    const result = await this.leaveServiceController.getData(user_id);
    res.json(result);
  }

  async submitRequest(req ,res) {
    const reqId = req.params.id;
    const result = await this.leaveServiceController.submitRequest(reqId);
    res.json(result);
  }
}
module.exports = { LeaveRequestController };
