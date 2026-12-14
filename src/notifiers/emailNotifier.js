const Notifier = require('./notifier');
class EmailNotifier extends Notifier{
    send(to , message){
        console.log(`Send Email to ${to}: ${message}`)
        return{
            message : message,
            to : to,
            status : true,
            app : "EMAIL",
        }
    }
}
module.exports = EmailNotifier;