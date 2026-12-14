const Notifier = require("./notifier");
class LineNotifier extends Notifier {
  send(to, message) {
    console.log(`Send LINE to ${to} : ${message}`);
    return {
      message: message,
      to: to,
      status: false,
      app: "LINE",
    };
  }
}
module.exports = LineNotifier;
