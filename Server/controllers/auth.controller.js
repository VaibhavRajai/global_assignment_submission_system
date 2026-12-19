// Auth requests (signup, OTP verify, login, token refresh, logout, password reset) handle karne wala controller
const authServices = require('../services/auth.service');

// Naya account banane ke liye signup request — ye email par OTP bhejega
const signup = async (req, res, next) => {
    try {
        const response = await authServices.signup(req.body);
        return res.status(201).json(response);
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || 'Signup failed'
        });
    }
};

// OTP verify karke user account DB mein create karta hai aur httpOnly cookies set karta hai
const verifyOTP = async (req, res) => {
    try {
        const { user, accessToken, refreshToken, token } = await authServices.verifyOTP(req.body);
        // Security ke liye tokens ko httpOnly cookies mein store kar rahe hain
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        return res.status(201).json({
            success: true,
            message: 'Account created successfully',
            user,
            accessToken,
            refreshToken,
            token
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || 'OTP verification failed'
        });
    }
};

// User login karne par credentials check karke cookies aur tokens return karta hai
const login = async (req, res) => {
    try {
        const { user, accessToken, refreshToken, token } = await authServices.login(req.body);
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            user,
            accessToken,
            refreshToken,
            token
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || 'Login failed'
        });
    }
};

// Access token expire hone par refresh token se naya token issue karta hai
const refreshToken = async (req, res) => {
    try {
        const token = req.body?.refreshToken || req.cookies?.refreshToken;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Refresh token is required'
            });
        }
        const { accessToken, refreshToken: newRefreshToken, user } = await authServices.refreshAuthToken(token);
        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });
        res.cookie("token", accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 15 * 60 * 1000
        });
        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });
        return res.status(200).json({
            success: true,
            accessToken,
            refreshToken: newRefreshToken,
            token: accessToken,
            user
        });
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: error.message || 'Invalid or expired refresh token'
        });
    }
};

// Logout karne par saari auth cookies clear kar deta hai
const logout = async (req, res) => {
    try {
        res.clearCookie("accessToken");
        res.clearCookie("token");
        res.clearCookie("refreshToken");
        return res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || 'Logout failed'
        });
    }
};

// Password bhool jane par email par reset OTP bhejta hai
const forgotPassword = async (req, res) => {
    try {
        const response = await authServices.forgotPassword(req.body);
        return res.status(200).json(response);
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || 'Failed to process forgot password request'
        });
    }
};

// OTP verify karke naya password save karta hai
const resetPassword = async (req, res) => {
    try {
        const response = await authServices.resetPassword(req.body);
        return res.status(200).json(response);
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message || 'Failed to reset password'
        });
    }
};

module.exports = { signup, verifyOTP, login, refreshToken, logout, forgotPassword, resetPassword };