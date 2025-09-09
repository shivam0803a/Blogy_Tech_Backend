const mongoose = require("mongoose");
//todo mongoose is type of object return by mongoose module

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String, //type keyword given by mongoose
      required: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    shares: {
      type: Number,
      default: 0,
    },
    posts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);

//! convert schema to model

const Category = mongoose.model("Category", categorySchema);
module.exports = Category;
