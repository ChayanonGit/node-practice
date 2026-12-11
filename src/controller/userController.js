const userService = require("../service/userService");
const getUsers = async (req, res, next) => {
  const users = await userService.getUsers();
  try {
    res.send(users);
  } catch (error) {
    next(error);
  }
};
const addUsers = async (req, res, next) => {
  try {
    console.log("STEP 1: Controller Started");
    const data = req.body;
    console.log("STEP 2: Request Data", data);
    if (typeof data.username !== "string" || data.username.trim() === "") {
      return res.status(422).json({
        message: "Please fill Username",
      });
    }

    const addUsers = await userService.addUsers(data);
    console.log("STEP 3: Service Result", addUsers);
    res.status(201).json({
      message: "Add Product Success",
      Data: addUsers,
    });
  } catch (error) {
    console.log("STEP ERROR:", error);
    next(error);
  }
};

const findUsers = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    const data = await userService.findUsers(userId);

    console.log(data);

    res.status(201).json({
      Data: data,
    });
  } catch (error) {
    next(error);
  }
};

const editUser = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    const data = req.body;
    const result = await userService.editUser(userId, data);
    console.log(result);
    res.status(200).json({
      message: "Edit Success",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteUsers = async (req, res, next) => {
  try {
    const userId = parseInt(req.params.id);
    const result = await userService.deleteUsers(userId);

    res.status(200).json({
        message : "delete Success",
        data : result
    })

  } catch (error) {
    next(error);
  }
};
module.exports = {
  getUsers,
  addUsers,
  findUsers,
  editUser,
  deleteUsers,
};
