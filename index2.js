const express = require("express");
require("dotenv").config();
const pool = require("./config/db");
const app = express();
const port = process.env.PORT || 3000;

// middleware
const {
  requestLogger,
  // checkMethod,
} = require("./middleware/requestMiddleware");
const { errorMiddleware } = require("./middleware/errorMiddleware");

app.use(express.json());
app.use(requestLogger);
// app.use(checkMethod);

// let products = [
//   { id: 1, name: "Keyboard", price: 500 },
//   { id: 2, name: "Mouse", price: 200 },
//   { id: 3, name: "Monitor", price: 3000 },
// ];

// GET route
app.get("/", (req, res) => {
  res.send("Hello, Express!");
});

app.get("/send-code/:id", (req, res) => {
  const code = req.params.id;
  // console.log(code);
  res.send(code);
});

// app.get("/product", async (req, res, next) => {

// });

app.get("/product/:id", async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const products = await pool.query("select * from products");
    for (let i = 0; i < products.rows.length; i++) {
      if (productId === products.rows[i].id) {
        return res.send(products.rows[i]);
      }
    }
    return res.status(404).json({
      message: "Product Not Found",
    });
  } catch (error) {
    next(error);
  }
});

// app.post("/add-product", (req, res) => {
//   const addProduct = req.body;
//   console.log("BODY:", req.body);
//   console.log("ADD PRODUCT:", addProduct);

//   products.push(addProduct);

//   res.status(201).json({
//     message: "Add Product Success",
//     data: addProduct,
//   });
// });

app.post("/add-product", await a() );

const a = async (req, res, next) => {
  try {
    const addProduct = req.body;
    const name = addProduct.name;
    const price = addProduct.price;
    if (!addProduct.name) {
      return res.status(422).json({
        message: "Please fill product name",
      });
    }
    if (typeof name !== "string" || name.trim() === "") {
      return res.status(422).json({
        message: "Please fill product name",
      });
    }
    if (!Number.isFinite(addProduct.price)) {
      return res.status(422).json({
        message: "Please fill only number",
      });
    }
    if (addProduct.price <= 0) {
      return res.status(422).json({
        message: "Price should be more than zero",
      });
    }
    const addProducts = await pool.query(
      "INSERT INTO products (name, price) VALUES ($1,$2) RETURNING *",
      [name, price],
    );

    res.status(200).json({
      message: "Add Product Success",
      data: addProducts.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

app.put("/edit-product/:id", async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const editProduct = req.body;

    // return console.log(findProducts.rows);
    const name = editProduct.name;
    const price = editProduct.price;

    if (!Number.isInteger(productId)) {
      return res.status(400).json({
        message: "Please fill only number",
      });
    }
    const updateProduct = await pool.query(
      "update products set name = $1 , price = $2 where id =$3 RETURNING *",
      [name, price, productId],
    );

    if (updateProduct.rows.length > 0) {
      return res.status(200).json({
        message: "Edit Product Success",
        data: updateProduct.rows[0],
      });
    } else {
      return res.status(404).json({
        message: "Product Not Found",
      });
    }
  } catch (error) {
    next(error);
  }
});

app.delete("/delete/:id", async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id);
    const deleteProduct = await pool.query(
      "delete from products where id =$1 RETURNING *",
      [productId],
    );
    if (deleteProduct.rows.length > 0) {
      res.status(200).json({
        message: "Delete Product Success",
        data: deleteProduct.rows[0],
      });
    } else {
      res.status(404).json({
        message: "Product Not Found",
      });
    }
  } catch (error) {
    next(error);
  }
});

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
app.use(errorMiddleware);
