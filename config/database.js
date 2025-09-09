const mongoose = require("mongoose");
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connect successfully to MongoDB");
    } catch (err) {
        console.log("Connection Failed:" + err.message);
    }
};

module.exports = connectDB;