class LeaveBalance {
  constructor(userId, leaveType, year, quota) {
    this.userId = userId;
    this.leaveType = leaveType;
    this.year = year;
    this.quota = quota;
    this.used = 0;
  }
}

module.exports = { LeaveBalance };
