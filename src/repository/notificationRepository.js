class NotificationRepository {
  constructor(pool) {
    this.pool = pool;
  }

  async findRecipientById(userId) {
    const result = await this.pool.query(
      "SELECT id, email, phone, line_user_id FROM users WHERE id = $1",
      [userId],
    );

    return result.rows[0];
  }
}

module.exports = { NotificationRepository };
