const pool = require("../../config/db");

const getUsers = async () => {
  const users = await pool.query(" select * from users");
  return users.rows;
};

const addUsers = async (data) => {
  const name = data.username;
  const email = data.email;
  const role = data.role;
  const password = data.password;
  const addUser = await pool.query(
    "insert into users(username , password, email , role) values ($1,$2,$3,$4) RETURNING *",
    [name, password, email, role],
  );
  return addUser.rows[0];
};

const findUsers = async (userId) => {
  const findUser = await pool.query("select * from  users where id = $1", [
    userId,
  ]);
  if (findUser.rows.length === 0) {
    throw new Error("User Not Found");
  }

  return findUser.rows[0];
};

const editUser = async (userId, data) => {
  const name = data.username;
  const email = data.email;
  const role = data.role;
  const password = data.password;
  const editUser = await pool.query(
    "update users SET username = $1, password  = $2 ,email =$3,role =$4 where id =$5 RETURNING *",
    [name, password, email, role, userId],
  );
  const check = await pool.query(
    "SELECT email FROM users WHERE email = $1 AND id != $2",
    [email, userId],
  );
  
  if (check.rows[0].email === email) {
    throw new Error("Email already used");
  }
  if (editUser.rows.length === 0) {
    throw new Error("User Not Found");
  }
  return editUser.rows[0];
};

const deleteUsers = async (userId) => {
  const deleteUser = await pool.query(
    "delete from users where id =$1 RETURNING *",
    [userId],
  );
  if (editUser.rows.length === 0) {
    throw new Error("User Not Found");
  }
  return deleteUser.rows[0];
};
module.exports = {
  getUsers,
  addUsers,
  findUsers,
  editUser,
  deleteUsers,
};
