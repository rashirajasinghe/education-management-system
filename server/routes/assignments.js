const express = require('express');
const { body, validationResult } = require('express-validator');
const Assignment = require('../models/Assignment');
const { authenticateToken, authorize, authorizeInstructor, authorizeStudent } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/assignments
// @desc    Get assignments for a course
// @access  Private
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { courseId, page = 1, limit = 10 } = req.query;
    
    if (!courseId) {
      return res.status(400).json({ message: 'Course ID is required' });
    }

    const assignments = await Assignment.find({ course: courseId })
      .populate('instructor', 'firstName lastName')
      .sort({ dueDate: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Assignment.countDocuments({ course: courseId });

    res.json({
      assignments,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/assignments
// @desc    Create new assignment
// @access  Private (Instructor/Admin)
router.post('/', [
  authenticateToken,
  authorize('instructor', 'admin'),
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('type').isIn(['essay', 'quiz', 'project', 'presentation', 'lab', 'discussion', 'other']).withMessage('Valid type is required'),
  body('points').isInt({ min: 0 }).withMessage('Points cannot be negative'),
  body('dueDate').isISO8601().withMessage('Valid due date is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const assignmentData = {
      ...req.body,
      course: req.body.courseId,
      instructor: req.user._id
    };

    const assignment = new Assignment(assignmentData);
    await assignment.save();

    res.status(201).json({
      message: 'Assignment created successfully',
      assignment
    });
  } catch (error) {
    console.error('Create assignment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/assignments/:id/submit
// @desc    Submit assignment
// @access  Private
router.post('/:id/submit', [
  authenticateToken,
  body('answers').isArray().withMessage('Answers array is required')
], async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if assignment is still open
    if (new Date() > assignment.dueDate && !assignment.allowLateSubmissions) {
      return res.status(400).json({ message: 'Assignment deadline has passed' });
    }

    // Check if already submitted
    const existingSubmission = assignment.submissions.find(
      sub => sub.student.toString() === req.user._id.toString()
    );

    if (existingSubmission) {
      return res.status(400).json({ message: 'Assignment already submitted' });
    }

    const submission = {
      student: req.user._id,
      answers: req.body.answers,
      submittedAt: new Date(),
      isLate: new Date() > assignment.dueDate
    };

    assignment.submissions.push(submission);
    await assignment.save();

    res.json({
      message: 'Assignment submitted successfully',
      submission
    });
  } catch (error) {
    console.error('Submit assignment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
