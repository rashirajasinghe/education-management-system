const express = require('express');
const { body, validationResult } = require('express-validator');
const Grade = require('../models/Grade');
const { authenticateToken, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/grades/student/:studentId
// @desc    Get grades for a student
// @access  Private (Student/Instructor/Admin)
router.get('/student/:studentId', authenticateToken, async (req, res) => {
  try {
    const { studentId } = req.params;
    const { courseId } = req.query;

    // Check if user can view these grades
    if (req.user._id.toString() !== studentId && !['instructor', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const query = { student: studentId };
    if (courseId) query.course = courseId;

    const grades = await Grade.find(query)
      .populate('course', 'title')
      .populate('assignment', 'title type')
      .populate('gradedBy', 'firstName lastName')
      .sort({ gradedAt: -1 });

    res.json({ grades });
  } catch (error) {
    console.error('Get grades error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/grades
// @desc    Create/Update grade
// @access  Private (Instructor/Admin)
router.post('/', [
  authenticateToken,
  authorize('instructor', 'admin'),
  body('studentId').isMongoId().withMessage('Valid student ID is required'),
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('assignmentId').optional().isMongoId().withMessage('Valid assignment ID is required'),
  body('type').isIn(['assignment', 'quiz', 'exam', 'participation', 'project', 'final']).withMessage('Valid type is required'),
  body('title').notEmpty().withMessage('Title is required'),
  body('pointsEarned').isFloat({ min: 0 }).withMessage('Points earned cannot be negative'),
  body('pointsPossible').isFloat({ min: 0 }).withMessage('Points possible cannot be negative')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const gradeData = {
      ...req.body,
      student: req.body.studentId,
      course: req.body.courseId,
      assignment: req.body.assignmentId,
      gradedBy: req.user._id
    };

    const grade = new Grade(gradeData);
    await grade.save();

    res.status(201).json({
      message: 'Grade created successfully',
      grade
    });
  } catch (error) {
    console.error('Create grade error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
