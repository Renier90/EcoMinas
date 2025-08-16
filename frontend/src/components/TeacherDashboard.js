import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  BookOpen, 
  Users, 
  FileText, 
  TrendingUp, 
  PlusCircle, 
  Calendar, 
  CheckCircle, 
  Clock,
  Star,
  Edit,
  Eye,
  Award
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TeacherDashboard = ({ user }) => {
  const [stats, setStats] = useState({});
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [courseForm, setCourseForm] = useState({ title: '', description: '' });
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    description: '',
    course_id: '',
    due_date: '',
    max_score: 100
  });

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

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/courses`, courseForm);
      setCourseForm({ title: '', description: '' });
      setShowCreateCourse(false);
      fetchData();
    } catch (error) {
      console.error('Error creating course:', error);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/assignments`, assignmentForm);
      setAssignmentForm({
        title: '',
        description: '',
        course_id: '',
        due_date: '',
        max_score: 100
      });
      setShowCreateAssignment(false);
      fetchData();
    } catch (error) {
      console.error('Error creating assignment:', error);
    }
  };

  const handleGradeSubmission = async (submissionId, score, feedback) => {
    try {
      await axios.post(`${API}/submissions/${submissionId}/grade`, {
        score: parseInt(score),
        feedback
      });
      fetchData();
    } catch (error) {
      console.error('Error grading submission:', error);
    }
  };

  const getPendingSubmissions = () => {
    return submissions.filter(submission => submission.score === null);
  };

  const getRecentlyGraded = () => {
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Teacher Portal - {user.full_name} 👨‍🏫
                </h1>
                <p className="text-gray-600">Manage your courses and inspire your students</p>
              </div>
              <div className="hidden md:block">
                <img 
                  src="https://images.unsplash.com/photo-1581093199592-d3c46ae94f40?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwzfHxlZHVjYXRpb24lMjB0ZWNobm9sb2d5fGVufDB8fHx8MTc1NTMyNTUxOHww&ixlib=rb-4.1.0&q=85" 
                  alt="Teacher" 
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
                <p className="text-sm font-medium text-gray-600">Total Courses</p>
                <p className="text-3xl font-bold text-purple-600">{stats.total_courses || 0}</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-xl">
                <BookOpen className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Assignments</p>
                <p className="text-3xl font-bold text-blue-600">{stats.total_assignments || 0}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Student Submissions</p>
                <p className="text-3xl font-bold text-green-600">{stats.total_submissions || 0}</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <Users className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Grades</p>
                <p className="text-3xl font-bold text-orange-600">{stats.pending_grades || 0}</p>
              </div>
              <div className="p-3 bg-orange-100 rounded-xl">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => setShowCreateCourse(true)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            <div className="flex items-center justify-center space-x-3">
              <PlusCircle className="w-8 h-8" />
              <div className="text-left">
                <h3 className="text-xl font-bold">Create New Course</h3>
                <p className="text-white/80">Add a new course for your students</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setShowCreateAssignment(true)}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
          >
            <div className="flex items-center justify-center space-x-3">
              <FileText className="w-8 h-8" />
              <div className="text-left">
                <h3 className="text-xl font-bold">Create Assignment</h3>
                <p className="text-white/80">Add new assignments to your courses</p>
              </div>
            </div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-2 border border-white/20 shadow-xl mb-8">
          <div className="flex space-x-2 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'courses', label: 'My Courses', icon: BookOpen },
              { id: 'assignments', label: 'Assignments', icon: FileText },
              { id: 'grading', label: 'Grading', icon: Award }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-purple-500 text-white shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {activeTab === 'overview' && (
            <>
              {/* Pending Submissions */}
              <div className="lg:col-span-2">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-orange-500" />
                    Pending Submissions to Grade
                  </h3>
                  <div className="space-y-4">
                    {getPendingSubmissions().slice(0, 5).map((submission) => (
                      <div key={submission.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div>
                          <h4 className="font-medium text-gray-900">Student Submission</h4>
                          <p className="text-sm text-gray-600">
                            Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                          </p>
                        </div>
                        <button className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors">
                          Grade Now
                        </button>
                      </div>
                    ))}
                    {getPendingSubmissions().length === 0 && (
                      <p className="text-gray-500 text-center py-8">All submissions are graded! 🎉</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                    Recently Graded
                  </h3>
                  <div className="space-y-4">
                    {getRecentlyGraded().map((submission) => (
                      <div key={submission.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900">Student Work</p>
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
                    {getRecentlyGraded().length === 0 && (
                      <p className="text-gray-500 text-center py-4">No recent grades</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'courses' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">My Courses</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {courses.map((course) => (
                    <div key={course.id} className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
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
                          {course.students?.length || 0} students enrolled
                        </span>
                        <div className="flex space-x-2">
                          <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'assignments' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">My Assignments</h3>
                <div className="space-y-4">
                  {assignments.map((assignment) => {
                    const assignmentSubmissions = submissions.filter(s => s.assignment_id === assignment.id);
                    const gradedCount = assignmentSubmissions.filter(s => s.score !== null).length;
                    
                    return (
                      <div key={assignment.id} className="p-6 border border-gray-200 rounded-2xl hover:shadow-lg transition-all duration-300">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="text-lg font-semibold text-gray-900 mb-2">{assignment.title}</h4>
                            <p className="text-gray-600 mb-3">{assignment.description}</p>
                            <div className="flex items-center space-x-4 text-sm text-gray-500">
                              <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
                              <span>Max Score: {assignment.max_score}</span>
                              <span>Submissions: {assignmentSubmissions.length}</span>
                              <span>Graded: {gradedCount}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                              View Details
                            </button>
                            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                              Edit
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'grading' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Grading Center</h3>
                <div className="space-y-6">
                  {submissions.map((submission) => (
                    <div key={submission.id} className="p-6 border border-gray-200 rounded-2xl">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-1">Student Submission</h4>
                          <p className="text-sm text-gray-600">
                            Submitted: {new Date(submission.submitted_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          {submission.score !== null ? (
                            <div>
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
                            <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
                              Needs Grading
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-xl p-4 mb-4">
                        <p className="text-gray-700">{submission.content}</p>
                      </div>

                      {submission.score === null && (
                        <div className="flex space-x-4">
                          <input
                            type="number"
                            placeholder="Score (0-100)"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                          <input
                            type="text"
                            placeholder="Feedback (optional)"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                          <button
                            onClick={() => {
                              const score = document.querySelector('input[type="number"]').value;
                              const feedback = document.querySelector('input[type="text"]').value;
                              if (score) {
                                handleGradeSubmission(submission.id, score, feedback);
                              }
                            }}
                            className="px-6 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                          >
                            Grade
                          </button>
                        </div>
                      )}

                      {submission.feedback && (
                        <div className="mt-4 p-4 bg-purple-50 rounded-xl">
                          <p className="text-sm font-medium text-purple-900 mb-1">Your Feedback:</p>
                          <p className="text-purple-800">{submission.feedback}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Course Modal */}
      {showCreateCourse && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Create New Course</h3>
            <form onSubmit={handleCreateCourse}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Course Title</label>
                  <input
                    type="text"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({...courseForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({...courseForm, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent h-24"
                    required
                  />
                </div>
              </div>
              <div className="flex space-x-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateCourse(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Assignment Modal */}
      {showCreateAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Create New Assignment</h3>
            <form onSubmit={handleCreateAssignment}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Assignment Title</label>
                  <input
                    type="text"
                    value={assignmentForm.title}
                    onChange={(e) => setAssignmentForm({...assignmentForm, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Course</label>
                  <select
                    value={assignmentForm.course_id}
                    onChange={(e) => setAssignmentForm({...assignmentForm, course_id: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select a course</option>
                    {courses.map((course) => (
                      <option key={course.id} value={course.id}>{course.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={assignmentForm.description}
                    onChange={(e) => setAssignmentForm({...assignmentForm, description: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent h-20"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                  <input
                    type="datetime-local"
                    value={assignmentForm.due_date}
                    onChange={(e) => setAssignmentForm({...assignmentForm, due_date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Max Score</label>
                  <input
                    type="number"
                    value={assignmentForm.max_score}
                    onChange={(e) => setAssignmentForm({...assignmentForm, max_score: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <div className="flex space-x-4 mt-6">
                <button
                  type="button"
                  onClick={() => setShowCreateAssignment(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                >
                  Create Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;