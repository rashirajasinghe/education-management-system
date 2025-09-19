const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [200, 'Course title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [300, 'Short description cannot exceed 300 characters']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Instructor is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'programming', 'mathematics', 'science', 'language', 'business',
      'design', 'music', 'photography', 'health', 'other'
    ]
  },
  level: {
    type: String,
    required: [true, 'Level is required'],
    enum: ['beginner', 'intermediate', 'advanced', 'expert']
  },
  duration: {
    type: Number, // in weeks
    required: [true, 'Duration is required'],
    min: [1, 'Duration must be at least 1 week']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD']
  },
  thumbnail: {
    type: String,
    default: ''
  },
  banner: {
    type: String,
    default: ''
  },
  tags: [{
    type: String,
    trim: true
  }],
  prerequisites: [{
    type: String,
    trim: true
  }],
  learningObjectives: [{
    type: String,
    required: true,
    trim: true
  }],
  modules: [{
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: String,
    order: {
      type: Number,
      required: true
    },
    lessons: [{
      title: {
        type: String,
        required: true,
        trim: true
      },
      description: String,
      content: {
        type: String,
        required: true
      },
      videoUrl: String,
      duration: Number, // in minutes
      order: {
        type: Number,
        required: true
      },
      isFree: {
        type: Boolean,
        default: false
      },
      resources: [{
        title: String,
        url: String,
        type: {
          type: String,
          enum: ['pdf', 'doc', 'video', 'link', 'other']
        }
      }],
      quiz: {
        questions: [{
          question: String,
          options: [String],
          correctAnswer: Number,
          explanation: String,
          points: {
            type: Number,
            default: 1
          }
        }],
        passingScore: {
          type: Number,
          default: 70
        },
        timeLimit: Number // in minutes
      }
    }]
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [1000, 'Review comment cannot exceed 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  startDate: {
    type: Date
  },
  endDate: {
    type: Date
  },
  maxStudents: {
    type: Number,
    default: 0 // 0 means unlimited
  },
  certificate: {
    enabled: {
      type: Boolean,
      default: false
    },
    template: String,
    requirements: {
      minScore: {
        type: Number,
        default: 70
      },
      minAttendance: {
        type: Number,
        default: 80
      }
    }
  },
  aiFeatures: {
    personalizedContent: {
      type: Boolean,
      default: false
    },
    smartRecommendations: {
      type: Boolean,
      default: false
    },
    autoGrading: {
      type: Boolean,
      default: false
    },
    contentGeneration: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ instructor: 1 });
courseSchema.index({ category: 1 });
courseSchema.index({ level: 1 });
courseSchema.index({ isPublished: 1, isActive: 1 });
courseSchema.index({ 'rating.average': -1 });
courseSchema.index({ enrollmentCount: -1 });

// Virtual for total lessons count
courseSchema.virtual('totalLessons').get(function() {
  return this.modules.reduce((total, module) => total + module.lessons.length, 0);
});

// Virtual for total duration
courseSchema.virtual('totalDuration').get(function() {
  return this.modules.reduce((total, module) => {
    return total + module.lessons.reduce((moduleTotal, lesson) => {
      return moduleTotal + (lesson.duration || 0);
    }, 0);
  }, 0);
});

// Method to update rating
courseSchema.methods.updateRating = function() {
  if (this.reviews.length === 0) {
    this.rating.average = 0;
    this.rating.count = 0;
  } else {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.rating.average = Math.round((totalRating / this.reviews.length) * 10) / 10;
    this.rating.count = this.reviews.length;
  }
};

// Method to check if user is enrolled
courseSchema.methods.isUserEnrolled = function(userId) {
  return this.enrolledStudents.some(enrollment => 
    enrollment.user.toString() === userId.toString()
  );
};

module.exports = mongoose.model('Course', courseSchema);
