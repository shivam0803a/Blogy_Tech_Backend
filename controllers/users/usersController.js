const User = require("../../models/Users/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../../utils/generateToken");
const asyncHandler = require("express-async-handler");
const sendEmail = require("../../utils/sendEmail");
const crypto = require("crypto");
const sendAccountVerificationEmail = require("../../utils/sendAccountVerificationEmail");

//todo @desc Register new user
//todo @route POST /api/v1/users/register
//todo @access public
exports.register = asyncHandler(async (req, resp, next) => {
  const { username, password, email } = req.body;
  const user = await User.findOne({ username });
  if (user) {
    throw new Error("User Already Existing");
  }
  const newUser = new User({ username, password, email });

  //! Password Hash
  const salt = await bcrypt.genSalt(10);
  newUser.password = await bcrypt.hash(password, salt);

  await newUser.save();
  resp.json({
    status: "Success",
    message: "User registered successfully",

    //!   Here is Optional Chaining
    //!   Agar koi property nahi hai...toh jo undifned pe jo dot(.)lagte hai usse exception se bachne ke liye
    _id: newUser?.id,
    username: newUser?.username,
    email: newUser?.email,
    role: newUser?.role,
  });
});

//todo @desc Login new user
//todo @route POST /api/v1/users/login
//todo @access public
exports.login = asyncHandler(async (req, resp, next) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  //*user object
  if (!user) {
    throw new Error("Invalid credentials");
  }
  let isMatched = await bcrypt.compare(password, user?.password);
  if (!isMatched) {
    throw new Error("Invalid credentials");
  }
  user.lastlogin = new Date();
  await user.save();
  resp.json({
    status: "Success",
    email: user?.email,
    _id: user?._id,
    username: user?.username,
    role: user?.role,
    token: generateToken(user),
  });
});

//todo @desc Profile view
//todo @route GET /api/v1/users/profile/:id
//todo @access private
exports.getProfile = asyncHandler(async (req, resp, next) => {
  const user = await User.findById(req.userAuth.id)
    .populate({
      path: "posts",
      model: "Post",
    })
    .populate({ path: "following", model: "User" })
    .populate({ path: "followers", model: "User" })
    .populate({ path: "blockedUsers", model: "User" })
    .populate({ path: "profileViewers", model: "User" });
  resp.json({
    status: "success",
    message: "Profile fetched",
    user,
  });
});

//todo@desc Block User
//todo@route PUT /api/v1/users/block/userIdToBlock
//todo@access private
exports.blockUser = asyncHandler(async (req, resp, next) => {
  //!Find the userid to be blocked
  const userIdToBlock = req.params.userIdToBlock;

  //!Check whether the user is present in DB or Not
  const userToBlock = await User.findById(userIdToBlock);
  if (!userToBlock) {
    let error = new Error("User to block not found");
    next(error);
    return;
  }

  //!Get the current User id
  const userBlocking = req?.userAuth?._id;

  //!Check if it is Self Blocking
  if (userIdToBlock.toString() === userBlocking.toString()) {
    let error = new Error("Cannot Block Itself");
    next(error);
    return;
  }

  //!Get the current user object from DB
  const currentUser = await User.findById(userBlocking);

  //!Check Whether the userIdToBlock is allready Blocked
  if (currentUser.blockedUsers.includes(userIdToBlock) == true) {
    let error = new Error("This user is allready blocked");
    next(error);
    return;
  }

  //!push the user to be blocked in the blockedUsers array
  currentUser.blockedUsers.push(userIdToBlock);
  await currentUser.save();
  resp.json({
    status: "success",
    message: "User blocked successfully",
  });
});

