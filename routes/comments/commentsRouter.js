const express = require("express");
const { createComment, deleteComment, updateComment } = require("../../controllers/comments/commentsControllers");
const isLoggedIn = require("../../middlewares/isLoggedIn");
const commentsRouter = express.Router();

//?Create comment route
commentsRouter.post("/:postId", isLoggedIn, createComment);

//?Delete comment route
commentsRouter.delete("/:commentId", isLoggedIn, deleteComment);

//?Update Comment route
commentsRouter.put("/:commentId", isLoggedIn, updateComment);

module.exports = commentsRouter;

