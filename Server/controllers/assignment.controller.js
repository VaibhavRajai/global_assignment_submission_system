// Assignment aur submission endpoints ke HTTP requests handle karne wala controller
const assignmentService = require('../services/assignment.service');
const { generatePresignedUrl } = require('../utils/s3.utils');

// Teacher jab naya assignment create kare toh ye handler chalta hai
const createAssignment = async (req, res) => {
    try {
        const teacherId = req.user?.id || req.body.teacher;
        if (!teacherId) {
            return res.status(401).json({
                success: false,
                error: 'Teacher authorization required'
            });
        }
        const { title, description, dueDate, totalMarks } = req.body;
        const assignment = await assignmentService.createAssignment({
            title,
            description,
            dueDate,
            totalMarks,
            teacherId
        });
        return res.status(201).json({
            success: true,
            message: 'Assignment created successfully',
            data: {
                ...assignment.toObject(),
                id: assignment._id,
                code: assignment.assignmentCode
            }
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to create assignment'
        });
    }
};

// Student 6-digit code daal kar assignment join kare toh ye endpoint call hota hai
const joinAssignment = async (req, res) => {
    try {
        const studentId = req.user?.id || req.body.studentId || req.body.student;
        const code = req.body.assignmentCode || req.body.code || req.params.code;
        if (!studentId) {
            return res.status(401).json({
                success: false,
                error: 'Student authorization required'
            });
        }
        const result = await assignmentService.joinAssignment({
            assignmentCode: code,
            studentId
        });
        return res.status(200).json({
            success: true,
            message: result.message,
            data: {
                ...result.assignment.toObject(),
                id: result.assignment._id,
                code: result.assignment.assignmentCode,
                participation: result.participation
            }
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to join assignment'
        });
    }
};

// Student jab apni assignment file upload kare (S3 + DB record + background text extraction)
const uploadSubmission = async (req, res) => {
    try {
        const assignmentId = req.params.id || req.body.assignmentId || req.body.assignment;
        const studentId = req.user?.id || req.body.studentId || req.body.student || '60d0fe4f5311236168a109ca';
        const file = req.file;
        const fileName = req.body.fileName || file?.originalname;

        const submissionData = await assignmentService.uploadSubmission({
            assignmentId,
            studentId,
            file,
            fileName
        });

        return res.status(201).json({
            success: true,
            message: 'Assignment submitted and stored on S3 successfully',
            data: submissionData
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to upload submission to S3'
        });
    }
};

// Teacher ko ek assignment ke saare submissions aur S3 view links laake deta hai
const getAssignmentDetailsAndSubmissions = async (req, res) => {
    try {
        const assignmentId = req.params.id;
        const data = await assignmentService.getAssignmentWithSubmissions(assignmentId);
        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            error: error.message || 'Assignment not found'
        });
    }
};

// 6-digit code se assignment ki basic details fetch karne ke liye
const getAssignmentByCode = async (req, res) => {
    try {
        const code = req.params.code;
        const assignment = await assignmentService.getAssignmentByCode(code);
        return res.status(200).json({
            success: true,
            data: {
                ...assignment.toObject(),
                id: assignment._id,
                code: assignment.assignmentCode
            }
        });
    } catch (error) {
        return res.status(404).json({
            success: false,
            error: error.message || 'Assignment not found'
        });
    }
};

// Logged-in teacher ke banaye hue saare assignments list karta hai
const getTeacherAssignments = async (req, res) => {
    try {
        const teacherId = req.user?.id;
        const assignments = await assignmentService.getTeacherAssignments(teacherId);
        return res.status(200).json({
            success: true,
            data: assignments
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to fetch assignments'
        });
    }
};

// Teacher jab kisi submission par remark ya marks update kare
const updateRemark = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { remark, marks } = req.body;
        const updated = await assignmentService.updateSubmissionRemark(submissionId, remark, marks);
        return res.status(200).json({
            success: true,
            message: 'Remark updated successfully',
            data: updated
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to update remark'
        });
    }
};

// Kisi single submission file ka temporary S3 pre-signed URL generate karta hai
const getSubmissionPresignedUrl = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const { fileKey } = req.query;
        const presignedUrl = await generatePresignedUrl(fileKey || submissionId);
        return res.status(200).json({
            success: true,
            presignedUrl
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to generate presigned URL'
        });
    }
};

// Student ki saari joined aur submitted assignments ki history nikalta hai
const getStudentSubmissions = async (req, res) => {
    try {
        const studentId = req.user?.id || req.params.studentId;
        if (!studentId) {
            return res.status(401).json({
                success: false,
                error: 'Student authorization required'
            });
        }
        const history = await assignmentService.getStudentSubmissions(studentId);
        return res.status(200).json({
            success: true,
            data: history
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to fetch student submission history'
        });
    }
};

// Student apna upload kiya hua submission delete/withdraw kare toh ye chalta hai
const deleteSubmission = async (req, res) => {
    try {
        const submissionId = req.params.submissionId || req.params.id;
        const studentId = req.user?.id || req.user?.userId || req.user?._id;
        
        const result = await assignmentService.deleteSubmission(submissionId, studentId);
        return res.status(200).json({
            success: true,
            message: result.message,
            data: result
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: error.message || 'Failed to remove submission'
        });
    }
};

// Assignment ki details (title, dueDate, marks) edit karne ke liye
const updateAssignment = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, dueDate, totalMarks } = req.body;
        const Assignment = require('../models/assignment.model');
        const updated = await Assignment.findByIdAndUpdate(
            id,
            { title, description, dueDate, totalMarks },
            { new: true }
        );
        return res.status(200).json({ success: true, data: updated });
    } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
    }
};

module.exports = {
    createAssignment,
    joinAssignment,
    uploadSubmission,
    getAssignmentDetailsAndSubmissions,
    getAssignmentByCode,
    getTeacherAssignments,
    updateRemark,
    getSubmissionPresignedUrl,
    getStudentSubmissions,
    deleteSubmission,
    updateAssignment
};
