const { Result } = require("pg");
const pool = require("../../config/db");
const  product_class = require ("../products");
// const { search } = require("./route");
// const { productList } = require("./controller");

// const errorStatus = (msg, status, data) => {
//   if (status) {
//     return {
//       message: msg,
//       status: status,
//       data: data,
//     };
//   }
// };

const getService = (req, res) => {
  //5-10 => checkData() => ~6  '09' '06' '08'
  //11-25 => insertDAta() => ~15
  return "GET";
};

const getProductList = async () => {
  const products = await pool.query("select * from products");

  const result = products.rows.map(row=>{
    return new product_class(
      row.id,
      row.name,
      row.price
    )
  })
  return result;
};

const getProduct = async (productId) => {
  const products = await pool.query("select * from products where id = $1", [
    productId,
  ]);
  if (products.rows.length === 0) {
    throw new Error("Product Not Found");
  }
  return products.rows[0];
};

const addProducts = async (name, price) => {
  const addProducts = await pool.query(
    "INSERT INTO products (name, price) VALUES ($1,$2) RETURNING *",
    [name, price],
  );

  return addProducts.rows[0];
};

const editProduct = async (data, productId) => {
  const { name, price } = data;

  
  const updateProduct = await pool.query(
    "update products set name = $1 , price = $2 where id =$3 RETURNING *",
    [name, price, productId],
  );



  if (updateProduct.rows.length === 0) {
    throw new Error("Product Not Found");
  }

  return updateProduct.rows[0];
};

const deleteProducts = async (productId) => {
  const deleteProduct = await pool.query(
    "delete from products where id =$1 RETURNING *",
    [productId],
  );
  if (deleteProduct.rows.length === 0) {
    throw new Error("Product Not Found");
  }
  return deleteProduct.rows[0];
};

const searchProducts = async (search, min, max) => {
  const conditions = [];
  const value = [];
  if (search) {
    value.push(`%${search}%`);
    conditions.push(`name ILIKE $${value.length}`);
  }
  if(min) {
    value.push(min);
    conditions.push(`price >=  $${value.length}`);
  }
  if(max) {
    value.push(max);
    conditions.push(`price <=  $${value.length}`);
  }
  return {conditions , value};
//   const searchProducts = await pool.query(
//     "select * from products where name LIKE $1",
//     [`%{search}%`],
//   );
};

module.exports = {
  getService,
  getProductList,
  getProduct,
  addProducts,
  editProduct,
  deleteProducts,
  searchProducts,
};
