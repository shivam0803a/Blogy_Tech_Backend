const User = require("../models/Users/User");
const isAccountVerified = async (req, resp, next) => {
    try {
        //Find the user by Id
        const currentUser = await User.findById(req.userAuth._id);
        //Check wether the user is verified
        if (currentUser.isVerified) {
            next();
        } else {
            resp.status(401).json({ message: "Account not Verified" });
        }
    } catch (error) {
        resp.status(500).json({ message: "Server error", error });
    }

};

module.exports = isAccountVerified;