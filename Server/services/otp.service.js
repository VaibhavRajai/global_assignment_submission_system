// Redis mein signup aur password-reset OTPs temporarily store aur verify karne ki service
const {redisClient}=require('../config/redis')

// Signup OTP ko Redis mein 5 minutes (300s) ke liye save karta hai
const saveOTP = async (email, data) => {
    const key = `signup:${email}`;
    await redisClient.set(
        key,
        JSON.stringify(data),
        {
            EX: 300,
            ex: 300
        }
    );
};

// Redis se signup OTP wapas fetch karta hai
const getOTP = async (email) => {
    const key = `signup:${email}`;
    const data = await redisClient.get(key);
    if (!data) return null;
    return typeof data === 'string' ? JSON.parse(data) : data;
};

// Verification hone ke baad signup OTP delete kar deta hai
const deleteOTP = async (email) => {
    const key = `signup:${email}`;
    await redisClient.del(key);
};

// Password reset OTP ko 10 minutes (600s) ke liye Redis (ya fallback Map) mein save karta hai
const saveResetOTP = async (email, data) => {
    const key = `reset:${email}`;
    try {
        if (redisClient && redisClient.isReady) {
            await redisClient.set(key, JSON.stringify(data), { EX: 600 });
            return;
        }
    } catch (e) {}

    // Agar Redis ready na ho toh in-memory Map fallback use kar rahe hain
    global.resetOtpMap = global.resetOtpMap || new Map();
    global.resetOtpMap.set(key, { ...data, expiresAt: Date.now() + 600000 });
};

// Reset OTP fetch karta hai aur expiry check karta hai
const getResetOTP = async (email) => {
    const key = `reset:${email}`;
    try {
        if (redisClient && redisClient.isReady) {
            const data = await redisClient.get(key);
            if (!data) return null;
            return typeof data === 'string' ? JSON.parse(data) : data;
        }
    } catch (e) {}

    global.resetOtpMap = global.resetOtpMap || new Map();
    const item = global.resetOtpMap.get(key);
    if (!item || Date.now() > item.expiresAt) return null;
    return item;
};

// Password reset hone par OTP cleanup karta hai
const deleteResetOTP = async (email) => {
    const key = `reset:${email}`;
    try {
        if (redisClient && redisClient.isReady) {
            await redisClient.del(key);
            return;
        }
    } catch (e) {}

    global.resetOtpMap = global.resetOtpMap || new Map();
    global.resetOtpMap.delete(key);
};

module.exports = {
    saveOTP,
    getOTP,
    deleteOTP,
    saveResetOTP,
    getResetOTP,
    deleteResetOTP
};