//todo@ desc unBlock User
//todo@ route PUT /api/v1/users/block/userIdToUnblock
//todo@ access private
exports.unblockUser = asyncHandler(async (req, resp, next) => {
  //! Find the user to unBlocked
  const userIdToUnblock = req.params.userIdToUnblock;

  //!User are available or not
  const user = await User.findById(userIdToUnblock);

  if (!user) {
    let error = new Error("User to unblock not found");
    next(error);
    return;
  }

  //!Get the Current user
  const currentUserId = req?.userAuth?._id;
  const currentUserData = await User.findById(currentUserId);

  if (!currentUserData.blockedUsers.includes(userIdToUnblock)) {
    let error = new Error("User not blocked");
    next(error);
    return;
  }
  //! Remove the user from the current user blockedUsers array
  currentUserData.blockedUsers = currentUserData.blockedUsers.filter((p) => {
    return userIdToUnblock !== p.toString();
  });

  //! update the DB
  await currentUserData.save();
  resp.json({
    status: "success",
    message: "User unBlocked successfully",
    currentUserData,
  });
});

//todo @desc View another user profile
//todo @route GET /ap1/v1/users/view-another-profile/:userProfileId
//todo @access private
exports.viewOtherProfile = asyncHandler(async (req, resp, next) => {
  //!get the userId whose profile is to be viewed
  const userProfileId = req.params.userProfileId;
  const userProfile = await User.findById(userProfileId);
  if (!userProfile) {
    let error = new Error("User whose profile is to be Viewed not Present!");
    next(error);
    return;
  }
  const currentUserId = req?.userAuth?._id;
  //!check if we have already viewed the profile of userProfile
  if (userProfile.profileViewers.includes(currentUserId)) {
    let error = new Error("You have already viewed the profile!");
    next(error);
    return;
  }
  //!push the currentUserId into array of userProfile
  userProfile.profileViewers.push(currentUserId);

  //!update the DB
  await userProfile.save();

  //!return the resp
  resp.json({
    status: "success",
    message: "Profile Successfully viewed",
  });
});

//todo @desc Follow User
//todo @route PUT /ap1/v1/users/following/:userIdToFollow
//todo @access private
exports.followingUser = asyncHandler(async (req, resp, next) => {
  //! Find the current User Id
  const currentUserId = req.userAuth._id;

  //!Find the user to be followed
  const userIdToFollow = req.params.userIdToFollow;
  const userProfile = await User.findById(userIdToFollow);
  if (!userProfile) {
    let error = new Error("User to be followed not present!");
    next(error);
    return;
  }

  //Avoid current user following himself
  if (currentUserId.toString() === userIdToFollow.toString()) {
    let error = new Error("You Cannot follow yourself!");
    next(error);
    return;
  }
  //Push the id to of userToFollow inside following array of curremt user
  await User.findByIdAndUpdate(
    currentUserId,
    {
      $addToSet: { following: userIdToFollow },
    },
    { new: true }
  );
  //Push the current user id into the followers array of userToFollow
  await User.findByIdAndUpdate(
    userIdToFollow,
    {
      $addToSet: { followers: currentUserId },
    },
    { new: true }
  );
  //send the response
  resp.json({
    status: "success",
    message: "You have Followed the user Successfully",
  });
});

//todo @desc UnFollow User
//todo @route PUT /ap1/v1/users/unfollowing/:userIdToUnfollow
//todo @access private
exports.unFollowingUser = asyncHandler(async (req, resp, next) => {
  //! Find the current User Id
  const currentUserId = req.userAuth._id;

  //!Find the user to be followed
  const userIdToUnFollow = req.params.userIdToUnFollow;

  //!Avoid current user following himself
  if (currentUserId.toString() === userIdToUnFollow.toString()) {
    let error = new Error("You cannot unfollow yourself!");
    next(error);
    return;
  }
  //! Check whether the user exists
  const userProfile = await User.findById(userIdToUnFollow);
  if (!userProfile) {
    let error = new Error("User to be followed not present!");
    next(error);
    return;
  }

  //!Get the Current user object
  const currentUser = await User.findById(currentUserId);

  //!Check whether the currentuser has followed userIdToUnfollow or not
  if (!currentUser.following.includes(userIdToUnFollow)) {
    let error = new Error("You connot unfollow the user you did not follow!");
    next(error);
    return;
  }

  //!Remove the userIdToUnfollow from the following array
  await User.findByIdAndUpdate(
    currentUserId,
    { $pull: { following: userIdToUnFollow } },
    //pull remove kar dega uss userid ko array me se
    { new: true }
  );

  //!Remove the currentUserId from the followers array of userToUnFollow
  await User.findByIdAndUpdate(
    userIdToUnFollow,
    { $pull: { followers: currentUserId } },
    //pull remove kar dega uss userid ko array me se
    { new: true }
  );

  resp.json({
    status: "success",
    message: "You have unfollowed the user successfully",
  });
});

