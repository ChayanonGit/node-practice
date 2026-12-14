const Notifier = require('./notifier');
class SmsNotifier extends Notifier {
  send(to, message) {
    console.log(`Send SMS to ${to}: ${message}`);
            return {
            message : message,
            to : to,
            status : true,
            app : "SMS",
        }
  }

}
module.exports = SmsNotifier;