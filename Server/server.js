// Zaroori packages aur database/redis connection helpers import kar rahe hain
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectToDb = require('./config/db');
const dotenv = require('dotenv');
const { connectRedis } = require('./config/redis');
dotenv.config();

// Auth aur Assignment ke routes import kar rahe hain
const authRoutes = require('./routes/auth.routes');
const assignmentRoutes = require('./routes/assignment.routes');
const app = express();

// Middlewares setup: JSON body parse karne, cookies padhne aur CORS allow karne ke liye
app.use(express.json());
app.use(cookieParser());
app.use(cors());

// Main API routes mount kar rahe hain
app.use('/api/auth', authRoutes);
app.use('/api/assignments', assignmentRoutes);

const PORT = process.env.PORT || 3000;

// Pehle MongoDB aur Redis connect honge, uske baad hi Express server listen karega
const startServer = async () => {
    await connectToDb();
    await connectRedis();

    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
    });
};

startServer();