const mongoose = require("mongoose");
//todo mongoose is type of object return by mongoose module

const commentSchema = new mongoose.Schema(
  {
    message: {
      type: String, //type keyword given by mongoose
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    postId: {
      type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      required:true
    },
  },
  {
    timestamps: true,
  }
);

//! convert schema to model

const Comment = mongoose.model("Comment", commentSchema);
module.exports = Comment;
