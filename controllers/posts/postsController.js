const asyncHandler = require("express-async-handler");
const Post = require("../../models/Posts/Post");
const User = require("../../models/Users/User");
const Category = require("../../models/Catagories/Category");

//todo @desc create a new post
//todo @desc POST /api/v1/posts
//todo @access private
exports.createPost = asyncHandler(async (req, resp, next) => {
  // //Get a payload
  const { title, content, categoryId } = req.body;

  //Check if the post is present
  const postFound = await Post.findOne({ title });
  if (postFound) {
    let error = new Error("Post already Existed");
    next(error);
    return;
  }

  //Create post object
  const post = await Post.create({
    title,
    content,
    category: categoryId,
    author: req?.userAuth?._id,
    image:req.file.path
  });

  //Update user by adding post in it
  const user = await User.findByIdAndUpdate(
    req?.userAuth?._id,
    { $push: { posts: post._id } },
    { new: true }
  );
  //Update category by adding post in it
  const catg = await Category.findByIdAndUpdate(
    categoryId,
    { $push: { posts: post._id } },
    { new: true }
  );
  //send the response
  resp.json({
    status: "success",
    mesaage: "Post Successfully Created",
    post,
    user,
    catg,
  });

  console.log("File uploaded:", req.file);
  resp.send("done");
});

//todo@ desc Get All Posts
//todo@ route GET /api/v1/posts
//todo@ access private
exports.getAllPosts = asyncHandler(async (req, resp) => {
  //Get the current user
  const currentUserId = req.userAuth._id;

  //Get the current time
  const currentDateTime = new Date();

  //Get all those user who have blocked the current user
  const userBlockingCurrentUser = await User.find({
    blockedUsers: currentUserId,
  });

  //Extrat the id of the users who haive blocked the current user
  const blockingUsersIds = userBlockingCurrentUser.map(
    (userObj) => userObj._id
  );

  const query = {
    author: { $nin: blockingUsersIds },
    $or: [
      {
        scheduledPublished: { $lte: currentDateTime },
        scheduledPublished: null,
      },
    ],
  };

  //Fetch those posts whose author is not blockingUsersIds
  const allPosts = await Post.find(query).populate({
    path: "author",
    model: "User",
    select:"email username role"
  });

  resp.json({
    status: "success",
    mesaage: "All Post Successfully Fetched",
    allPosts,
  });
});

//todo@desc Get Single Posts
//todo@route GET /api/v1/posts/:id
//todo@access public
exports.getPost = asyncHandler(async (req, resp) => {
  //get the id
  const postId = req.params.id;
  //Fetch the post corresponding to the id
  const post = await Post.findById(postId);
  if (post) {
    resp.json({
      status: "Success",
      message: "Post successfully fetched",
      post,
    });
  } else {
    resp.json({
      status: "success",
      message: "Post successfully fetched",
      post,
    });
  }
});

//todo@desc Delete Posts
//todo@route DELETE /api/v1/posts/:id
//todo@access private
exports.deletePost = asyncHandler(async (req, resp) => {
  //Get the id
  const postId = req.params.id;
  await Post.findByIdAndDelete(postId);
  resp.json({
    status: "success",
    message: "Post successfully deleted",
  });
});

//todo@desc Update Post
//todo@route Put /api/v1/posts/:id
//todo@access private
exports.updatePost = asyncHandler(async (req, resp) => {
  //Get the id
  const postId = req.params.id;

  //Get the post object from req
  const post = req.body;

  //Update this post in the DB
  const updatedPost = await Post.findByIdAndUpdate(postId, post, {
    new: true,
    runValidators: true,
  });
  //send the response
  resp.json({
    status: "success",
    message: "Post successfully updated",
    updatedPost,
  });
});

//todo@desc Like A Post
//todo@route PUT /api/v1/posts/like/:postId
//todo@access private

exports.likePost = asyncHandler(async (req, resp, next) => {
  //Get the post id
  const { postId } = req.params;

  //Get the currnent userId
  const currentUserId = req.userAuth._id;

  //Search the post
  const post = await Post.findById(postId);
  if (!post) {
    let error = new Error("Post not found");
    next(error);
    return;
  }

  //Add the currentUserId to like array
  const updatedPost = await Post.findByIdAndUpdate(
    postId,
    {
      $addToSet: { likes: currentUserId },
    },
    { new: true }
  );

  //Remove the currentUserId in disslike array
  post.dislikes = post.dislikes.filter((userId) => {
    return userId.toString() !== currentUserId.toString();
  });

  //resave the post
  await post.save();
  //send the response
  resp.json({
    status: "Success",
    message: "Post liked successfully",
    updatedPost,
  });
});

//todo@desc DisLike A Post
//todo@route PUT /api/v1/posts/dislike/:postId
//todo@access private
exports.disLikePost = asyncHandler(async (req, resp, next) => {
  //Get the post id
  const { postId } = req.params;

  //Get the currnent userId
  const currentUserId = req.userAuth._id;

  //Search the post
  const post = await Post.findById(postId);
  if (!post) {
    let error = new Error("Post not found");
    next(error);
    return;
  }

  //Add the currentUserId to like array
  const updatedPost = await Post.findByIdAndUpdate(
    postId,
    {
      $addToSet: { dislikes: currentUserId },
    },
    { new: true }
  );

  //Remove the currentUserId in like array
  post.likes = post.likes.filter((userId) => {
    return userId.toString() !== currentUserId.toString();
  });

  //resave the post
  await post.save();
  //send the response
  resp.json({
    status: "Success",
    message: "Post disLiked successfully",
    updatedPost,
  });
});

//todo@desc Clap A Post
//todo@route PUT /api/v1/posts/claps/:postId
//todo@access private
exports.clapPost = asyncHandler(async (req, resp, next) => {
  //Get the id of the post
  const { postId } = req.params;
  //Search the post
  const post = await Post.findById(postId);
  if (!post) {
    let error = new Error("Post not Found");
    next(error);
    return;
  }
  //Implement claps
  const updatedPost = await Post.findByIdAndUpdate(
    postId,
    { $inc: { claps: 1 } },
    { new: true }
  );
  resp.json({
    status: "Success",
    message: "Post clapped successfully",
    updatedPost,
  });
});

//todo@desc Schedule A Post
//todo@route PUT /api/v1/posts/schedule/:postId
//todo@access private
exports.schedulePost = asyncHandler(async (req, resp, next) => {
  const { postId } = req.params;
  const { schedulePublish } = req.body;
  if (!postId || !schedulePublish) {
    let error = new Error("PostId and Schedule Date are required");
    next(error);
    return;
  }
  //Find the Post from DB
  const post = await Post.findById(postId);
  if (!post) {
    let error = new Error("Post not found");
    next(error);
    return;
  }
  //Check if current user is author
  if (post.author.toString() !== req.userAuth._id.toString()) {
    console.log(post.author.toString());
    console.log(req.userAuth._id);
    let error = new Error("You can schedule only your post");
    next(error);
    return;
  }
  const scheduleDate = new Date(schedulePublish);
  const currentDate = new Date();
  if (scheduleDate < currentDate) {
    let error = new Error("Schedule date cannot be previous date");
    next(error);
    return;
  }
  post.scheduledPublished = scheduleDate;
  await post.save();
  resp.json({
    status: "success",
    message: "Post scheduled successfully",
    post,
  });
});
