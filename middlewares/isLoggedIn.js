const jwt = require("jsonwebtoken");
const User = require("../models/Users/User");
const isLoggedIn = (req, resp, next) => {
  //!Fetch token from request
  //?do string split() array me return hota hai
  const token = req.headers.authorization?.split(" ")[1];

  //!Verify token
  jwt.verify(token, process.env.JWT_KEY, async (error, decoded) => {
    if (error) {
      const err = new Error(error?.message);
      next(err);
    } else {
      const userId = decoded?.user?.id;
      const user = await User.findById(userId).select(
        "username email role _id"
      );
      req.userAuth = user;
      next();
    }
  });
};
module.exports = isLoggedIn;
