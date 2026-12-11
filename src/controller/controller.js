// recive req , response
const service = require("../service/service");
const product_class = require("../products");

const get = (req, res) => {
  const serviceResult = service.getService();
  console.log("serviceResult : ", serviceResult);

  res.send(`${serviceResult} : Hello, Express!`);
};

const productList = async (req, res, next) => {
  try {
    const productList = await service.getProductList();

    console.log(productList);

    res.send(productList);
  } catch (error) {
    next(error);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const product = await service.getProduct(productId);
    console.log(product);
    res.send(product);
  } catch (error) {
    next(error);
  }
};

const addProducts = async (req, res, next) => {

  try {
    const { name , price } = req.body;

    if (typeof name !== "string" || name.trim() === "") {
      return res.status(422).json({
        message: "Please fill product name",
      });
    }
    if (!Number.isFinite(price)) {
      return res.status(422).json({
        message: "Please fill only number",
      });
    }

    const data = await service.addProducts(name, price);
    res.status(201).json({
      message: "Add Product Success",
      Data: data,
    });
  } catch (error) {
    next(error);
  }
};

const editProduct = async (req, res, next) => {
  try {
    const data = req.body;
    const productId = parseInt(req.params.id);

    // console.log(productId);
    const result = await service.editProduct(data, productId);

    res.status(200).json({
      message: "Add Product Success",
      Data: result,
    });
  } catch (error) {
    next(error);
  }
};

const deleteProducts = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);

    const result = await service.deleteProducts(productId);

    res.status(200).json({
      message: "Delete Success",
      Data: result,
    });
  } catch (error) {
    next(error);
  }
};

const searchProducts = async (req, res, next) => {
  try {
    const { search, minPrice, maxPrice } = req.query;

    const result = await service.searchProducts(search,minPrice,maxPrice);
    return console.log(result);
    res.status(200),json({
        Data:result,
    })
  } catch (error) {
    next(error);
  }
};

module.exports = {
  get: get,
  productList,
  getProduct,
  addProducts,
  editProduct,
  deleteProducts,
  searchProducts
};
