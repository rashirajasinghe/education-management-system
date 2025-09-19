import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Star, Clock, Users, BookOpen, Play, CheckCircle } from 'lucide-react';
import { courseService } from '../services/courseService';

const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const { data: course, isLoading } = useQuery(
    ['course', id],
    () => courseService.getCourse(id!),
    {
      enabled: !!id,
    }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Course not found</h2>
          <p className="text-gray-600">The course you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="card mb-8">
              <img
                src={course.banner || course.thumbnail || '/api/placeholder/800/400'}
                alt={course.title}
                className="w-full h-64 object-cover rounded-lg mb-6"
              />
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>
              <p className="text-gray-600 text-lg mb-6">{course.description}</p>
              
              <div className="flex items-center space-x-6 mb-6">
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-yellow-400 fill-current" />
                  <span className="ml-1 text-gray-700">
                    {course.rating.average.toFixed(1)} ({course.rating.count} reviews)
                  </span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <span className="ml-1 text-gray-700">{course.duration} weeks</span>
                </div>
                <div className="flex items-center">
                  <Users className="h-5 w-5 text-gray-400" />
                  <span className="ml-1 text-gray-700">{course.enrollmentCount} students</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {course.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Course Content */}
            <div className="card mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Course Content</h2>
              <div className="space-y-4">
                {course.modules.map((module, moduleIndex) => (
                  <div key={module.id} className="border border-gray-200 rounded-lg">
                    <div className="p-4 bg-gray-50 rounded-t-lg">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Module {moduleIndex + 1}: {module.title}
                      </h3>
                      {module.description && (
                        <p className="text-gray-600 mt-1">{module.description}</p>
                      )}
                    </div>
                    <div className="p-4">
                      <div className="space-y-3">
                        {module.lessons.map((lesson, lessonIndex) => (
                          <div key={lesson.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                            <div className="flex items-center">
                              <Play className="h-5 w-5 text-gray-400 mr-3" />
                              <div>
                                <h4 className="text-sm font-medium text-gray-900">
                                  {lesson.title}
                                </h4>
                                {lesson.duration && (
                                  <p className="text-xs text-gray-500">
                                    {lesson.duration} minutes
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center">
                              {lesson.isFree && (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full mr-2">
                                  Free
                                </span>
                              )}
                              <CheckCircle className="h-5 w-5 text-gray-300" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Reviews */}
            {course.reviews.length > 0 && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Student Reviews</h2>
                <div className="space-y-4">
                  {course.reviews.map((review) => (
                    <div key={review.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                      <div className="flex items-center mb-2">
                        <img
                          src={review.user.avatar || '/api/placeholder/40/40'}
                          alt={review.user.firstName}
                          className="w-10 h-10 rounded-full mr-3"
                        />
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">
                            {review.user.firstName} {review.user.lastName}
                          </h4>
                          <div className="flex items-center">
                            {Array.from({ length: 5 }, (_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating
                                    ? 'text-yellow-400 fill-current'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-gray-600">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="card sticky top-8">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  ${course.price}
                </div>
                <button className="w-full btn-primary mb-4">
                  Enroll Now
                </button>
                <p className="text-sm text-gray-500">
                  30-day money-back guarantee
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">What you'll learn</h3>
                  <ul className="space-y-2">
                    {course.learningObjectives.map((objective, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-600">{objective}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Course includes</h3>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <BookOpen className="h-4 w-4 mr-2" />
                      {course.modules.reduce((total, module) => total + module.lessons.length, 0)} lessons
                    </li>
                    <li className="flex items-center">
                      <Clock className="h-4 w-4 mr-2" />
                      {course.modules.reduce((total, module) => 
                        total + module.lessons.reduce((moduleTotal, lesson) => 
                          moduleTotal + (lesson.duration || 0), 0), 0
                      )} minutes of content
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Certificate of completion
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
