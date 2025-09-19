const mongoose = require('mongoose');

const gradeSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment'
  },
  type: {
    type: String,
    required: [true, 'Grade type is required'],
    enum: ['assignment', 'quiz', 'exam', 'participation', 'project', 'final']
  },
  title: {
    type: String,
    required: [true, 'Grade title is required'],
    trim: true
  },
  pointsEarned: {
    type: Number,
    required: [true, 'Points earned is required'],
    min: [0, 'Points earned cannot be negative']
  },
  pointsPossible: {
    type: Number,
    required: [true, 'Points possible is required'],
    min: [0, 'Points possible cannot be negative']
  },
  percentage: {
    type: Number,
    required: true,
    min: [0, 'Percentage cannot be negative'],
    max: [100, 'Percentage cannot exceed 100']
  },
  letterGrade: {
    type: String,
    enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F', 'P', 'NP', 'I', 'W']
  },
  feedback: {
    type: String,
    maxlength: [2000, 'Feedback cannot exceed 2000 characters']
  },
  gradedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Graded by is required']
  },
  gradedAt: {
    type: Date,
    default: Date.now
  },
  isLate: {
    type: Boolean,
    default: false
  },
  latePenalty: {
    type: Number,
    default: 0,
    min: [0, 'Late penalty cannot be negative'],
    max: [100, 'Late penalty cannot exceed 100']
  },
  rubricScores: [{
    criterion: {
      type: String,
      required: true
    },
    pointsEarned: {
      type: Number,
      required: true,
      min: 0
    },
    pointsPossible: {
      type: Number,
      required: true,
      min: 0
    },
    feedback: String
  }],
  aiGraded: {
    type: Boolean,
    default: false
  },
  aiConfidence: {
    type: Number,
    min: 0,
    max: 1
  },
  aiFeedback: String,
  isExcused: {
    type: Boolean,
    default: false
  },
  excusedReason: String,
  excusedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  excusedAt: Date,
  isDropped: {
    type: Boolean,
    default: false
  },
  droppedReason: String,
  droppedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  droppedAt: Date,
  isVisible: {
    type: Boolean,
    default: true
  },
  releasedAt: {
    type: Date,
    default: Date.now
  },
  comments: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    comment: {
      type: String,
      required: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isInstructor: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
gradeSchema.index({ student: 1, course: 1 });
gradeSchema.index({ course: 1, type: 1 });
gradeSchema.index({ assignment: 1 });
gradeSchema.index({ gradedBy: 1 });
gradeSchema.index({ gradedAt: -1 });

// Calculate percentage before saving
gradeSchema.pre('save', function(next) {
  if (this.pointsPossible > 0) {
    this.percentage = Math.round((this.pointsEarned / this.pointsPossible) * 100 * 100) / 100;
  } else {
    this.percentage = 0;
  }
  next();
});

// Calculate letter grade based on percentage
gradeSchema.pre('save', function(next) {
  if (this.percentage >= 97) this.letterGrade = 'A+';
  else if (this.percentage >= 93) this.letterGrade = 'A';
  else if (this.percentage >= 90) this.letterGrade = 'A-';
  else if (this.percentage >= 87) this.letterGrade = 'B+';
  else if (this.percentage >= 83) this.letterGrade = 'B';
  else if (this.percentage >= 80) this.letterGrade = 'B-';
  else if (this.percentage >= 77) this.letterGrade = 'C+';
  else if (this.percentage >= 73) this.letterGrade = 'C';
  else if (this.percentage >= 70) this.letterGrade = 'C-';
  else if (this.percentage >= 67) this.letterGrade = 'D+';
  else if (this.percentage >= 63) this.letterGrade = 'D';
  else if (this.percentage >= 60) this.letterGrade = 'D-';
  else this.letterGrade = 'F';
  
  next();
});

// Virtual for grade status
gradeSchema.virtual('status').get(function() {
  if (this.isExcused) return 'excused';
  if (this.isDropped) return 'dropped';
  if (this.isLate) return 'late';
  return 'normal';
});

// Method to calculate weighted score
gradeSchema.methods.calculateWeightedScore = function(weight) {
  return (this.percentage / 100) * weight;
};

// Method to add comment
gradeSchema.methods.addComment = function(authorId, comment, isInstructor = false) {
  this.comments.push({
    author: authorId,
    comment: comment,
    isInstructor: isInstructor
  });
  return this.save();
};

// Static method to get student's course average
gradeSchema.statics.getCourseAverage = async function(studentId, courseId) {
  const grades = await this.find({
    student: studentId,
    course: courseId,
    isExcused: false,
    isDropped: false,
    isVisible: true
  });
  
  if (grades.length === 0) return 0;
  
  const totalWeightedScore = grades.reduce((sum, grade) => {
    const weight = grade.assignment?.weight || 1;
    return sum + grade.calculateWeightedScore(weight);
  }, 0);
  
  const totalWeight = grades.reduce((sum, grade) => {
    return sum + (grade.assignment?.weight || 1);
  }, 0);
  
  return totalWeight > 0 ? Math.round((totalWeightedScore / totalWeight) * 100) / 100 : 0;
};

module.exports = mongoose.model('Grade', gradeSchema);
