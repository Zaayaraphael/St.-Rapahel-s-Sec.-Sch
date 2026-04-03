import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AssignedTasksList from '../components/teacher/AssignedTasksList';
import TaskExecution from '../components/teacher/TaskExecution';
import TimetableViewer from '../components/teacher/TimetableViewer';
import SchemeViewer from '../components/teacher/SchemeViewer';
import ExamTimetableViewer from '../components/teacher/ExamTimetableViewer';
import PasswordChange from '../components/teacher/PasswordChange';
import SchoolBadge from '../components/SchoolBadge';
import { API_ENDPOINTS, getAuthConfig } from '../config/api';

const TeacherDashboard = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('tasks');
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/');
          return;
        }

        const response = await axios.get(API_ENDPOINTS.auth.profile, getAuthConfig());

        if (response.data.role !== 'Teacher') {
          navigate('/');
          return;
        }

        setUser(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching profile:', error);
        localStorage.removeItem('token');
        navigate('/');
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const handleTaskSelect = (task) => {
    setSelectedTask(task);
    setActiveTab('execute');
  };

  const handleBackToTasks = () => {
    setSelectedTask(null);
    setActiveTab('tasks');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  const tabs = [
    { id: 'tasks', label: 'Assigned Tasks' },
    { id: 'timetables', label: 'Timetables' },
    { id: 'schemes', label: 'Schemes of Work' },
    { id: 'exam-timetables', label: 'Exam Timetables' },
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
                <p className="text-xs sm:text-sm text-gray-600">Teacher</p>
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
        {activeTab === 'tasks' && (
          <AssignedTasksList onTaskSelect={handleTaskSelect} />
        )}
        {activeTab === 'execute' && selectedTask && (
          <TaskExecution 
            task={selectedTask} 
            onBack={handleBackToTasks}
          />
        )}
        {activeTab === 'timetables' && <TimetableViewer />}
        {activeTab === 'schemes' && <SchemeViewer />}
        {activeTab === 'exam-timetables' && <ExamTimetableViewer />}
        {activeTab === 'password' && <PasswordChange />}
      </main>
    </div>
  );
};

export default TeacherDashboard;