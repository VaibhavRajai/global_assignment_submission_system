// Assignment aur submission se jude saare Express routes yahan defined hain
const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignment.controller');
const { authenticateToken } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Teacher ke liye routes: assignment banana, list dekhna aur update karna
router.post('/', authenticateToken, assignmentController.createAssignment);
router.post('/create', authenticateToken, assignmentController.createAssignment);
router.get('/', authenticateToken, assignmentController.getTeacherAssignments);
router.put('/:id', authenticateToken, assignmentController.updateAssignment);

// Student ke liye routes: code se join karna, assignment details dekhna aur apni history nikalna
router.post('/join', authenticateToken, assignmentController.joinAssignment);
router.post('/code/:code/join', authenticateToken, assignmentController.joinAssignment);
router.get('/code/:code', assignmentController.getAssignmentByCode);
router.get('/student/history', authenticateToken, assignmentController.getStudentSubmissions);
router.get('/student/submissions', authenticateToken, assignmentController.getStudentSubmissions);

// Student ki submission file S3 par upload karne ka endpoint
router.post('/:id/upload', upload.single('file'), assignmentController.uploadSubmission);
router.post('/submissions/upload', upload.single('file'), assignmentController.uploadSubmission);

// Teacher jab assignment aur uske submissions dekhe (S3 pre-signed URLs ke saath)
router.get('/:id', authenticateToken, assignmentController.getAssignmentDetailsAndSubmissions);
router.get('/:id/submissions', authenticateToken, assignmentController.getAssignmentDetailsAndSubmissions);

// Single submission ka pre-signed URL lene, remark update karne aur delete karne ke endpoints
router.get('/submissions/single/:submissionId', assignmentController.getSubmissionPresignedUrl);
router.put('/submissions/:submissionId/remark', authenticateToken, assignmentController.updateRemark);
router.delete('/submissions/:submissionId', authenticateToken, assignmentController.deleteSubmission);
router.delete('/student/submissions/:submissionId', authenticateToken, assignmentController.deleteSubmission);

module.exports = router;
