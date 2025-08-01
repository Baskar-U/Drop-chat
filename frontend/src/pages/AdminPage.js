import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Users, 
  BookOpen, 
  Clock, 
  CheckCircle, 
  XCircle,
  MessageSquare,
  Download,
  Filter,
  Search,
  Eye,
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText
} from 'lucide-react';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dropRequests, setDropRequests] = useState([]);
  const [supportTickets, setSupportTickets] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [loading, setLoading] = useState(true);

  // Sample data
  useEffect(() => {
    const sampleDropRequests = [
      {
        id: 'DR-001',
        studentName: 'John Doe',
        studentId: 'STU-001',
        courseCode: 'CS101',
        courseName: 'Introduction to Computer Science',
        reason: 'Schedule conflict',
        status: 'pending',
        submittedAt: new Date('2024-11-01'),
        priority: 'medium'
      },
      {
        id: 'DR-002',
        studentName: 'Jane Smith',
        studentId: 'STU-002',
        courseCode: 'MATH201',
        courseName: 'Calculus II',
        reason: 'Medical reasons',
        status: 'approved',
        submittedAt: new Date('2024-10-28'),
        priority: 'high'
      },
      {
        id: 'DR-003',
        studentName: 'Mike Johnson',
        studentId: 'STU-003',
        courseCode: 'ENG102',
        courseName: 'English Composition',
        reason: 'Course difficulty',
        status: 'rejected',
        submittedAt: new Date('2024-10-25'),
        priority: 'low'
      }
    ];

    const sampleTickets = [
      {
        id: 'TK-001',
        studentName: 'Alice Brown',
        subject: 'Unable to drop course',
        category: 'Course Drop Issues',
        status: 'open',
        priority: 'high',
        createdAt: new Date('2024-11-01')
      },
      {
        id: 'TK-002',
        studentName: 'Bob Wilson',
        subject: 'Login issues',
        category: 'Technical Support',
        status: 'in_progress',
        priority: 'medium',
        createdAt: new Date('2024-10-30')
      }
    ];

    const sampleAnalytics = {
      totalStudents: 247,
      totalDropRequests: 42,
      pendingRequests: 15,
      approvedRequests: 20,
      rejectedRequests: 7,
      completionRate: 85,
      averageProcessingTime: '2.3 days',
      supportTickets: {
        open: 8,
        inProgress: 5,
        closed: 23
      },
      monthlyTrends: {
        requests: [32, 28, 35, 42],
        approvals: [28, 24, 30, 35]
      }
    };

    setDropRequests(sampleDropRequests);
    setSupportTickets(sampleTickets);
    setAnalytics(sampleAnalytics);
    setLoading(false);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'approved': return 'text-green-600 bg-green-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      case 'open': return 'text-blue-600 bg-blue-100';
      case 'in_progress': return 'text-yellow-600 bg-yellow-100';
      case 'closed': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="loading-spinner w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
          <span className="text-gray-600">Loading admin dashboard...</span>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'requests', label: 'Drop Requests', icon: BookOpen },
    { id: 'support', label: 'Support Tickets', icon: MessageSquare },
    { id: 'students', label: 'Students', icon: Users }
  ];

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600">Manage course drop requests and student support</p>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="flex space-x-1 mb-8 bg-gray-100 p-1 rounded-lg"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </motion.div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Students</p>
                    <p className="text-3xl font-bold text-gray-900">{analytics.totalStudents}</p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      +12% from last month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Drop Requests</p>
                    <p className="text-3xl font-bold text-gray-900">{analytics.totalDropRequests}</p>
                    <p className="text-sm text-red-600 flex items-center mt-1">
                      <TrendingDown className="w-4 h-4 mr-1" />
                      -5% from last month
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Pending Requests</p>
                    <p className="text-3xl font-bold text-gray-900">{analytics.pendingRequests}</p>
                    <p className="text-sm text-yellow-600 flex items-center mt-1">
                      <Clock className="w-4 h-4 mr-1" />
                      Needs attention
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Completion Rate</p>
                    <p className="text-3xl font-bold text-gray-900">{analytics.completionRate}%</p>
                    <p className="text-sm text-green-600 flex items-center mt-1">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      Excellent performance
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="card">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <button 
                  onClick={() => setActiveTab('requests')}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 text-left group"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-blue-200 transition-colors">
                    <Eye className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="font-medium text-gray-900">Review Requests</h3>
                  <p className="text-sm text-gray-600">{analytics.pendingRequests} pending</p>
                </button>

                <button className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 text-left group">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-green-200 transition-colors">
                    <Download className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="font-medium text-gray-900">Export Data</h3>
                  <p className="text-sm text-gray-600">Generate reports</p>
                </button>

                <button 
                  onClick={() => setActiveTab('support')}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 text-left group"
                >
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-yellow-200 transition-colors">
                    <MessageSquare className="w-5 h-5 text-yellow-600" />
                  </div>
                  <h3 className="font-medium text-gray-900">Support Tickets</h3>
                  <p className="text-sm text-gray-600">{analytics.supportTickets.open} open</p>
                </button>

                <button className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 text-left group">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3 group-hover:bg-purple-200 transition-colors">
                    <FileText className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="font-medium text-gray-900">Analytics</h3>
                  <p className="text-sm text-gray-600">View detailed reports</p>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Drop Requests</h2>
                <div className="space-y-4">
                  {dropRequests.slice(0, 3).map((request) => (
                    <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{request.studentName}</p>
                        <p className="text-sm text-gray-600">{request.courseCode} - {request.reason}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status}
                      </span>
                    </div>
                  ))}
                  <button 
                    onClick={() => setActiveTab('requests')}
                    className="w-full text-blue-600 hover:text-blue-700 text-sm font-medium py-2"
                  >
                    View All Requests
                  </button>
                </div>
              </div>

              <div className="card">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Support Summary</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Open Tickets</span>
                    <span className="font-semibold text-blue-600">{analytics.supportTickets.open}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">In Progress</span>
                    <span className="font-semibold text-yellow-600">{analytics.supportTickets.inProgress}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Closed This Month</span>
                    <span className="font-semibold text-green-600">{analytics.supportTickets.closed}</span>
                  </div>
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-900 font-medium">Average Response Time</span>
                      <span className="font-semibold text-gray-900">2.4 hours</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Drop Requests Tab */}
        {activeTab === 'requests' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Course Drop Requests</h2>
              <div className="flex space-x-3">
                <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Filter className="w-4 h-4" />
                  <span>Filter</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {dropRequests.map((request) => (
                      <tr key={request.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{request.studentName}</div>
                            <div className="text-sm text-gray-500">{request.studentId}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{request.courseCode}</div>
                            <div className="text-sm text-gray-500">{request.courseName}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {request.reason}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                            {request.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {request.submittedAt.toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900">View</button>
                            {request.status === 'pending' && (
                              <>
                                <button className="text-green-600 hover:text-green-900">Approve</button>
                                <button className="text-red-600 hover:text-red-900">Reject</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* Support Tickets Tab */}
        {activeTab === 'support' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Support Tickets</h2>
            <div className="space-y-4">
              {supportTickets.map((ticket) => (
                <div key={ticket.id} className="card">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{ticket.subject}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                          {ticket.status.replace('_', ' ')}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">
                        <span className="font-medium">Student:</span> {ticket.studentName}
                      </p>
                      <p className="text-gray-600 text-sm mb-2">
                        <span className="font-medium">Category:</span> {ticket.category}
                      </p>
                      <p className="text-gray-500 text-xs">
                        Created: {ticket.createdAt.toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        View Details
                      </button>
                      <button className="text-green-600 hover:text-green-700 text-sm font-medium">
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Students Tab */}
        {activeTab === 'students' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Student Management</h2>
              <div className="flex space-x-3">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            <div className="card">
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Student Management</h3>
                <p className="text-gray-600">
                  Student management features will be implemented here.
                  This will include student profiles, enrollment history, and academic records.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;