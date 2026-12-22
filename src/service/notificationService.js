class NotificationService {
  constructor(notificationRepository, notifiers) {
    this.notificationRepository = notificationRepository;
    this.notifiers = notifiers;
  }

  async sendNotification(data) {
    const user = await this.notificationRepository.findRecipientById(data.userId);

    if (!user) {
      return "User ID incorrect";
    }

    const notificationResults = [];

    for (const channel of data.channels) {
      const results = this.sendThroughChannel(
        channel,
        user,
        data.message,
      );

      if (results.status === false) {
        const fallback = this.sendThroughChannel(
          data.fallback,
          user,
          data.message,
        );
        if (fallback.status === true) {
          console.log("Fallback success");
        } else {
          console.log("Fallback failed");
        }
        notificationResults.push(fallback);
      } else {
        notificationResults.push(results);
      }
    }
    return notificationResults;
  }
  sendThroughChannel(channel, user, message) {
    const to = this.getRecipient(channel, user);
    const selectedNotifier = this.notifiers[channel];
    if (selectedNotifier) {
      const results = selectedNotifier.send(to, message);
      if (results.status === true) {
        return results;
      } else {
        return results;
      }
    } else {
      return {
        status: false,
        message: `Unknown channel: ${channel}`,
      };
    }
  }
  getRecipient(channel, user) {
    if (channel === "email") {
      return user.email;
    } else if (channel === "sms") {
      return user.phone;
    } else if (channel === "line") {
      return user.line_user_id;
    }
  }
}

module.exports = { NotificationService };
