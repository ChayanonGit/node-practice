const EmailNotifier = require("../notifiers/emailNotifier");
const SmsNotifier = require("../notifiers/smsNotifier");
const LineNotifier = require("../notifiers/lineNotifier");

const notifiers = {
  email: new EmailNotifier(),
  sms: new SmsNotifier(),
  line: new LineNotifier(),
};

const leaveNotificationConfig = {
  channels: ["email"],
  fallback: "sms",
};

module.exports = { notifiers, leaveNotificationConfig };

