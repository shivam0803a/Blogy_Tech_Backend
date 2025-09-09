const express = require("express");
const {
  register,
  login,
  getProfile,
  blockUser,
  unblockUser,
  viewOtherProfile,
  followingUser,
  unFollowingUser,
  forgotPassword,
  resetPassword,
  accountVerificationEmail,
  verifyAccount,
} = require("../../controllers/users/usersController");
//? why curle brace? Becaz object ke andar kaa member chiye toh destructing chiye object naḥi chiye
const isLoggedIn = require("../../middlewares/isLoggedIn");

const usersRouter = express.Router();
//! Register Route
usersRouter.post("/register", register);

//!Login Route
usersRouter.post("/login", login);

//!Profile Route
usersRouter.get("/profile", isLoggedIn, getProfile);

//! Block user Route
usersRouter.put("/block/:userIdToBlock", isLoggedIn, blockUser);

//! UnBlock user
usersRouter.put("/unblock/:userIdToUnblock", isLoggedIn, unblockUser);

//! View another profile user Route
usersRouter.put(
  "/view-other-profile/:userProfileId",
  isLoggedIn,
  viewOtherProfile
);

//! Follow a user Route
usersRouter.put("/following/:userIdToFollow", isLoggedIn, followingUser);

//!Unfollow a user Route
usersRouter.put("/unfollowing/:userIdToUnFollow", isLoggedIn, unFollowingUser);

//!Forgot password route
usersRouter.put("/forgot-password", forgotPassword);

//!Reset password route
usersRouter.put("/reset-password/:resetToken", resetPassword);

//!Send Account Verifiction Email Route
usersRouter.put(
  "/account-verification-email",
  isLoggedIn,
  accountVerificationEmail
);

//!Account T oken Verification
usersRouter.put(
  "/verify-account/:verifyToken",
  isLoggedIn,
  verifyAccount
);

module.exports = usersRouter;
