const express = require('express');
const { body, validationResult } = require('express-validator');
const AIService = require('../utils/aiService');
const { authenticateToken } = require('../middleware/auth');
const Course = require('../models/Course');
const User = require('../models/User');
const Assignment = require('../models/Assignment');

const router = express.Router();

// @route   POST /api/ai/generate-content
// @desc    Generate personalized learning content
// @access  Private
router.post('/generate-content', [
  authenticateToken,
  body('courseId').isMongoId().withMessage('Valid course ID is required'),
  body('learningStyle').isIn(['visual', 'auditory', 'kinesthetic', 'reading']).withMessage('Valid learning style is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { courseId, learningStyle } = req.body;

    // Get course content
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if user is enrolled
    const isEnrolled = course.enrolledStudents?.some(enrollment => 
      enrollment.user.toString() === req.user._id.toString()
    );

    if (!isEnrolled && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. You are not enrolled in this course' });
    }

    // Get user profile
    const userProfile = {
      level: req.user.preferences?.level || 'intermediate',
      interests: req.user.preferences?.interests || [],
      performance: req.user.preferences?.performance || 'average'
    };

    // Generate course content summary
    const courseContent = course.modules.map(module => 
      `${module.title}: ${module.description}`
    ).join('\n');

    const personalizedContent = await AIService.generatePersonalizedContent(
      userProfile,
      courseContent,
      learningStyle
    );

    res.json({
      message: 'Personalized content generated successfully',
      content: personalizedContent
    });

  } catch (error) {
    console.error('AI content generation error:', error);
    res.status(500).json({ message: 'Failed to generate personalized content' });
  }
});

// @route   GET /api/ai/recommendations
// @desc    Get course recommendations
// @access  Private
router.get('/recommendations', authenticateToken, async (req, res) => {
  try {
    // Get user's completed courses
    const completedCourses = await Course.find({
      'enrolledStudents.user': req.user._id,
      'enrolledStudents.status': 'completed'
    }).select('title category level');

    // Get available courses (not enrolled)
    const availableCourses = await Course.find({
      isPublished: true,
      isActive: true,
      'enrolledStudents.user': { $ne: req.user._id }
    }).select('title category level description');

    // Get user profile
    const userProfile = {
      role: req.user.role,
      interests: req.user.preferences?.interests || [],
      level: req.user.preferences?.level || 'intermediate',
      goals: req.user.preferences?.goals || []
    };

    const recommendations = await AIService.generateCourseRecommendations(
      userProfile,
      completedCourses,
      availableCourses
    );

    res.json({
      message: 'Recommendations generated successfully',
      recommendations: recommendations.recommendations
    });

  } catch (error) {
    console.error('AI recommendations error:', error);
    res.status(500).json({ message: 'Failed to generate recommendations' });
  }
});

// @route   POST /api/ai/auto-grade
// @desc    Auto-grade assignment using AI
// @access  Private
router.post('/auto-grade', [
  authenticateToken,
  body('assignmentId').isMongoId().withMessage('Valid assignment ID is required'),
  body('submissionId').isMongoId().withMessage('Valid submission ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { assignmentId, submissionId } = req.body;

    // Get assignment
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    // Check if user is instructor
    if (assignment.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Only instructors can grade assignments' });
    }

    // Get submission
    const submission = assignment.submissions.id(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check if already graded
    if (submission.grade.score !== undefined) {
      return res.status(400).json({ message: 'Assignment already graded' });
    }

    const aiGrade = await AIService.autoGradeAssignment(assignment, submission);

    // Update submission with AI grade
    submission.grade = {
      score: aiGrade.score,
      feedback: aiGrade.feedback,
      gradedBy: req.user._id,
      gradedAt: new Date()
    };
    submission.status = 'graded';

    await assignment.save();

    res.json({
      message: 'Assignment auto-graded successfully',
      grade: {
        score: aiGrade.score,
        feedback: aiGrade.feedback,
        strengths: aiGrade.strengths,
        improvements: aiGrade.improvements,
        confidence: aiGrade.confidence
      }
    });

  } catch (error) {
    console.error('AI auto-grading error:', error);
    res.status(500).json({ message: 'Failed to auto-grade assignment' });
  }
});

// @route   POST /api/ai/generate-quiz
// @desc    Generate quiz questions from content
// @access  Private
router.post('/generate-quiz', [
  authenticateToken,
  body('content').notEmpty().withMessage('Content is required'),
  body('difficulty').isIn(['easy', 'medium', 'hard']).withMessage('Valid difficulty level is required'),
  body('count').isInt({ min: 1, max: 20 }).withMessage('Count must be between 1 and 20')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { content, difficulty, count } = req.body;

    const quizQuestions = await AIService.generateQuizQuestions(content, difficulty, count);

    res.json({
      message: 'Quiz questions generated successfully',
      questions: quizQuestions.questions
    });

  } catch (error) {
    console.error('AI quiz generation error:', error);
    res.status(500).json({ message: 'Failed to generate quiz questions' });
  }
});

