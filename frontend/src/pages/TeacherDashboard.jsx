import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import AssignedTasksList from '../components/teacher/AssignedTasksList';
import TaskExecution from '../components/teacher/TaskExecution';
import TimetableViewer from '../components/teacher/TimetableViewer';
import SchemeViewer from '../components/teacher/SchemeViewer';
import ExamTimetableViewer from '../components/teacher/ExamTimetableViewer';
import PasswordChange from '../components/teacher/PasswordChange';
import { API_ENDPOINTS, getAuthConfig } from '../config/api';
import LoadingSpinner from '../components/LoadingSpinner';

const tabs = [
  { id: 'tasks',           label: 'Assigned Tasks',    icon: '✅' },
  { id: 'timetables',      label: 'Timetables',        icon: '🗓️' },
  { id: 'schemes',         label: 'Schemes of Work',   icon: '📖' },
  { id: 'exam-timetables', label: 'Exam Timetables',   icon: '📆' },
  { id: 'password',        label: 'Change Password',   icon: '🔑' },
];

const TeacherDashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'tasks';
  const setActiveTab = (tab) => setSearchParams({ tab });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/'); return; }
        const response = await axios.get(API_ENDPOINTS.auth.profile, getAuthConfig());
        if (response.data.role !== 'Teacher') { navigate('/'); return; }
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

  const handleTaskSelect = (task) => { setSelectedTask(task); setActiveTab('execute'); };
  const handleBackToTasks = () => { setSelectedTask(null); setActiveTab('tasks'); };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <LoadingSpinner size="lg" message="Loading..." />
    </div>
  );

  return (
    <DashboardLayout user={user} role="Teacher" tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'tasks' && <AssignedTasksList onTaskSelect={handleTaskSelect} />}
      {activeTab === 'execute' && selectedTask && <TaskExecution task={selectedTask} onBack={handleBackToTasks} />}
      {activeTab === 'timetables' && <TimetableViewer />}
      {activeTab === 'schemes' && <SchemeViewer />}
      {activeTab === 'exam-timetables' && <ExamTimetableViewer />}
      {activeTab === 'password' && <PasswordChange />}
    </DashboardLayout>
  );
};

export default TeacherDashboard;
