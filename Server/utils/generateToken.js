// JWT Access aur Refresh tokens generate aur verify karne ke utilities
const jwt = require('jsonwebtoken');

// Env variables se secrets utha rahe hain, warna fallback default use karenge
const getAccessSecret = () => process.env.ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || 'default_access_secret';
const getRefreshSecret = () => process.env.REFRESH_TOKEN_SECRET || (process.env.JWT_SECRET ? `${process.env.JWT_SECRET}_refresh` : 'default_refresh_secret');

// Short-lived access token banata hai (default 15 mins)
const generateAccessToken = (payload) => {
    return jwt.sign(payload, getAccessSecret(), {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY || '15m'
    });
};

// Long-lived refresh token banata hai (default 7 days)
const generateRefreshToken = (payload) => {
    return jwt.sign(payload, getRefreshSecret(), {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d'
    });
};

// Dono tokens ek saath generate karke return karta hai
const generateTokens = (payload) => {
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);
    return { accessToken, refreshToken };
};

// Access aur refresh token verify karne ke helpers
const verifyAccessToken = (token) => {
    return jwt.verify(token, getAccessSecret());
};

const verifyRefreshToken = (token) => {
    return jwt.verify(token, getRefreshSecret());
};

// Purane code ke compatibility ke liye alias rakha hai
const generateToken = (payload) => generateAccessToken(payload);

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    generateTokens,
    verifyAccessToken,
    verifyRefreshToken,
    generateToken
};