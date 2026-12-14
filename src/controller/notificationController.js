const createNotificationController = (notificationService) => {
  const createNotification = async (req, res) => {
    const data = req.body;
    await notificationService.sendNotification(data);
    res.json({
      message: "Notification sent",
      data: data,
    });
  };
  return { createNotification };
};



module.exports  = {createNotificationController};
