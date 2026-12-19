// Student ke uploaded assignment submission ka schema (S3 file info, extracted text, marks aur remarks)
const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
    {
        participation: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AssignmentParticipation",
            required: false,
        },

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

        // S3 file ka URL, key, original naam aur integrity hash
        fileUrl: {
            type: String,
            required: true,
        },

        fileKey: {
            type: String,
            default: "",
        },

        fileName: {
            type: String,
            default: "",
        },

        fileHash: {
            type: String,
            default: "",
        },

        type: {
            type: String,
            enum: ["document", "image", "other"],
            default: "document",
        },

        // PDF ya image se OCR/parser ke through nikala gaya text (RAG AI ke liye)
        data: {
            type: String,
            default: "",
        },

        extractedAt: {
            type: Date,
            default: null,
        },

        submittedAt: {
            type: Date,
            default: Date.now,
        },

        // Teacher ke diye hue marks, feedback aur AI feedback
        marks: {
            type: Number,
            default: null,
        },

        feedback: {
            type: String,
            default: "",
        },

        remark: {
            type: String,
            default: "Unchecked",
        },

        aiFeedback: {
            type: String,
            default: "",
        },

        status: {
            type: String,
            enum: [
                "submitted",
                "late",
                "graded",
            ],
            default: "submitted",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "Submission",
    submissionSchema
);
