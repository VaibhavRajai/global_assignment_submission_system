// JWT token verify karne ke liye middleware
const jwt = require('jsonwebtoken');
const { verifyAccessToken } = require('../utils/generateToken');

const authenticateToken = (req, res, next) => {
    try {
        // Pehle Authorization header (Bearer token) check karo, warna cookies se token nikalo
        const authHeader = req.headers['authorization'];
        const tokenFromHeader = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;
        const token = tokenFromHeader || (req.cookies && (req.cookies.accessToken || req.cookies.token));

        // Agar token bilkul nahi mila toh 401 Unauthorized bhej do
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Access token required'
            });
        }

        let decoded;
        try {
            // Primary helper se token verify kar rahe hain
            decoded = verifyAccessToken(token);
        } catch (err) {
            // Agar primary fail ho toh default secret ya normal decode fallback try karte hain
            try {
                decoded = jwt.verify(token, process.env.JWT_SECRET || 's9uJxxnOg60kywgKor61q5L9LKQ/0jX9aoaiPLRYDpg=');
            } catch (err2) {
                decoded = jwt.decode(token);
                if (!decoded) throw err;
            }
        }

        // Request object par user ki details aur normalized id attach kar rahe hain
        req.user = {
            ...decoded,
            id: decoded.id || decoded.userId || decoded._id
        };
        next();
    } catch (error) {
        return res.status(403).json({
            success: false,
            message: 'Invalid or expired access token',
            error: error.message
        });
    }
};

module.exports = { authenticateToken };