// @route   POST /api/ai/generate-course-outline
// @desc    Generate course outline using AI
// @access  Private
router.post('/generate-course-outline', [
  authenticateToken,
  body('topic').notEmpty().withMessage('Topic is required'),
  body('level').isIn(['beginner', 'intermediate', 'advanced', 'expert']).withMessage('Valid level is required'),
  body('duration').isInt({ min: 1, max: 52 }).withMessage('Duration must be between 1 and 52 weeks')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { topic, level, duration } = req.body;

    // Check if user is instructor or admin
    if (!['instructor', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Only instructors can generate course outlines' });
    }

    const courseOutline = await AIService.generateCourseOutline(topic, level, duration);

    res.json({
      message: 'Course outline generated successfully',
      outline: courseOutline
    });

  } catch (error) {
    console.error('AI course outline generation error:', error);
    res.status(500).json({ message: 'Failed to generate course outline' });
  }
});

// @route   GET /api/ai/learning-analysis
// @desc    Get learning pattern analysis
// @access  Private
router.get('/learning-analysis', authenticateToken, async (req, res) => {
  try {
    // Get user's performance data
    const performanceData = await User.findById(req.user._id)
      .populate('enrolledCourses.course', 'title category level')
      .select('enrolledCourses achievements');

    const analysis = await AIService.analyzeLearningPatterns(req.user._id, performanceData);

    res.json({
      message: 'Learning analysis completed successfully',
      analysis
    });

  } catch (error) {
    console.error('AI learning analysis error:', error);
    res.status(500).json({ message: 'Failed to analyze learning patterns' });
  }
});

// @route   POST /api/ai/chat-assistant
// @desc    AI chat assistant for course help
// @access  Private
router.post('/chat-assistant', [
  authenticateToken,
  body('message').notEmpty().withMessage('Message is required'),
  body('courseId').optional().isMongoId().withMessage('Valid course ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { message, courseId } = req.body;

    let courseContext = '';
    if (courseId) {
      const course = await Course.findById(courseId).select('title description modules');
      if (course) {
        courseContext = `Course: ${course.title}\nDescription: ${course.description}\n`;
      }
    }

    const prompt = `
      You are an AI learning assistant for an Education Management System. 
      Help the student with their question about the course or learning in general.
      
      ${courseContext}
      
      Student Question: ${message}
      
      Please provide a helpful, educational response that:
      1. Directly addresses their question
      2. Provides clear explanations
      3. Suggests additional resources if relevant
      4. Encourages further learning
      
      Keep the response concise but comprehensive.
    `;

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    });

    res.json({
      message: 'AI assistant response generated',
      response: response.choices[0].message.content
    });

  } catch (error) {
    console.error('AI chat assistant error:', error);
    res.status(500).json({ message: 'Failed to get AI assistant response' });
  }
});

module.exports = router;
