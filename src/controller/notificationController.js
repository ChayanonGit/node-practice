const createNotificationController = (notificationService) => {
  const createNotification = async (req, res) => {
    const data = req.body;
    const results = await notificationService.sendNotification(data);
    res.json({
      message: "Notification sent",
      data: results,
    });
  };
  return { createNotification };
};

module.exports = { createNotificationController };