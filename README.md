# Education Management System (LMS) with AI Features

A comprehensive Learning Management System built with modern technologies and AI-powered features to enhance the educational experience.

## 🚀 Features

### Core LMS Features
- **User Management**: Student, Instructor, and Admin roles with secure authentication
- **Course Management**: Create, manage, and publish courses with rich content
- **Assignment System**: Create assignments, quizzes, and projects with auto-grading
- **Grade Management**: Track student progress and generate reports
- **Real-time Communication**: WebSocket-based notifications and live updates

### AI-Powered Features
- **Personalized Learning**: AI-generated content tailored to individual learning styles
- **Smart Recommendations**: Course suggestions based on user preferences and performance
- **Auto-Grading**: AI-powered assignment grading with detailed feedback
- **Content Generation**: AI-assisted course outline and quiz question generation
- **Learning Analytics**: AI-driven insights into learning patterns and progress

### Modern UI/UX
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark/Light Theme**: User preference-based theme switching
- **Interactive Components**: Rich user interface with smooth animations
- **Accessibility**: WCAG compliant design for inclusive learning

## 🛠️ Technology Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Socket.io** for real-time features
- **OpenAI API** for AI features
- **Nodemailer** for email notifications

### Frontend
- **React 18** with TypeScript
- **React Router** for navigation
- **React Query** for data fetching
- **React Hook Form** for form management
- **Tailwind CSS** for styling
- **Lucide React** for icons

### Development Tools
- **ESLint** and **Prettier** for code quality
- **Jest** for testing
- **Concurrently** for running multiple processes

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- OpenAI API key

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Configure environment variables in `.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/education_lms
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
OPENAI_API_KEY=your_openai_api_key_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:3000
```

5. Start the server:
```bash
npm run dev
```

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Configure environment variables in `.env.local`:
```env
REACT_APP_API_URL=http://localhost:5000
```

5. Start the development server:
```bash
npm start
```

### Quick Start

From the root directory, you can install all dependencies and start both servers:

```bash
npm run install-all
npm run dev
```

## 🚀 Usage

### For Students
1. **Register/Login**: Create an account or sign in
2. **Browse Courses**: Explore available courses with filters and search
3. **Enroll in Courses**: Join courses that interest you
4. **Track Progress**: Monitor your learning journey and achievements
5. **Submit Assignments**: Complete and submit assignments
6. **View Grades**: Check your grades and feedback

### For Instructors
1. **Create Courses**: Design comprehensive courses with modules and lessons
2. **Manage Content**: Add videos, documents, and interactive content
3. **Create Assignments**: Set up assignments, quizzes, and projects
4. **Grade Submissions**: Review and grade student work
5. **Monitor Progress**: Track student engagement and performance
6. **Use AI Features**: Leverage AI for content generation and auto-grading

### For Administrators
1. **User Management**: Oversee all users and their roles
2. **Course Oversight**: Monitor all courses and their quality
3. **System Analytics**: View platform-wide statistics and insights
4. **Content Moderation**: Ensure content quality and compliance

## 🤖 AI Features

### Personalized Learning
- AI analyzes learning patterns and preferences
- Generates personalized content summaries
- Provides tailored practice questions
- Suggests additional resources

### Smart Recommendations
- Course recommendations based on interests and goals
- Learning path suggestions
- Resource recommendations
- Study schedule optimization

### Auto-Grading
- AI-powered assignment grading
- Detailed feedback generation
- Rubric-based scoring
- Confidence scoring for transparency

### Content Generation
- AI-assisted course outline creation
- Quiz question generation
- Learning objective suggestions
- Content enhancement recommendations

## 📊 Database Schema

### Core Models
- **User**: Student, instructor, and admin profiles
- **Course**: Course information, modules, and lessons
- **Assignment**: Assignments, quizzes, and projects
- **Grade**: Student grades and feedback
- **Enrollment**: Student-course relationships

### AI Integration
- **Learning Analytics**: AI-generated insights
- **Recommendation Engine**: Smart suggestions
- **Content Generation**: AI-created materials

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Input Validation**: Comprehensive data validation
- **Rate Limiting**: API rate limiting for security
- **CORS Protection**: Cross-origin request security
- **Helmet.js**: Security headers

## 🧪 Testing

Run tests for both backend and frontend:

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

## 📈 Performance

- **Database Indexing**: Optimized queries with proper indexing
- **Caching**: React Query for efficient data caching
- **Image Optimization**: Optimized image loading
- **Code Splitting**: Lazy loading for better performance
- **Compression**: Gzip compression for API responses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- OpenAI for AI capabilities
- MongoDB for database services
- React team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- All open-source contributors

## 📞 Support

For support, email support@educationlms.com or create an issue in the repository.

## 🔮 Future Enhancements

- **Mobile App**: React Native mobile application
- **Video Conferencing**: Integrated video calls for live sessions
- **Advanced Analytics**: More detailed learning analytics
- **Gamification**: Points, badges, and leaderboards
- **Multi-language Support**: Internationalization
- **Advanced AI**: More sophisticated AI features

---

Built with ❤️ for the future of education
