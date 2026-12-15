class LeaveBalance {
  constructor(id, userId, leaveType, year, quota, used) {
    this.id = id;
    this.userId = userId;
    this.leaveType = leaveType;
    this.year = year;
    this.quota = quota;
    this.used = used;
  }
}

module.exports = { LeaveBalance };
