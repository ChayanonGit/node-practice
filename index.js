const express = require("express");
require("dotenv").config();

// const pool = require("./config/db");

const app = express();
const port = process.env.PORT || 3000;
const route = require("./src/route"); 
app.use(express.json());


// route
app.use("/api", route);

// Start server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
