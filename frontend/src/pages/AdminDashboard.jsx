import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import LandingContentManager from '../components/admin/LandingContentManager';
import StaffManagement from '../components/admin/StaffManagement';
import StudentManagement from '../components/admin/StudentManagement';
import SubjectManagement from '../components/admin/SubjectManagement';
import ClassManagement from '../components/admin/ClassManagement';
import SessionTermManagement from '../components/exam/SessionTermManagement';
import TaskAssignment from '../components/admin/TaskAssignment';
import Analytics from '../components/admin/Analytics';
import ResultAccessControl from '../components/admin/ResultAccessControl';
import MessagesAndApplications from '../components/admin/MessagesAndApplications';
import PasswordChange from '../components/teacher/PasswordChange';
import { API_ENDPOINTS } from '../config/api';

const tabs = [
  { id: 'analytics',  label: 'Analytics',              icon: '📊' },
  { id: 'landing',    label: 'Landing Page',            icon: '🌐' },
  { id: 'staff',      label: 'Staff Management',        icon: '👨‍🏫' },
  { id: 'students',   label: 'Student Management',      icon: '🎓' },
  { id: 'subjects',   label: 'Subjects',                icon: '📚' },
  { id: 'classes',    label: 'Classes',                 icon: '🏫' },
  { id: 'sessions',   label: 'Sessions & Terms',        icon: '📅' },
  { id: 'tasks',      label: 'Task Assignment',         icon: '✅' },
  { id: 'access',     label: 'Result Access',           icon: '🔒' },
  { id: 'messages',   label: 'Messages & Applications', icon: '✉️' },
  { id: 'password',   label: 'Change Password',         icon: '🔑' },
];

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'analytics';
  const setActiveTab = (tab) => setSearchParams({ tab });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/'); return; }
        const response = await axios.get(API_ENDPOINTS.auth.profile, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.role !== 'Admin') { navigate('/'); return; }
        setUser(response.data);
        setLoading(false);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem('token');
        }
        navigate('/');
      }
    };
    fetchUserProfile();
  }, [navigate]);

  const handleLogout = () => { localStorage.removeItem('token'); navigate('/'); };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-xl">Loading...</div>
    </div>
  );

  return (
    <DashboardLayout user={user} role="Admin" tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'analytics'  && <Analytics />}
      {activeTab === 'landing'    && <LandingContentManager />}
      {activeTab === 'staff'      && <StaffManagement />}
      {activeTab === 'students'   && <StudentManagement />}
      {activeTab === 'subjects'   && <SubjectManagement />}
      {activeTab === 'classes'    && <ClassManagement />}
      {activeTab === 'sessions'   && <SessionTermManagement adminOnly={true} />}
      {activeTab === 'tasks'      && <TaskAssignment />}
      {activeTab === 'access'     && <ResultAccessControl />}
      {activeTab === 'messages'   && <MessagesAndApplications />}
      {activeTab === 'password'   && <PasswordChange />}
    </DashboardLayout>
  );
};

export default AdminDashboard;
