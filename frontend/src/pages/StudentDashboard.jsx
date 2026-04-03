import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import StudentProfile from '../components/student/StudentProfile';
import TermlyResults from '../components/student/TermlyResults';
import YearlyResults from '../components/student/YearlyResults';
import StudentTimetableViewer from '../components/student/StudentTimetableViewer';
import StudentExamTimetableViewer from '../components/student/StudentExamTimetableViewer';
import AttendanceRecord from '../components/student/AttendanceRecord';
import PasswordChange from '../components/teacher/PasswordChange';
import { API_ENDPOINTS, getAuthConfig } from '../config/api';

const tabs = [
  { id: 'profile',         label: 'My Profile',        icon: '👤' },
  { id: 'termly-results',  label: 'Termly Results',    icon: '📊' },
  { id: 'yearly-results',  label: 'Yearly Results',    icon: '📈' },
  { id: 'timetable',       label: 'Class Timetable',   icon: '🗓️' },
  { id: 'exam-timetable',  label: 'Exam Timetable',    icon: '📆' },
  { id: 'attendance',      label: 'Attendance',        icon: '📋' },
  { id: 'password',        label: 'Change Password',   icon: '🔑' },
];

const StudentDashboard = () => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const setActiveTab = (tab) => setSearchParams({ tab });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/'); return; }
        const authResponse = await axios.get(API_ENDPOINTS.auth.profile, getAuthConfig());
        if (authResponse.data.role !== 'Student') { navigate('/'); return; }
        setUser(authResponse.data);
        try {
          const profileResponse = await axios.get(API_ENDPOINTS.student.profile, getAuthConfig());
          if (profileResponse.data.success) setProfile(profileResponse.data.data);
        } catch { /* profile fetch failure is non-fatal */ }
        setLoading(false);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/');
        } else {
          // stay logged in when refresh browser
          setLoading(false);
        }
      }
    };
    fetchUserData();
  }, [navigate]);

  const handleLogout = () => { localStorage.removeItem('token'); navigate('/'); };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-xl">Loading...</div>
    </div>
  );

  return (
    <DashboardLayout user={user} role="Student" tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout}>
      {profile && (
        <div className="mb-4 bg-teal-50 border border-teal-200 rounded-lg px-4 py-2 flex flex-wrap gap-4 text-sm">
          <span><span className="font-medium text-teal-700">Class:</span> <strong>{profile.currentClass}</strong></span>
          <span><span className="font-medium text-teal-700">Session:</span> <strong>{profile.currentSession}</strong></span>
          <span><span className="font-medium text-teal-700">Term:</span> <strong>{profile.currentTerm}</strong></span>
        </div>
      )}
      {activeTab === 'profile'        && <StudentProfile profile={profile} />}
      {activeTab === 'termly-results' && <TermlyResults />}
      {activeTab === 'yearly-results' && <YearlyResults />}
      {activeTab === 'timetable'      && <StudentTimetableViewer />}
      {activeTab === 'exam-timetable' && <StudentExamTimetableViewer />}
      {activeTab === 'attendance'     && <AttendanceRecord />}
      {activeTab === 'password'       && <PasswordChange />}
    </DashboardLayout>
  );
};

export default StudentDashboard;
