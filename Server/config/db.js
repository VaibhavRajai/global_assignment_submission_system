
// MongoDB connect karne ke liye mongoose use kar rahe hain
const mongoose = require("mongoose");
require("dotenv").config();

// Database connection establish karne wala async function
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("✅ MongoDB Connected Successfully");
    } catch (error) {
        // Agar DB connect nahi hua toh error log karke process band kar denge
        console.error("❌ MongoDB Connection Failed");
        console.error(error.message);

        process.exit(1);
    }
};

module.exports = connectDB;