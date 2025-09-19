const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

class AIService {
  // Generate personalized learning content
  static async generatePersonalizedContent(userProfile, courseContent, learningStyle) {
    try {
      const prompt = `
        Based on the following user profile and course content, generate personalized learning material:
        
        User Profile:
        - Learning Level: ${userProfile.level}
        - Interests: ${userProfile.interests?.join(', ') || 'Not specified'}
        - Previous Performance: ${userProfile.performance || 'No data'}
        - Learning Style: ${learningStyle}
        
        Course Content:
        ${courseContent}
        
        Please generate:
        1. A personalized summary of the content
        2. Key concepts explained in a way that matches their learning style
        3. Practice questions tailored to their level
        4. Additional resources they might find helpful
        
        Format the response as JSON with the following structure:
        {
          "summary": "personalized summary",
          "keyConcepts": ["concept1", "concept2", ...],
          "practiceQuestions": [
            {
              "question": "question text",
              "options": ["option1", "option2", "option3", "option4"],
              "correctAnswer": 0,
              "explanation": "explanation text"
            }
          ],
          "additionalResources": [
            {
              "title": "resource title",
              "description": "resource description",
              "url": "resource url"
            }
          ]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2000
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('AI content generation error:', error);
      throw new Error('Failed to generate personalized content');
    }
  }

  // Generate smart course recommendations
  static async generateCourseRecommendations(userProfile, completedCourses, availableCourses) {
    try {
      const prompt = `
        Based on the user's profile and completed courses, recommend the best next courses:
        
        User Profile:
        - Role: ${userProfile.role}
        - Interests: ${userProfile.interests?.join(', ') || 'Not specified'}
        - Learning Level: ${userProfile.level}
        - Goals: ${userProfile.goals || 'Not specified'}
        
        Completed Courses:
        ${completedCourses.map(course => `- ${course.title} (${course.category})`).join('\n')}
        
        Available Courses:
        ${availableCourses.map(course => `- ${course.title} (${course.category}) - Level: ${course.level}`).join('\n')}
        
        Please recommend 5 courses with explanations. Format as JSON:
        {
          "recommendations": [
            {
              "courseId": "course_id",
              "title": "course title",
              "reason": "why this course is recommended",
              "confidence": 0.85,
              "priority": 1
            }
          ]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.6,
        max_tokens: 1500
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('AI recommendation error:', error);
      throw new Error('Failed to generate course recommendations');
    }
  }

  // Auto-grade assignments using AI
  static async autoGradeAssignment(assignment, submission) {
    try {
      const prompt = `
        Please grade the following assignment submission:
        
        Assignment: ${assignment.title}
        Instructions: ${assignment.instructions}
        Points Possible: ${assignment.points}
        
        Student Submission:
        ${submission.answers.map((answer, index) => 
          `Question ${index + 1}: ${answer.answer}`
        ).join('\n')}
        
        Please provide:
        1. A numerical score (0 to ${assignment.points})
        2. Detailed feedback
        3. Areas for improvement
        4. Strengths observed
        
        Format as JSON:
        {
          "score": 85,
          "feedback": "detailed feedback text",
          "strengths": ["strength1", "strength2"],
          "improvements": ["improvement1", "improvement2"],
          "confidence": 0.8
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
        max_tokens: 1000
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('AI grading error:', error);
      throw new Error('Failed to auto-grade assignment');
    }
  }

  // Generate quiz questions from content
  static async generateQuizQuestions(content, difficulty = 'medium', count = 5) {
    try {
      const prompt = `
        Generate ${count} quiz questions from the following content:
        
        Content: ${content}
        Difficulty: ${difficulty}
        
        Please create questions of different types (multiple choice, true/false, short answer).
        Format as JSON:
        {
          "questions": [
            {
              "type": "multiple-choice",
              "question": "question text",
              "options": ["option1", "option2", "option3", "option4"],
              "correctAnswer": 0,
              "explanation": "explanation text",
              "difficulty": "${difficulty}",
              "points": 1
            }
          ]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2000
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('AI quiz generation error:', error);
      throw new Error('Failed to generate quiz questions');
    }
  }

  // Generate course content outline
  static async generateCourseOutline(topic, level, duration) {
    try {
      const prompt = `
        Generate a comprehensive course outline for:
        Topic: ${topic}
        Level: ${level}
        Duration: ${duration} weeks
        
        Please create a detailed outline with modules, lessons, and learning objectives.
        Format as JSON:
        {
          "title": "Course Title",
          "description": "Course description",
          "learningObjectives": ["objective1", "objective2", ...],
          "modules": [
            {
              "title": "Module Title",
              "description": "Module description",
              "lessons": [
                {
                  "title": "Lesson Title",
                  "description": "Lesson description",
                  "duration": 30,
                  "objectives": ["objective1", "objective2"]
                }
              ]
            }
          ]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.6,
        max_tokens: 3000
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('AI course outline generation error:', error);
      throw new Error('Failed to generate course outline');
    }
  }

  // Analyze learning patterns and provide insights
  static async analyzeLearningPatterns(userId, performanceData) {
    try {
      const prompt = `
        Analyze the following learning performance data and provide insights:
        
        User ID: ${userId}
        Performance Data: ${JSON.stringify(performanceData, null, 2)}
        
        Please provide:
        1. Learning strengths and weaknesses
        2. Recommended study strategies
        3. Areas that need more attention
        4. Optimal study schedule suggestions
        
        Format as JSON:
        {
          "strengths": ["strength1", "strength2"],
          "weaknesses": ["weakness1", "weakness2"],
          "recommendations": ["recommendation1", "recommendation2"],
          "studySchedule": {
            "optimalTimes": ["morning", "evening"],
            "sessionLength": 45,
            "breakFrequency": 15
          },
          "focusAreas": ["area1", "area2"]
        }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
        max_tokens: 1500
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      console.error('AI learning analysis error:', error);
      throw new Error('Failed to analyze learning patterns');
    }
  }
}

module.exports = AIService;
