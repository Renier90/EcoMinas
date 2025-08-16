import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BookOpen, 
  Calendar, 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  PlusCircle,
  Star,
  Award
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const StudentDashboard = ({ user }) => {
  const [stats, setStats] = useState({});
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, coursesRes, assignmentsRes, submissionsRes] = await Promise.all([
        axios.get(`${API}/dashboard/stats`),
        axios.get(`${API}/courses`),
        axios.get(`${API}/assignments`),
        axios.get(`${API}/submissions`)
      ]);

      setStats(statsRes.data);
      setCourses(coursesRes.data);
      setAssignments(assignmentsRes.data);
      setSubmissions(submissionsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollCourse = async (courseId) => {
    try {
      await axios.post(`${API}/courses/${courseId}/enroll`);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error enrolling in course:', error);
    }
  };

  const getUpcomingAssignments = () => {
    const today = new Date();
    return assignments
      .filter(assignment => new Date(assignment.due_date) > today)
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
      .slice(0, 5);
  };

  const getRecentGrades = () => {
    return submissions
      .filter(submission => submission.score !== null)
      .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
      .slice(0, 5);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Welcome back, {user.full_name}! 🎓
                </h1>
                <p className="text-gray-600">Ready to continue your learning journey?</p>
              </div>
              <div className="hidden md:block">
                <img 
                  src="https://images.unsplash.com/photo-1610484826917-0f101a7bf7f4?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHw0fHxlZHVjYXRpb24lMjB0ZWNobm9sb2d5fGVufDB8fHx8MTc1NTMyNTUxOHww&ixlib=rb-4.1.0&q=85" 
                  alt="Student learning" 
                  className="w-32 h-32 rounded-2xl object-cover shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Enrolled Courses</p>
                <p className="text-3xl font-bold text-blue-600">{stats.enrolled_courses || 0}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Submissions</p>
                <p className="text-3xl font-bold text-green-600">{stats.total_submissions || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Graded Assignments</p>
                <p className="text-3xl font-bold text-purple-600">{stats.graded_submissions || 0}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-xl">
                <CheckCircle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Tasks</p>
                <p className="text-3xl font-bold text-orange-600">{stats.pending_assignments || 0}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-xl">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-2 border border-white/20 shadow-xl mb-8">
          <div className="flex space-x-2">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'courses', label: 'My Courses', icon: BookOpen },
              { id: 'assignments', label: 'Assignments', icon: FileText },
              { id: 'grades', label: 'Grades', icon: Award }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-blue-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Based on Active Tab */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {activeTab === 'overview' && (
            <>
              {/* Upcoming Assignments */}
              <div className="lg:col-span-2">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2 text-orange-500" />
                    Upcoming Assignments
                  </h3>
                  <div className="space-y-4">
                    {getUpcomingAssignments().map((assignment) => (
                      <div key={assignment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div>
                          <h4 className="font-medium text-gray-900">{assignment.title}</h4>
                          <p className="text-sm text-gray-600">Due: {new Date(assignment.due_date).toLocaleDateString()}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                            {Math.ceil((new Date(assignment.due_date) - new Date()) / (1000 * 60 * 60 * 24))} days left
                          </span>
                        </div>
                      </div>
                    ))}
                    {getUpcomingAssignments().length === 0 && (
                      <p className="text-gray-500 text-center py-8">No upcoming assignments</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Grades */}
              <div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Star className="w-5 h-5 mr-2 text-yellow-500" />
                    Recent Grades
                  </h3>
                  <div className="space-y-4">
                    {getRecentGrades().map((submission) => (
                      <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">Assignment</p>
                          <p className="text-xs text-gray-600">
                            {new Date(submission.submitted_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`text-lg font-bold ${
                            submission.score >= 90 ? 'text-green-600' :
                            submission.score >= 80 ? 'text-blue-600' :
                            submission.score >= 70 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {submission.score}%
                          </span>
                        </div>
                      </div>
                    ))}
                    {getRecentGrades().length === 0 && (
                      <p className="text-gray-500 text-center py-4">No grades yet</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'courses' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">My Enrolled Courses</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map((course) => (
                    <div key={course.id} className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
                      <div className="flex items-center justify-between mb-4">
                        <BookOpen className="w-8 h-8" />
                        <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
                          Active
                        </span>
                      </div>
                      <h4 className="text-xl font-bold mb-2">{course.title}</h4>
                      <p className="text-white/80 mb-4 line-clamp-2">{course.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-white/60">
                          {course.students?.length || 0} students
                        </span>
                        <button className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-medium transition-colors">
                          View Course
                        </button>
                      </div>
                    </div>
                  ))}
                  {courses.length === 0 && (
                    <div className="col-span-full text-center py-12">
                      <BookOpen className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-500 text-lg">No courses enrolled yet</p>
                      <p className="text-gray-400">Browse and enroll in courses to get started</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'assignments' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">All Assignments</h3>
                <div className="space-y-4">
                  {assignments.map((assignment) => {
                    const isOverdue = new Date(assignment.due_date) < new Date();
                    const submission = submissions.find(s => s.assignment_id === assignment.id);
                    
                    return (
                      <div key={assignment.id} className="p-6 border border-gray-200 rounded-2xl hover:shadow-lg transition-all duration-300">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="text-lg font-semibold text-gray-900">{assignment.title}</h4>
                              {submission && (
                                <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                  Submitted
                                </span>
                              )}
                              {isOverdue && !submission && (
                                <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                                  Overdue
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600 mb-3">{assignment.description}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
                              <span>Max Score: {assignment.max_score}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            {submission ? (
                              <div>
                                {submission.score !== null ? (
                                  <div className="text-center">
                                    <span className={`text-2xl font-bold ${
                                      submission.score >= 90 ? 'text-green-600' :
                                      submission.score >= 80 ? 'text-blue-600' :
                                      submission.score >= 70 ? 'text-yellow-600' : 'text-red-600'
                                    }`}>
                                      {submission.score}%
                                    </span>
                                    <p className="text-xs text-gray-500">Graded</p>
                                  </div>
                                ) : (
                                  <span className="text-yellow-600 font-medium">Pending Grade</span>
                                )}
                              </div>
                            ) : (
                              <button className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                                isOverdue 
                                  ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                                  : 'bg-blue-500 text-white hover:bg-blue-600'
                              }`}>
                                {isOverdue ? 'Overdue' : 'Submit'}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {assignments.length === 0 && (
                    <div className="text-center py-12">
                      <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-500 text-lg">No assignments available</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'grades' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Grade Report</h3>
                <div className="space-y-4">
                  {submissions.filter(s => s.score !== null).map((submission) => (
                    <div key={submission.id} className="p-6 border border-gray-200 rounded-2xl">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-1">Assignment</h4>
                          <p className="text-sm text-gray-600">
                            Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-3xl font-bold mb-1 ${
                            submission.score >= 90 ? 'text-green-600' :
                            submission.score >= 80 ? 'text-blue-600' :
                            submission.score >= 70 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {submission.score}%
                          </div>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < Math.floor(submission.score / 20) 
                                    ? 'text-yellow-400 fill-current' 
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      {submission.feedback && (
                        <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                          <p className="text-sm font-medium text-blue-900 mb-1">Teacher Feedback:</p>
                          <p className="text-blue-800">{submission.feedback}</p>
                        </div>
                      )}
                    </div>
                  ))}
                  {submissions.filter(s => s.score !== null).length === 0 && (
                    <div className="text-center py-12">
                      <Award className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                      <p className="text-gray-500 text-lg">No grades available yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;