// custom middleware
const requestLogger = (req, res, next) => {
  console.log("Method", req.method);
  console.log("URL", req.url);
  console.log("API Request Started");

  next();
};
// const checkMethod = (req, res, next) => {
//   console.log("Method", req.method);
//   if (req.method === "GET") {
//     console.log("Correct Method");
//     return next();
//   } else {
//     console.log("Method Not Allowed");
//     res.status(403).json({
//       message: "Method Not Allowed",
//     });
//   }
// };

module.exports = {
    requestLogger,
    // checkMethod
};