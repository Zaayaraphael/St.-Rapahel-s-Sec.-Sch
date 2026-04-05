import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import StudentAdmission from '../components/admission/StudentAdmission';
import StudentManagement from '../components/admission/StudentManagement';
import ClassStudentList from '../components/admission/ClassStudentList';
import GraduatedStudents from '../components/admission/GraduatedStudents';
import AdmissionLetter from '../components/admission/AdmissionLetter';
import AdmissionRequests from '../components/admission/AdmissionRequests';
import SessionTermManagement from '../components/exam/SessionTermManagement';
import PasswordChange from '../components/teacher/PasswordChange';
import { API_ENDPOINTS } from '../config/api';

const tabs = [
  { id: 'admission',   label: 'Student Admission',    icon: '➕' },
  { id: 'management',  label: 'Student Management',   icon: '👥' },
  { id: 'class-list',  label: 'Class Student List',   icon: '📋' },
  { id: 'graduated',   label: 'Graduated Students',   icon: '🎓' },
  { id: 'letter',      label: 'Admission Letter',     icon: '📄' },
  { id: 'requests',    label: 'Admission Requests',   icon: '📥' },
  { id: 'sessions',    label: 'Sessions & Terms',     icon: '📅' },
  { id: 'password',    label: 'Change Password',      icon: '🔑' },
];

const AdmissionOfficerDashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'admission';
  const setActiveTab = (tab) => setSearchParams({ tab });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/'); return; }
        const response = await axios.get(API_ENDPOINTS.auth.profile, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.role !== 'Admission_Officer' && response.data.role !== 'Admin') {
          navigate('/'); return;
        }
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
    <DashboardLayout user={user} role="Admission_Officer" tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'admission'  && <StudentAdmission />}
      {activeTab === 'management' && <StudentManagement />}
      {activeTab === 'class-list' && <ClassStudentList />}
      {activeTab === 'graduated'  && <GraduatedStudents />}
      {activeTab === 'letter'     && <AdmissionLetter />}
      {activeTab === 'requests'   && <AdmissionRequests />}
      {activeTab === 'sessions'   && <SessionTermManagement adminOnly={false} />}
      {activeTab === 'password'   && <PasswordChange />}
    </DashboardLayout>
  );
};

export default AdmissionOfficerDashboard;
