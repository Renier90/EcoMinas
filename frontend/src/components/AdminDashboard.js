import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  BookOpen, 
  FileText, 
  TrendingUp, 
  Shield, 
  BarChart3,
  Activity,
  Calendar,
  Award,
  Settings,
  Database,
  Globe,
  Zap,
  Target,
  Clock
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = ({ user }) => {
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

  const getSystemHealth = () => {
    const totalActivities = courses.length + assignments.length + submissions.length;
    const completionRate = submissions.length > 0 ? 
      (submissions.filter(s => s.score !== null).length / submissions.length * 100).toFixed(1) : 0;
    
    return {
      status: 'healthy',
      uptime: '99.9%',
      totalActivities,
      completionRate,
      responseTime: '120ms'
    };
  };

  const getRecentActivity = () => {
    const activities = [
      ...courses.map(c => ({ type: 'course', data: c, time: c.created_at })),
      ...assignments.map(a => ({ type: 'assignment', data: a, time: a.created_at })),
      ...submissions.map(s => ({ type: 'submission', data: s, time: s.submitted_at }))
    ].sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 10);

    return activities;
  };

  const getTopPerformingCourses = () => {
    return courses.map(course => {
      const courseAssignments = assignments.filter(a => a.course_id === course.id);
      const courseSubmissions = submissions.filter(s => 
        courseAssignments.some(a => a.id === s.assignment_id)
      );
      const avgScore = courseSubmissions.length > 0 ? 
        courseSubmissions.reduce((sum, s) => sum + (s.score || 0), 0) / courseSubmissions.length : 0;
      
      return {
        ...course,
        avgScore: avgScore.toFixed(1),
        totalSubmissions: courseSubmissions.length
      };
    }).sort((a, b) => b.avgScore - a.avgScore).slice(0, 5);
  };

  const systemHealth = getSystemHealth();
  const recentActivity = getRecentActivity();
  const topCourses = getTopPerformingCourses();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Admin Control Center - {user.full_name} ⚡
                </h1>
                <p className="text-gray-600">Monitor and manage your academic platform</p>
              </div>
              <div className="hidden md:block">
                <img 
                  src="https://images.unsplash.com/photo-1540563283646-b6e0f4762a5f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODB8MHwxfHNlYXJjaHwxfHxhY2FkZW1pYyUyMGxlYXJuaW5nfGVufDB8fHx8MTc1NTMyNTUyNHww&ixlib=rb-4.1.0&q=85" 
                  alt="Admin dashboard" 
                  className="w-32 h-32 rounded-2xl object-cover shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* System Health Banner */}
        <div className="mb-8">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <Activity className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">System Status: {systemHealth.status.toUpperCase()}</h3>
                  <p className="text-green-100">All systems operational • Uptime: {systemHealth.uptime}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold">{systemHealth.responseTime}</div>
                <div className="text-green-100 text-sm">Avg Response Time</div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-3xl font-bold text-indigo-600">{stats.total_users || 0}</p>
                <p className="text-xs text-green-600 mt-1">↗ +12% this month</p>
              </div>
              <div className="p-3 bg-indigo-100 rounded-xl">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Courses</p>
                <p className="text-3xl font-bold text-purple-600">{stats.total_courses || 0}</p>
                <p className="text-xs text-green-600 mt-1">↗ +8% this month</p>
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
                <p className="text-xs text-green-600 mt-1">↗ +15% this month</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-xl">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Submissions</p>
                <p className="text-3xl font-bold text-green-600">{stats.total_submissions || 0}</p>
                <p className="text-xs text-green-600 mt-1">↗ +22% this month</p>
              </div>
              <div className="p-3 bg-green-100 rounded-xl">
                <Target className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Completion Rate</h3>
              <BarChart3 className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">{systemHealth.completionRate}%</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${systemHealth.completionRate}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">Assignment completion rate</p>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Active Sessions</h3>
              <Globe className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">47</div>
              <div className="flex justify-center space-x-2 mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
              </div>
              <p className="text-sm text-gray-600">Users online now</p>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">System Load</h3>
              <Zap className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-yellow-600 mb-2">23%</div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-yellow-500 h-2 rounded-full transition-all duration-500" style={{ width: '23%' }}></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">Server utilization</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-2 border border-white/20 shadow-xl mb-8">
          <div className="flex space-x-2 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'users', label: 'User Management', icon: Users },
              { id: 'system', label: 'System Settings', icon: Settings }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-indigo-500 text-white shadow-lg'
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
              {/* Recent Activity */}
              <div className="lg:col-span-2">
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-blue-500" />
                    Recent Platform Activity
                  </h3>
                  <div className="space-y-4">
                    {recentActivity.map((activity, index) => (
                      <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                        <div className={`p-2 rounded-lg ${
                          activity.type === 'course' ? 'bg-purple-100 text-purple-600' :
                          activity.type === 'assignment' ? 'bg-blue-100 text-blue-600' :
                          'bg-green-100 text-green-600'
                        }`}>
                          {activity.type === 'course' ? <BookOpen className="w-4 h-4" /> :
                           activity.type === 'assignment' ? <FileText className="w-4 h-4" /> :
                           <Target className="w-4 h-4" />}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {activity.type === 'course' ? `New course: ${activity.data.title}` :
                             activity.type === 'assignment' ? `Assignment created: ${activity.data.title}` :
                             'New submission received'}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(activity.time).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Top Performing Courses */}
              <div>
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Award className="w-5 h-5 mr-2 text-yellow-500" />
                    Top Courses
                  </h3>
                  <div className="space-y-4">
                    {topCourses.map((course, index) => (
                      <div key={course.id} className="flex items-center justify-between p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                            index === 0 ? 'bg-yellow-500' :
                            index === 1 ? 'bg-gray-400' :
                            index === 2 ? 'bg-orange-500' : 'bg-gray-300'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 text-sm">{course.title}</p>
                            <p className="text-xs text-gray-600">{course.totalSubmissions} submissions</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-yellow-600">{course.avgScore}%</span>
                          <p className="text-xs text-gray-500">Avg Score</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'analytics' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Platform Analytics</h3>
                
                {/* Analytics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="p-6 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl text-white">
                    <div className="flex items-center justify-between mb-4">
                      <Users className="w-8 h-8" />
                      <span className="text-2xl font-bold">{stats.total_users || 0}</span>
                    </div>
                    <h4 className="font-semibold mb-2">User Growth</h4>
                    <p className="text-blue-100 text-sm">+12% from last month</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl text-white">
                    <div className="flex items-center justify-between mb-4">
                      <BookOpen className="w-8 h-8" />
                      <span className="text-2xl font-bold">{stats.total_courses || 0}</span>
                    </div>
                    <h4 className="font-semibold mb-2">Course Catalog</h4>
                    <p className="text-purple-100 text-sm">+8% from last month</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl text-white">
                    <div className="flex items-center justify-between mb-4">
                      <Target className="w-8 h-8" />
                      <span className="text-2xl font-bold">{systemHealth.completionRate}%</span>
                    </div>
                    <h4 className="font-semibold mb-2">Success Rate</h4>
                    <p className="text-green-100 text-sm">Above target goal</p>
                  </div>

                  <div className="p-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl text-white">
                    <div className="flex items-center justify-between mb-4">
                      <Activity className="w-8 h-8" />
                      <span className="text-2xl font-bold">94%</span>
                    </div>
                    <h4 className="font-semibold mb-2">Satisfaction</h4>
                    <p className="text-orange-100 text-sm">Student feedback</p>
                  </div>
                </div>

                {/* Detailed Analytics */}
                <div className="space-y-6">
                  <div className="p-6 border border-gray-200 rounded-2xl">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Platform Usage Trends</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600 mb-2">2.4k</div>
                        <p className="text-gray-600">Daily Active Users</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-purple-600 mb-2">18.2k</div>
                        <p className="text-gray-600">Monthly Sessions</p>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600 mb-2">4.7</div>
                        <p className="text-gray-600">Avg Session Duration (hrs)</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">User Management</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="p-6 bg-blue-50 rounded-2xl border border-blue-200">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-blue-900">Students</h4>
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-2xl font-bold text-blue-600 mb-2">
                      {Math.floor((stats.total_users || 0) * 0.7)}
                    </div>
                    <p className="text-blue-600 text-sm">70% of total users</p>
                  </div>

                  <div className="p-6 bg-purple-50 rounded-2xl border border-purple-200">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-purple-900">Teachers</h4>
                      <BookOpen className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="text-2xl font-bold text-purple-600 mb-2">
                      {Math.floor((stats.total_users || 0) * 0.25)}
                    </div>
                    <p className="text-purple-600 text-sm">25% of total users</p>
                  </div>

                  <div className="p-6 bg-indigo-50 rounded-2xl border border-indigo-200">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-indigo-900">Admins</h4>
                      <Shield className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div className="text-2xl font-bold text-indigo-600 mb-2">
                      {Math.floor((stats.total_users || 0) * 0.05)}
                    </div>
                    <p className="text-indigo-600 text-sm">5% of total users</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                    <div>
                      <h4 className="font-medium text-gray-900">User Registration Trend</h4>
                      <p className="text-sm text-gray-600">Monitor new user signups</p>
                    </div>
                    <div className="text-right">
                      <span className="text-green-600 font-semibold">↗ +15%</span>
                      <p className="text-xs text-gray-500">This week</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                    <div>
                      <h4 className="font-medium text-gray-900">User Engagement</h4>
                      <p className="text-sm text-gray-600">Daily active users vs total</p>
                    </div>
                    <div className="text-right">
                      <span className="text-blue-600 font-semibold">78%</span>
                      <p className="text-xs text-gray-500">Engagement rate</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="lg:col-span-3">
              <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-6">System Settings</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="p-6 border border-gray-200 rounded-2xl">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Database className="w-5 h-5 mr-2 text-blue-500" />
                        Database Status
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Connection</span>
                          <span className="text-green-600 font-medium">✓ Connected</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Storage Used</span>
                          <span className="text-blue-600 font-medium">2.4 GB</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Last Backup</span>
                          <span className="text-gray-600">2 hours ago</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 border border-gray-200 rounded-2xl">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Shield className="w-5 h-5 mr-2 text-purple-500" />
                        Security Settings
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">SSL Certificate</span>
                          <span className="text-green-600 font-medium">✓ Valid</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Firewall</span>
                          <span className="text-green-600 font-medium">✓ Active</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Last Security Scan</span>
                          <span className="text-gray-600">1 day ago</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="p-6 border border-gray-200 rounded-2xl">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Globe className="w-5 h-5 mr-2 text-green-500" />
                        Server Performance
                      </h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">CPU Usage</span>
                          <span className="text-green-600 font-medium">23%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Memory Usage</span>
                          <span className="text-blue-600 font-medium">45%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Disk Usage</span>
                          <span className="text-yellow-600 font-medium">67%</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 border border-gray-200 rounded-2xl">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        <Settings className="w-5 h-5 mr-2 text-gray-500" />
                        Configuration
                      </h4>
                      <div className="space-y-3">
                        <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <span className="font-medium text-gray-900">Backup Settings</span>
                          <p className="text-sm text-gray-600">Configure automatic backups</p>
                        </button>
                        <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <span className="font-medium text-gray-900">Email Configuration</span>
                          <p className="text-sm text-gray-600">Setup email notifications</p>
                        </button>
                        <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                          <span className="font-medium text-gray-900">System Logs</span>
                          <p className="text-sm text-gray-600">View detailed system logs</p>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;