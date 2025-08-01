import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { 
  BookOpen, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  User,
  Calendar,
  MessageSquare,
  BarChart3,
  Plus,
  Eye
} from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [dropRequests, setDropRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sample data - will be replaced with API calls
  useEffect(() => {
    const sampleCourses = [
      {
        id: '1',
        code: 'CS101',
        name: 'Introduction to Computer Science',
        instructor: 'Dr. Smith',
        credits: 3,
        semester: 'Fall 2024',
        canDrop: true,
        deadline: new Date('2024-12-15')
      },
      {
        id: '2',
        code: 'MATH201',
        name: 'Calculus II',
        instructor: 'Prof. Johnson',
        credits: 4,
        semester: 'Fall 2024',
        canDrop: true,
        deadline: new Date('2024-12-10')
      },
      {
        id: '3',
        code: 'ENG102',
        name: 'English Composition',
        instructor: 'Dr. Williams',
        credits: 3,
        semester: 'Fall 2024',
        canDrop: false,
        deadline: new Date('2024-11-30')
      }
    ];

    const sampleDropRequests = [
      {
        id: '1',
        courseCode: 'HIST201',
        courseName: 'World History',
        status: 'pending',
        submittedAt: new Date('2024-11-01'),
        reason: 'Schedule conflict'
      },
      {
        id: '2',
        courseCode: 'PHYS101',
        courseName: 'Physics I',
        status: 'approved',
        submittedAt: new Date('2024-10-15'),
        reason: 'Medical reasons'
      }
    ];

    setCourses(sampleCourses);
    setDropRequests(sampleDropRequests);
    setLoading(false);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getDeadlineStatus = (deadline) => {
    const now = new Date();
    const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return { status: 'expired', color: 'text-red-600', text: 'Expired' };
    if (daysLeft <= 3) return { status: 'urgent', color: 'text-red-600', text: `${daysLeft} days left` };
    if (daysLeft <= 7) return { status: 'warning', color: 'text-yellow-600', text: `${daysLeft} days left` };
    return { status: 'safe', color: 'text-green-600', text: `${daysLeft} days left` };
  };

  const stats = [
    { label: 'Enrolled Courses', value: courses.length, icon: BookOpen, color: 'blue' },
    { label: 'Pending Requests', value: dropRequests.filter(r => r.status === 'pending').length, icon: Clock, color: 'yellow' },
    { label: 'Approved Drops', value: dropRequests.filter(r => r.status === 'approved').length, icon: CheckCircle, color: 'green' },
    { label: 'Support Tickets', value: 0, icon: MessageSquare, color: 'purple' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="loading-spinner w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name || 'Student'}!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your courses and track your drop requests
          </p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {stats.map((stat, index) => (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 bg-${stat.color}-100 rounded-lg flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Enrolled Courses */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Enrolled Courses</h2>
              <Link
                to="/drop-course"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Drop Course</span>
              </Link>
            </div>
            
            <div className="space-y-4">
              {courses.map((course) => {
                const deadlineInfo = getDeadlineStatus(course.deadline);
                return (
                  <div key={course.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{course.code}</h3>
                        <p className="text-gray-600 text-sm">{course.name}</p>
                        <p className="text-gray-500 text-sm">{course.instructor} • {course.credits} credits</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm ${deadlineInfo.color} font-medium`}>
                          {deadlineInfo.text}
                        </span>
                        {course.canDrop ? (
                          <div className="mt-2">
                            <Link
                              to={`/drop-course?courseId=${course.id}`}
                              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                            >
                              Drop Course
                            </Link>
                          </div>
                        ) : (
                          <div className="mt-2">
                            <span className="text-gray-400 text-sm">Cannot drop</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Drop Requests */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Drop Requests</h2>
              <Link
                to="/support"
                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Need Help?
              </Link>
            </div>
            
            <div className="space-y-4">
              {dropRequests.length > 0 ? dropRequests.map((request) => (
                <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{request.courseCode}</h3>
                      <p className="text-gray-600 text-sm">{request.courseName}</p>
                      <p className="text-gray-500 text-sm">Reason: {request.reason}</p>
                      <p className="text-gray-400 text-xs mt-1">
                        Submitted: {request.submittedAt.toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col items-end space-y-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                      <button className="text-blue-600 hover:text-blue-700 text-sm">
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No drop requests yet</p>
                  <Link
                    to="/drop-course"
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium mt-2 inline-block"
                  >
                    Start your first request
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 card"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/drop-course"
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Drop a Course</h3>
                <p className="text-sm text-gray-600">Start new drop request</p>
              </div>
            </Link>
            
            <Link
              to="/support"
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 group"
            >
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-200 transition-colors">
                <MessageSquare className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Get Support</h3>
                <p className="text-sm text-gray-600">Contact student services</p>
              </div>
            </Link>
            
            <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">View Reports</h3>
                <p className="text-sm text-gray-600">Academic progress</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;