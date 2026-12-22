const { AppError } = require("../src/errors/appError");
const errorMiddleware = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
    });
  }

  console.error(err);

  return res.status(500).json({
    message: "Server Error",
  });
};
module.exports = {
  errorMiddleware,
};
