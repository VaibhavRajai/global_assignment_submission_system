// Assignment model schema — teacher jo assignment banata hai uska structure
const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
    {
        // Assignment ka title aur description
        title: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
        },

        // 6-digit unique code jisse students assignment join karenge
        assignmentCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },

        token: {
            type: String,
            default: null,
        },

        // Jis teacher ne assignment create kiya hai uska User reference
        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        // Submission ki aakhri date aur total marks
        dueDate: {
            type: Date,
            required: true,
        },

        totalMarks: {
            type: Number,
            default: 100,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
