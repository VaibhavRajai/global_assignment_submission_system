// User database queries ko clean rakhne ke liye repository layer
const User = require('../models/user.model');

// Email se user dhoondhne ke liye (bina password ke)
const findByEmail = async (email) => {
    return await User.findOne({ email });
};

// Login ke waqt password verify karne ke liye password field bhi saath mein laate hain
const findByEmailWithPassword = async (email) => {
    return await User.findOne({ email }).select('+password');
};

// Naya user database mein create karne ke liye
const createUser = async (userData) => {
    return await User.create(userData);
};

// ID se user fetch karne ke liye
const findById = async (userId) => {
    return await User.findById(userId);
};

module.exports = {
    findByEmail,
    findByEmailWithPassword,
    createUser,
    findById,
};