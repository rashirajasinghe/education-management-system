const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Assignment title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Assignment description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Instructor is required']
  },
  type: {
    type: String,
    required: [true, 'Assignment type is required'],
    enum: ['essay', 'quiz', 'project', 'presentation', 'lab', 'discussion', 'other']
  },
  instructions: {
    type: String,
    required: [true, 'Instructions are required']
  },
  attachments: [{
    name: String,
    url: String,
    type: String,
    size: Number
  }],
  dueDate: {
    type: Date,
    required: [true, 'Due date is required']
  },
  availableFrom: {
    type: Date,
    default: Date.now
  },
  points: {
    type: Number,
    required: [true, 'Points are required'],
    min: [0, 'Points cannot be negative']
  },
  weight: {
    type: Number,
    required: [true, 'Weight is required'],
    min: [0, 'Weight cannot be negative'],
    max: [100, 'Weight cannot exceed 100']
  },
  isGroupAssignment: {
    type: Boolean,
    default: false
  },
  maxGroupSize: {
    type: Number,
    min: [2, 'Max group size must be at least 2'],
    default: 2
  },
  allowLateSubmissions: {
    type: Boolean,
    default: false
  },
  latePenalty: {
    type: Number,
    default: 0,
    min: [0, 'Late penalty cannot be negative'],
    max: [100, 'Late penalty cannot exceed 100']
  },
  rubric: [{
    criterion: {
      type: String,
      required: true
    },
    description: String,
    points: {
      type: Number,
      required: true
    },
    levels: [{
      level: String,
      description: String,
      points: Number
    }]
  }],
  questions: [{
    question: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['multiple-choice', 'true-false', 'short-answer', 'essay', 'file-upload'],
      required: true
    },
    options: [String], // for multiple choice
    correctAnswer: mongoose.Schema.Types.Mixed, // can be string, number, or array
    explanation: String,
    points: {
      type: Number,
      default: 1
    },
    required: {
      type: Boolean,
      default: true
    },
    order: {
      type: Number,
      required: true
    }
  }],
  submissions: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group'
    },
    answers: [{
      questionId: mongoose.Schema.Types.ObjectId,
      answer: mongoose.Schema.Types.Mixed,
      files: [{
        name: String,
        url: String,
        type: String,
        size: Number
      }]
    }],
    submittedAt: {
      type: Date,
      default: Date.now
    },
    isLate: {
      type: Boolean,
      default: false
    },
    grade: {
      score: Number,
      feedback: String,
      gradedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      gradedAt: Date,
      rubricScores: [{
        criterion: String,
        score: Number,
        feedback: String
      }]
    },
    status: {
      type: String,
      enum: ['submitted', 'graded', 'returned', 'late'],
      default: 'submitted'
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isPublished: {
    type: Boolean,
    default: false
  },
  aiGrading: {
    enabled: {
      type: Boolean,
      default: false
    },
    criteria: [{
      type: String,
      enum: ['grammar', 'content', 'structure', 'creativity', 'completeness']
    }],
    confidence: {
      type: Number,
      min: 0,
      max: 1
    }
  }
}, {
  timestamps: true
});

// Indexes
assignmentSchema.index({ course: 1 });
assignmentSchema.index({ instructor: 1 });
assignmentSchema.index({ dueDate: 1 });
assignmentSchema.index({ type: 1 });
assignmentSchema.index({ 'submissions.student': 1 });

// Virtual for submission count
assignmentSchema.virtual('submissionCount').get(function() {
  return this.submissions.length;
});

// Virtual for grading progress
assignmentSchema.virtual('gradingProgress').get(function() {
  const gradedCount = this.submissions.filter(sub => sub.grade.score !== undefined).length;
  return this.submissions.length > 0 ? (gradedCount / this.submissions.length) * 100 : 0;
});

// Method to check if assignment is overdue
assignmentSchema.methods.isOverdue = function() {
  return new Date() > this.dueDate;
};

// Method to get student submission
assignmentSchema.methods.getStudentSubmission = function(studentId) {
  return this.submissions.find(sub => sub.student.toString() === studentId.toString());
};

// Method to calculate late penalty
assignmentSchema.methods.calculateLatePenalty = function(submissionDate) {
  if (!this.allowLateSubmissions || submissionDate <= this.dueDate) {
    return 0;
  }
  
  const daysLate = Math.ceil((submissionDate - this.dueDate) / (1000 * 60 * 60 * 24));
  return Math.min(daysLate * this.latePenalty, 100);
};

module.exports = mongoose.model('Assignment', assignmentSchema);
