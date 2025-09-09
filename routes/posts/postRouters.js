const express = require("express");
const multer = require("multer");
const storage = require("../../utils/fileUpload");
const {
  createPost,
  getAllPosts,
  getPost,
  deletePost,
  updatePost,
  likePost,
  disLikePost,
  clapPost,
  schedulePost,
} = require("../../controllers/posts/postsController");
const isLoggedIn = require("../../middlewares/isLoggedIn");
const isAccountVerified = require("../../middlewares/isAccountVerified");
const postsRouter = express.Router();

const upload = multer({ storage });
//?Create post Route
postsRouter.post(
  "/",
  isLoggedIn,
  isAccountVerified,
  upload.single("file"),
  createPost
);

//?Create All post Route
postsRouter.get("/", isLoggedIn, getAllPosts);

//?Get A Single POST route
postsRouter.get("/:id", getPost);

//?Delete Post
postsRouter.delete("/:id", isLoggedIn, deletePost);

//?Update Post
postsRouter.put("/:id", isLoggedIn, updatePost);

//?Like A Post
postsRouter.put("/like/:postId", isLoggedIn, likePost);

//?DisLike A Post
postsRouter.put("/dislike/:postId", isLoggedIn, disLikePost);

//?Claps A Post
postsRouter.put("/claps/:postId", isLoggedIn, clapPost);

//?Schedule A Post
postsRouter.put("/schedule/:postId", isLoggedIn, schedulePost);

module.exports = postsRouter;
