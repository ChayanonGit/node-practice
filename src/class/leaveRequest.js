class LeaveRequest {
    constructor(userId,leaveType,totalDays,reason,status){
        this.userId = userId;
        this.leaveType = leaveType;
        this.totalDays = totalDays;
        this.reason = reason;
        this.status = "DRAFT";
    }

}
module.exports = { LeaveRequest};