//todo @desc UnFollow User
//todo @route POST /ap1/v1/users/forgot-password
//todo @access public
exports.forgotPassword = asyncHandler(async (req, resp, next) => {
  //!Fetch the email
  const { email } = req.body;

  //!Find the email in database
  const userFound = await User.findOne({ email });
  if (!userFound) {
    let error = new Error("This email id is not registered with us");
    next(error);
    return;
  }

  //!Get the reset token
  const resetToken = await userFound.generatePasswordResetToken();
  //!Save the changes (resetToken and expiryTime)to the DB
  await userFound.save();
  sendEmail(email, resetToken);
  resp.json({
    status: "Success",
    message: "Password reset Token sent to Your email successsfully",
  });
});

//todo @desc Reset Password
//todo @route POST /ap1/v1/users/reset-password/:resetToken
//todo @access public
exports.resetPassword = asyncHandler(async (req, resp, next) => {
  //Get the token from params
  const { resetToken } = req.params;
  //Get the password
  const { password } = req.body;

  //current resetToken into hashed token
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  //verify the token with DB
  const userFound = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!userFound) {
    let error = new Error("Password reset token is invalid or expired");
    next(error);
    return;
  }
  //Update the new password
  const salt = await bcrypt.genSalt(10);
  userFound.password = await bcrypt.hash(password, salt);
  userFound.passwordResetToken = undefined;
  userFound.passwordResetExpires = undefined;

  //Resave the user
  await userFound.save();
  //send the response
  resp.json({
    status: "success",
    message: "Password has been changed successfully",
  });
});

//todo @desc Account Verification Mail
//todo @route POST /ap1/v1/users/account-verification-email
//todo @access private
exports.accountVerificationEmail = asyncHandler(async (req, resp, next) => {
  //Find the current user's email
  const currentUser = await User.findById(req?.userAuth?._id);
  if (!currentUser) {
    let error = new Error("User not found!");
    next(error);
    return;
  }
  //Get the token from current user object
  const verifyToken = await currentUser.generateAccountVerificationToken();

  //resave the user
  await currentUser.save();
  sendAccountVerificationEmail(currentUser.email, verifyToken);
  //send the response
  resp.json({
    status: "success",
    message: `Account verification email has been sent to your register email id ${currentUser.email}`,
  });
});

//todo @desc Account Token Verification
//todo @route PUT /ap1/v1/users/verify-account/:verifyToken
//todo @access private
exports.verifyAccount = asyncHandler(async (req, resp, next) => {
  //Get the token from param
  const { verifyToken } = req.params;

  //Convert the token in the hash from
  let cryptoToken = crypto
    .createHash("sha256")
    .update(verifyToken)
    .digest("hex");

  const userFound = await User.findOne({
    accountVerificationToken: cryptoToken,
    accountVerificationExpires: { $gt: Date.now() },
  });
  if (!userFound) {
    let error = new Error("Account token invalid or expired");
    next(error);
    return;
  }

  //Update the user
  userFound.isVerified = true;
  userFound.accountVerificationToken = undefined;
  userFound.accountVerificationExpires = undefined;
  //resave the user
  await userFound.save();
  resp.json({
    status: "success",
    message: "Account successfully verifed",
  });
});
