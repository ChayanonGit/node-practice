const test = require("node:test");
const assert = require("node:assert/strict");
const { LeaveRequest } = require("../class/leaveRequest");
const { LeaveRequestService } = require("../service/leaveRequestService");
test("Not Enough Quota ", () => {
  const leaverequest = new LeaveRequestService(
    1,
    "personal",
    5,
    "Family",
    "2026-12-25",
    "2026-12-26",
  );
  leaverequest.insertData();
  assert.strictEqual(result.message, "overLimit");
});
