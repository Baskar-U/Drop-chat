import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { 
  BookOpen, 
  Clock, 
  User, 
  FileText, 
  CheckCircle, 
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  Download
} from 'lucide-react';

const CourseDropPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [formData, setFormData] = useState({
    courseId: '',
    reason: '',
    additionalNotes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    { number: 1, title: 'Select Course', description: 'Choose the course you want to drop' },
    { number: 2, title: 'Provide Reason', description: 'Explain why you want to drop this course' },
    { number: 3, title: 'Review & Submit', description: 'Confirm your request details' },
    { number: 4, title: 'Confirmation', description: 'Request submitted successfully' }
  ];

  const dropReasons = [
    'Schedule conflict with other courses',
    'Course difficulty level mismatch',
    'Personal/family emergency',
    'Medical reasons',
    'Financial constraints',
    'Academic advisor recommendation',
    'Career path change',
    'Other (please specify)'
  ];

  // Sample courses data
  useEffect(() => {
    const sampleCourses = [
      {
        id: '1',
        code: 'CS101',
        name: 'Introduction to Computer Science',
        instructor: 'Dr. Smith',
        credits: 3,
        semester: 'Fall 2024',
        deadline: new Date('2024-12-15'),
        canDrop: true
      },
      {
        id: '2',
        code: 'MATH201',
        name: 'Calculus II',
        instructor: 'Prof. Johnson',
        credits: 4,
        semester: 'Fall 2024',
        deadline: new Date('2024-12-10'),
        canDrop: true
      },
      {
        id: '3',
        code: 'ENG102',
        name: 'English Composition',
        instructor: 'Dr. Williams',
        credits: 3,
        semester: 'Fall 2024',
        deadline: new Date('2024-11-30'),
        canDrop: false
      }
    ];

    setCourses(sampleCourses);

    // Pre-select course if coming from dashboard
    const courseId = searchParams.get('courseId');
    if (courseId) {
      const course = sampleCourses.find(c => c.id === courseId);
      if (course && course.canDrop) {
        setSelectedCourse(course);
        setFormData(prev => ({ ...prev, courseId }));
        setCurrentStep(2);
      }
    }
  }, [searchParams]);

  const handleCourseSelect = (course) => {
    if (!course.canDrop) {
      toast.error('This course cannot be dropped at this time');
      return;
    }
    setSelectedCourse(course);
    setFormData(prev => ({ ...prev, courseId: course.id }));
  };

  const handleReasonChange = (reason) => {
    setFormData(prev => ({ ...prev, reason }));
  };

  const handleNext = () => {
    if (currentStep === 1 && !selectedCourse) {
      toast.error('Please select a course to drop');
      return;
    }
    if (currentStep === 2 && !formData.reason) {
      toast.error('Please provide a reason for dropping the course');
      return;
    }
    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success('Drop request submitted successfully!');
      setCurrentStep(4);
    } catch (error) {
      toast.error('Failed to submit drop request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDeadlineStatus = (deadline) => {
    const now = new Date();
    const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));
    
    if (daysLeft < 0) return { status: 'expired', color: 'text-red-600', bgColor: 'bg-red-50', text: 'Deadline Passed' };
    if (daysLeft <= 3) return { status: 'urgent', color: 'text-red-600', bgColor: 'bg-red-50', text: `${daysLeft} days left` };
    if (daysLeft <= 7) return { status: 'warning', color: 'text-yellow-600', bgColor: 'bg-yellow-50', text: `${daysLeft} days left` };
    return { status: 'safe', color: 'text-green-600', bgColor: 'bg-green-50', text: `${daysLeft} days left` };
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Drop a Course</h1>
          <p className="text-gray-600">Follow these steps to submit your course drop request</p>
        </motion.div>

        {/* Progress Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center justify-center">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step.number 
                    ? 'bg-blue-600 border-blue-600 text-white' 
                    : 'border-gray-300 text-gray-500'
                }`}>
                  {currentStep > step.number ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    step.number
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mx-2 ${
                    currentStep > step.number ? 'bg-blue-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="text-center mt-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {steps[currentStep - 1]?.title}
            </h2>
            <p className="text-gray-600 text-sm">
              {steps[currentStep - 1]?.description}
            </p>
          </div>
        </motion.div>

        {/* Step Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
          className="card"
        >
          {/* Step 1: Select Course */}
          {currentStep === 1 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Select Course to Drop</h3>
              <div className="space-y-4">
                {courses.map((course) => {
                  const deadlineInfo = getDeadlineStatus(course.deadline);
                  return (
                    <div
                      key={course.id}
                      onClick={() => handleCourseSelect(course)}
                      className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                        selectedCourse?.id === course.id
                          ? 'border-blue-500 bg-blue-50'
                          : course.canDrop
                          ? 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                          : 'border-gray-200 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-semibold text-gray-900">{course.code}</h4>
                            {!course.canDrop && (
                              <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                                Cannot Drop
                              </span>
                            )}
                          </div>
                          <p className="text-gray-700 mb-1">{course.name}</p>
                          <p className="text-gray-600 text-sm">{course.instructor} • {course.credits} credits</p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${deadlineInfo.color} ${deadlineInfo.bgColor}`}>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{deadlineInfo.text}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Provide Reason */}
          {currentStep === 2 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Why do you want to drop this course?</h3>
              
              {/* Selected Course Info */}
              {selectedCourse && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center space-x-2 mb-2">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    <h4 className="font-semibold text-blue-900">{selectedCourse.code}</h4>
                  </div>
                  <p className="text-blue-800">{selectedCourse.name}</p>
                  <p className="text-blue-600 text-sm">{selectedCourse.instructor}</p>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select a reason (required)
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {dropReasons.map((reason, index) => (
                      <label
                        key={index}
                        className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all duration-200 ${
                          formData.reason === reason
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="reason"
                          value={reason}
                          checked={formData.reason === reason}
                          onChange={(e) => handleReasonChange(e.target.value)}
                          className="sr-only"
                        />
                        <span className="text-sm text-gray-700">{reason}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {formData.reason === 'Other (please specify)' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Please specify your reason
                    </label>
                    <textarea
                      value={formData.additionalNotes}
                      onChange={(e) => setFormData(prev => ({ ...prev, additionalNotes: e.target.value }))}
                      className="input-field"
                      rows={3}
                      placeholder="Please provide more details..."
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional notes (optional)
                  </label>
                  <textarea
                    value={formData.additionalNotes}
                    onChange={(e) => setFormData(prev => ({ ...prev, additionalNotes: e.target.value }))}
                    className="input-field"
                    rows={3}
                    placeholder="Any additional information you'd like to provide..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Review & Submit */}
          {currentStep === 3 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Review Your Request</h3>
              
              <div className="space-y-6">
                {/* Course Information */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Course Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Course Code</p>
                      <p className="font-medium">{selectedCourse?.code}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Course Name</p>
                      <p className="font-medium">{selectedCourse?.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Instructor</p>
                      <p className="font-medium">{selectedCourse?.instructor}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Credits</p>
                      <p className="font-medium">{selectedCourse?.credits}</p>
                    </div>
                  </div>
                </div>

                {/* Drop Reason */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Drop Reason</h4>
                  <p className="text-gray-700">{formData.reason}</p>
                  {formData.additionalNotes && (
                    <div className="mt-3">
                      <p className="text-sm text-gray-600">Additional Notes</p>
                      <p className="text-gray-700">{formData.additionalNotes}</p>
                    </div>
                  )}
                </div>

                {/* Important Notice */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Important Notice</h4>
                      <ul className="text-sm text-yellow-700 mt-2 space-y-1">
                        <li>• Your request will be reviewed by the academic office</li>
                        <li>• You will receive an email confirmation once submitted</li>
                        <li>• Processing time is typically 2-3 business days</li>
                        <li>• Dropping this course may affect your financial aid</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Confirmation */}
          {currentStep === 4 && (
            <div className="text-center py-8">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
              </div>
              
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Request Submitted Successfully!</h3>
              <p className="text-gray-600 mb-8">
                Your course drop request has been submitted and is being reviewed. 
                You will receive an email confirmation shortly.
              </p>

              <div className="bg-gray-50 rounded-lg p-6 mb-8">
                <h4 className="font-medium text-gray-900 mb-4">Request Details</h4>
                <div className="text-left space-y-2">
                  <p><span className="font-medium">Request ID:</span> #DR-{Date.now()}</p>
                  <p><span className="font-medium">Course:</span> {selectedCourse?.code} - {selectedCourse?.name}</p>
                  <p><span className="font-medium">Submitted:</span> {new Date().toLocaleDateString()}</p>
                  <p><span className="font-medium">Status:</span> <span className="text-yellow-600">Pending Review</span></p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="btn-primary flex items-center space-x-2">
                  <Download className="w-4 h-4" />
                  <span>Download Receipt</span>
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="btn-secondary"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          {currentStep < 4 && (
            <div className="flex justify-between pt-8 border-t border-gray-200">
              <button
                onClick={currentStep > 1 ? handleBack : () => navigate('/dashboard')}
                className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{currentStep > 1 ? 'Back' : 'Cancel'}</span>
              </button>
              
              <button
                onClick={currentStep === 3 ? handleSubmit : handleNext}
                disabled={isSubmitting}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <div className="loading-spinner w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>{currentStep === 3 ? 'Submit Request' : 'Next'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default CourseDropPage;