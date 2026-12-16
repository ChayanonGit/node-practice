const express = require('express');
const router = express.Router();
const controller  = require('../controller/controller');
const userController = require('../controller/userController');
const stockController = require('../controller/stockController');
const { LeaveBalanceController } = require('../controller/leaveBalanceController');

// const walletController = require('./walletController');
// router.get("/get", (req, res) => {
//   res.send("GET : Hello, Express!");
// });

//CRUD
router.get("/get",controller.get);
router.get("/product", controller.productList);
router.get("/product/:id", controller.getProduct);
router.post("/add-products", controller.addProducts);
router.put("/edit/:id", controller.editProduct);
router.delete("/delete/:id", controller.deleteProducts);

//Search Engine
router.get("/products",controller.searchProducts);


//User Route
router.get("/users" ,userController.getUsers);
router.post("/add-users" ,userController.addUsers);
router.get("/users/:id" ,userController.findUsers);
router.put("/edit-users/:id", userController.editUser);
router.delete("/deleteUser/:id", userController.deleteUsers);


// stock
router.post("/products/:id/stock/in", stockController.addStock);



//leave management system
router.post("/leave-balance" ,LeaveBalanceController)


//wallet
// router.post("/wallet/create" ,walletController.addAccount);







module.exports = router; //ready to export
