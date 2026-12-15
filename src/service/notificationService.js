class NotificationService {
  constructor(pool, notifiers) {
    this.pool = pool;
    this.notifiers = notifiers;
  }

  async sendNotification(data) {
    const result = await this.pool.query(
      "SELECT id, email, phone, line_user_id FROM users WHERE id = $1",
      [data.userId],
    );

    if (result.rows.length === 0) {
      return "User ID incorrect";
    }

    const notificationResults = [];

    for (const channel of data.channels) {
      const results = this.sendThroughChannel(
        channel,
        result.rows[0],
        data.message,
      );

      if (results.status === false) {
        const fallback = this.sendThroughChannel(
          data.fallback,
          result.rows[0],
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
