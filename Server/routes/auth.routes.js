// Authentication se jude saare routes (signup, OTP, login, password reset)
const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');

// User signup aur OTP verification routes
router.post('/signup', authController.signup);
router.post('/verify-otp', authController.verifyOTP);

// Login, token refresh aur logout routes
router.post('/login', authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/refresh-token', authController.refreshToken);
router.post('/logout', authController.logout);

// Password bhool jane par forgot/reset password routes
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

module.exports = router;