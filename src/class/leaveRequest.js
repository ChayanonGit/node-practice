class LeaveRequest {
  constructor(
    userId,
    leaveType,
    totalDays,
    reason,
    startDate,
    endDate,
    status = "DRAFT",
  ) {
    this.userId = userId;
    this.leaveType = leaveType;
    this.totalDays = totalDays;
    this.reason = reason;
    this.status = status;
    this.startDate = startDate;
    this.endDate = endDate;
  }

  submit() {
    if (this.status !== "DRAFT") {
      throw new Error("Invalid status");
    }
    const leaveRequest = (this.status = "PENDING");
    return leaveRequest;
  }

  approve() {
    if (this.status != "PENDING") {
      throw new Error("Invalid status");
    }
    const leaveRequest = (this.status = "APPROVED");
    return leaveRequest;
  }

  reject() {
    if (this.status !== "PENDING") {
      throw new Error("Invalid status");
    }
    const leaveRequest = (this.status = "REJECTED");
    return leaveRequest;
  }
  cancel() {
    if (this.status !== "APPROVED") {
      throw new Error("Invalid status");
    }
    const leaveRequest = (this.status = "CANCEL");
    return leaveRequest;
  }
}
module.exports = { LeaveRequest };
