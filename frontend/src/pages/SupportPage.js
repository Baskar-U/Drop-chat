import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { 
  MessageSquare, 
  Clock, 
  CheckCircle, 
  Send, 
  Plus,
  Search,
  Filter,
  User,
  Calendar,
  AlertCircle,
  Phone,
  Mail,
  MapPin,
  HelpCircle
} from 'lucide-react';

const SupportPage = () => {
  const [activeTab, setActiveTab] = useState('tickets');
  const [tickets, setTickets] = useState([]);
  const [newTicket, setNewTicket] = useState({
    subject: '',
    category: '',
    priority: 'medium',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);

  const categories = [
    'Course Drop Issues',
    'Technical Support',
    'Account Problems',
    'Payment/Financial Aid',
    'Academic Advising',
    'General Inquiry',
    'Other'
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: 'text-green-600 bg-green-100' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-600 bg-yellow-100' },
    { value: 'high', label: 'High', color: 'text-red-600 bg-red-100' }
  ];

  // Sample tickets data
  useEffect(() => {
    const sampleTickets = [
      {
        id: 'TK-001',
        subject: 'Unable to drop CS101 course',
        category: 'Course Drop Issues',
        status: 'open',
        priority: 'high',
        createdAt: new Date('2024-11-01'),
        lastUpdated: new Date('2024-11-02'),
        messages: [
          {
            id: 1,
            sender: 'student',
            message: 'I am trying to drop CS101 but the system shows an error. Can you help?',
            timestamp: new Date('2024-11-01T10:00:00')
          },
          {
            id: 2,
            sender: 'admin',
            message: 'Hi! I can help you with that. Let me check your enrollment status. Can you please confirm your student ID?',
            timestamp: new Date('2024-11-01T14:30:00')
          }
        ]
      },
      {
        id: 'TK-002',
        subject: 'Login issues with Google OAuth',
        category: 'Technical Support',
        status: 'in_progress',
        priority: 'medium',
        createdAt: new Date('2024-10-28'),
        lastUpdated: new Date('2024-10-29'),
        messages: [
          {
            id: 1,
            sender: 'student',
            message: 'I cannot log in using my Google account. It keeps showing authentication failed.',
            timestamp: new Date('2024-10-28T09:15:00')
          }
        ]
      },
      {
        id: 'TK-003',
        subject: 'Course drop deadline extension',
        category: 'Academic Advising',
        status: 'closed',
        priority: 'low',
        createdAt: new Date('2024-10-20'),
        lastUpdated: new Date('2024-10-22'),
        messages: [
          {
            id: 1,
            sender: 'student',
            message: 'Can I get an extension for the course drop deadline due to medical reasons?',
            timestamp: new Date('2024-10-20T16:20:00')
          },
          {
            id: 2,
            sender: 'admin',
            message: 'Yes, we can provide an extension. Please submit your medical documentation.',
            timestamp: new Date('2024-10-21T10:00:00')
          }
        ]
      }
    ];
    setTickets(sampleTickets);
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'text-blue-600 bg-blue-100';
      case 'in_progress': return 'text-yellow-600 bg-yellow-100';
      case 'closed': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority) => {
    const priorityConfig = priorities.find(p => p.value === priority);
    return priorityConfig ? priorityConfig.color : 'text-gray-600 bg-gray-100';
  };

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    
    if (!newTicket.subject || !newTicket.category || !newTicket.message) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const ticket = {
        id: `TK-${String(tickets.length + 1).padStart(3, '0')}`,
        ...newTicket,
        status: 'open',
        createdAt: new Date(),
        lastUpdated: new Date(),
        messages: [
          {
            id: 1,
            sender: 'student',
            message: newTicket.message,
            timestamp: new Date()
          }
        ]
      };
      
      setTickets(prev => [ticket, ...prev]);
      setNewTicket({ subject: '', category: '', priority: 'medium', message: '' });
      setShowNewTicketForm(false);
      toast.success('Support ticket created successfully!');
    } catch (error) {
      toast.error('Failed to create ticket. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const faqItems = [
    {
      question: 'How long does it take to process a course drop request?',
      answer: 'Course drop requests are typically processed within 2-3 business days. You will receive an email notification once your request has been reviewed.'
    },
    {
      question: 'Can I drop a course after the deadline?',
      answer: 'Course drops after the official deadline require special approval. You will need to submit a petition with valid reasons such as medical emergencies or extenuating circumstances.'
    },
    {
      question: 'Will dropping a course affect my financial aid?',
      answer: 'Yes, dropping courses may affect your financial aid eligibility. Please consult with the Financial Aid office before dropping any courses to understand the potential impact.'
    },
    {
      question: 'How do I track the status of my drop request?',
      answer: 'You can track your drop request status from your dashboard. You will also receive email notifications for any status changes.'
    },
    {
      question: 'Can I cancel a drop request once submitted?',
      answer: 'Drop requests can be cancelled before they are processed. Contact student services immediately if you need to cancel a pending request.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Support Center</h1>
          <p className="text-gray-600">Get help with your course management and account issues</p>
        </motion.div>

        {/* Contact Info Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="card text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Phone className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Phone Support</h3>
            <p className="text-gray-600 text-sm mb-2">Monday - Friday, 8 AM - 6 PM</p>
            <p className="text-blue-600 font-medium">+1 (555) 123-4567</p>
          </div>
          
          <div className="card text-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Mail className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Email Support</h3>
            <p className="text-gray-600 text-sm mb-2">Response within 24 hours</p>
            <p className="text-green-600 font-medium">support@smartdrop.edu</p>
          </div>
          
          <div className="card text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">Office Location</h3>
            <p className="text-gray-600 text-sm mb-2">Student Services Center</p>
            <p className="text-purple-600 font-medium">Room 120, Main Building</p>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex space-x-1 mb-8 bg-gray-100 p-1 rounded-lg"
        >
          {[
            { id: 'tickets', label: 'Support Tickets', icon: MessageSquare },
            { id: 'faq', label: 'FAQ', icon: HelpCircle }
          ].map((tab) => (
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

        {/* Support Tickets Tab */}
        {activeTab === 'tickets' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Create New Ticket Button */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Your Support Tickets</h2>
              <button
                onClick={() => setShowNewTicketForm(!showNewTicketForm)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>New Ticket</span>
              </button>
            </div>

            {/* New Ticket Form */}
            {showNewTicketForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="card mb-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Support Ticket</h3>
                <form onSubmit={handleSubmitTicket} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Subject *
                      </label>
                      <input
                        type="text"
                        value={newTicket.subject}
                        onChange={(e) => setNewTicket(prev => ({ ...prev, subject: e.target.value }))}
                        className="input-field"
                        placeholder="Brief description of your issue"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Category *
                      </label>
                      <select
                        value={newTicket.category}
                        onChange={(e) => setNewTicket(prev => ({ ...prev, category: e.target.value }))}
                        className="input-field"
                        required
                      >
                        <option value="">Select a category</option>
                        {categories.map((category, index) => (
                          <option key={index} value={category}>{category}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Priority
                    </label>
                    <div className="flex space-x-4">
                      {priorities.map((priority) => (
                        <label key={priority.value} className="flex items-center">
                          <input
                            type="radio"
                            name="priority"
                            value={priority.value}
                            checked={newTicket.priority === priority.value}
                            onChange={(e) => setNewTicket(prev => ({ ...prev, priority: e.target.value }))}
                            className="mr-2"
                          />
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${priority.color}`}>
                            {priority.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Message *
                    </label>
                    <textarea
                      value={newTicket.message}
                      onChange={(e) => setNewTicket(prev => ({ ...prev, message: e.target.value }))}
                      className="input-field"
                      rows={4}
                      placeholder="Please describe your issue in detail..."
                      required
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => setShowNewTicketForm(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                          <span>Creating...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Create Ticket</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {/* Tickets List */}
            <div className="space-y-4">
              {tickets.length > 0 ? tickets.map((ticket) => (
                <div key={ticket.id} className="card hover:shadow-md transition-shadow">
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
                      <p className="text-gray-600 text-sm mb-2">{ticket.category}</p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span>ID: {ticket.id}</span>
                        <span>Created: {ticket.createdAt.toLocaleDateString()}</span>
                        <span>Updated: {ticket.lastUpdated.toLocaleDateString()}</span>
                        <span>{ticket.messages.length} message(s)</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-12">
                  <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No support tickets</h3>
                  <p className="text-gray-600 mb-4">You haven't created any support tickets yet.</p>
                  <button
                    onClick={() => setShowNewTicketForm(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    Create Your First Ticket
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* FAQ Tab */}
        {activeTab === 'faq' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqItems.map((item, index) => (
                <div key={index} className="card">
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-start space-x-2">
                    <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>{item.question}</span>
                  </h3>
                  <p className="text-gray-600 ml-7">{item.answer}</p>
                </div>
              ))}
            </div>

            {/* Still need help section */}
            <div className="mt-8 card bg-blue-50 border-blue-200">
              <div className="text-center">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Still need help?</h3>
                <p className="text-blue-700 mb-4">
                  Can't find what you're looking for? Our support team is here to help.
                </p>
                <button
                  onClick={() => {
                    setActiveTab('tickets');
                    setShowNewTicketForm(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Contact Support
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SupportPage;