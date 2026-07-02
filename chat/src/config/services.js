require("dotenv").config();

const USER_SERVICE =
    process.env.USER_SERVICE || "http://localhost:5000";

module.exports = { USER_SERVICE };
