const express = require("express");
const {
  createCategory,
  getAllCategories,
  deleteCategory,
  updateCategory,
} = require("../../controllers/categories/categoriesController");
const isLoggedIn = require("../../middlewares/isLoggedIn");
const categoriesRouter = express.Router();

//!Create Category Route
categoriesRouter.post("/", isLoggedIn, createCategory);

//!Fetch All Categories Route
categoriesRouter.get("/", getAllCategories);

//!Delete Single Category Route
categoriesRouter.delete("/:id", isLoggedIn,deleteCategory);

//!Update Single Category Route
categoriesRouter.put("/:id",isLoggedIn,updateCategory);

module.exports=categoriesRouter

