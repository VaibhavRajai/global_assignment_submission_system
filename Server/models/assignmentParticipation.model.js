// Student ne kis assignment ko kab join kiya aur submit kiya ya nahi, uska record
const mongoose = require("mongoose");

const assignmentParticipationSchema = new mongoose.Schema(
    {
        assignment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Assignment",
            required: true,
        },

        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        joinedAt: {
            type: Date,
            default: Date.now,
        },

        // Track karta hai ki student ne file upload kar di hai ya nahi
        hasSubmitted: {
            type: Boolean,
            default: false,
        },

        status: {
            type: String,
            enum: ["Joined", "Uploaded", "Graded"],
            default: "Joined",
        },

        // Reminder emails kitni baar gaye aur last kab gaya
        reminderCount: {
            type: Number,
            default: 0,
        },

        lastReminderSent: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

// Ek hi student ek assignment ko dobara join na kar sake, isliye unique compound index lagaya hai
assignmentParticipationSchema.index(
    {
        assignment: 1,
        student: 1,
    },
    {
        unique: true,
    }
);

module.exports = mongoose.model(
    "AssignmentParticipation",
    assignmentParticipationSchema
);
