const express = require("express");
const dotenv = require("dotenv");
const usersRouter = require("./routes/users/usersRouter");
const connectDB = require("./config/database");
const { notFound, globalErrorHandler } = require("./middlewares/globalErrorHandler");
const categoriesRouter = require("./routes/categories/categoriesRouter");
const postRouter = require("./routes/posts/postRouters");
const commentsRouter = require("./routes/comments/commentsRouter");
const sendEmail = require("./utils/sendEmail");


const app = express();

//! load the enviroment varible
dotenv.config(); 

//! Establish connection to MongoDB
connectDB();

//! Set up the middleware
app.use(express.json());
 
//? Setup the User Router
app.use("/api/v1/users", usersRouter);

//? Setup the Category Router
app.use("/api/v1/catagories", categoriesRouter);

//?Setup the Post Router
app.use("/api/v1/posts", postRouter);

//?Setup the Comment Router
app.use("/api/v1/comments", commentsRouter);

//? Not found Error Handler
app.use(notFound);

//?Setup the global error handler
app.use(globalErrorHandler);

const PORT = process.env.PORT || 9080;
app.listen(PORT, () => {
  console.log(`Server Started ${PORT}`);
});
