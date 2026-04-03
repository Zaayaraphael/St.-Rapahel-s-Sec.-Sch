import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import StudentProfile from '../components/student/StudentProfile';
import TermlyResults from '../components/student/TermlyResults';
import YearlyResults from '../components/student/YearlyResults';
import StudentTimetableViewer from '../components/student/StudentTimetableViewer';
import StudentExamTimetableViewer from '../components/student/StudentExamTimetableViewer';
import AttendanceRecord from '../components/student/AttendanceRecord';
import PasswordChange from '../components/teacher/PasswordChange';
import SchoolBadge from '../components/SchoolBadge';
import { API_ENDPOINTS, getAuthConfig } from '../config/api';

const StudentDashboard = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/');
          return;
        }

        // Fetch user profile from auth endpoint
        const authResponse = await axios.get(API_ENDPOINTS.auth.profile, getAuthConfig());

        if (authResponse.data.role !== 'Student') {
          navigate('/');
          return;
        }

        setUser(authResponse.data);

        // Fetch detailed student profile
        const profileResponse = await axios.get(API_ENDPOINTS.student.profile, getAuthConfig());
        
        if (profileResponse.data.success) {
          setProfile(profileResponse.data.data);
        }

        setLoading(false);
      } catch (error) {
        console.error('Error fetching profile:', error);
        localStorage.removeItem('token');
        navigate('/');
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'termly-results', label: 'Termly Results' },
    { id: 'yearly-results', label: 'Yearly Results' },
    { id: 'timetable', label: 'Class Timetable' },
    { id: 'exam-timetable', label: 'Exam Timetable' },
    { id: 'attendance', label: 'Attendance Record' },
    { id: 'password', label: 'Change Password' }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <SchoolBadge size="sm" />
              {user?.photo && (
                <img
                  src={user.photo}
                  alt={`${user.firstName} ${user.lastName}`}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover"
                />
              )}
              <div>
                <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900">
                  {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">Student</p>
                {profile && (
                  <p className="text-xs sm:text-sm text-blue-600 font-medium">
                    {profile.studentId} • {profile.currentClass}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 sm:px-4 sm:py-2 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Current Academic Info */}
      {profile && (
        <div className="bg-blue-50 border-b border-blue-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs sm:text-sm">
              <div className="text-center">
                <span className="font-medium text-blue-800">Current Class:</span>
                <p className="text-blue-900 font-bold">{profile.currentClass}</p>
              </div>
              <div className="text-center">
                <span className="font-medium text-blue-800">Session:</span>
                <p className="text-blue-900 font-bold">{profile.currentSession}</p>
              </div>
              <div className="text-center">
                <span className="font-medium text-blue-800">Term:</span>
                <p className="text-blue-900 font-bold">{profile.currentTerm}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium whitespace-nowrap border-b-2 transition ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
        {activeTab === 'profile' && <StudentProfile profile={profile} />}
        {activeTab === 'termly-results' && <TermlyResults />}
        {activeTab === 'yearly-results' && <YearlyResults />}
        {activeTab === 'timetable' && <StudentTimetableViewer />}
        {activeTab === 'exam-timetable' && <StudentExamTimetableViewer />}
        {activeTab === 'attendance' && <AttendanceRecord />}
        {activeTab === 'password' && <PasswordChange />}
      </main>
    </div>
  );
};

export default StudentDashboard;