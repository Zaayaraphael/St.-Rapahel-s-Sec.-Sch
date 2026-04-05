import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import DashboardLayout from '../components/DashboardLayout';
import TaskAssignment from '../components/exam/TaskAssignment';
import ScoreUpload from '../components/exam/ScoreUpload';
import RatingManagement from '../components/exam/RatingManagement';
import ClassTeacherComments from '../components/exam/ClassTeacherComments';
import AttendanceManagement from '../components/exam/AttendanceManagement';
import SessionTermManagement from '../components/exam/SessionTermManagement';
import StudentPromotion from '../components/exam/StudentPromotion';
import CASheetGenerator from '../components/exam/CASheetGenerator';
import ResultSheetGenerator from '../components/exam/ResultSheetGenerator';
import BroadsheetGenerator from '../components/exam/BroadsheetGenerator';
import TimetableCreator from '../components/exam/TimetableCreator';
import SchemeOfWorkCreator from '../components/exam/SchemeOfWorkCreator';
import ExamTimetableCreator from '../components/exam/ExamTimetableCreator';
import PasswordChange from '../components/teacher/PasswordChange';
import ResultAccessControl from '../components/admin/ResultAccessControl';
import { API_ENDPOINTS } from '../config/api';

const tabs = [
  { id: 'tasks',          label: 'Task Assignment',       icon: '✅' },
  { id: 'scores',         label: 'Score Upload',          icon: '📝' },
  { id: 'ratings',        label: 'Ratings',               icon: '⭐' },
  { id: 'comments',       label: 'Teacher Comments',      icon: '💬' },
  { id: 'attendance',     label: 'Attendance',            icon: '📋' },
  { id: 'promotion',      label: 'Student Promotion',     icon: '🎓' },
  { id: 'ca-sheet',       label: 'CA Sheet',              icon: '📄' },
  { id: 'result-sheet',   label: 'Result Sheet',          icon: '📃' },
  { id: 'broadsheet',     label: 'Broadsheet',            icon: '📊' },
  { id: 'access',         label: 'Result Access',         icon: '🔓' },
  { id: 'timetable',      label: 'Timetable',             icon: '🗓️' },
  { id: 'exam-timetable', label: 'Exam Timetable',        icon: '📆' },
  { id: 'scheme',         label: 'Scheme of Work',        icon: '📖' },
  { id: 'password',       label: 'Change Password',       icon: '🔑' },
];

const ExamOfficerDashboard = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'tasks';
  const setActiveTab = (tab) => setSearchParams({ tab });

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) { navigate('/'); return; }
        const response = await axios.get(API_ENDPOINTS.auth.profile, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.role !== 'Exam_Officer') { navigate('/'); return; }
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
    <DashboardLayout user={user} role="Exam_Officer" tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} onLogout={handleLogout}>
      {activeTab === 'tasks'          && <TaskAssignment />}
      {activeTab === 'scores'         && <ScoreUpload />}
      {activeTab === 'ratings'        && <RatingManagement />}
      {activeTab === 'comments'       && <ClassTeacherComments />}
      {activeTab === 'attendance'     && <AttendanceManagement />}
      {activeTab === 'promotion'      && <StudentPromotion />}
      {activeTab === 'ca-sheet'       && <CASheetGenerator />}
      {activeTab === 'result-sheet'   && <ResultSheetGenerator />}
      {activeTab === 'broadsheet'     && <BroadsheetGenerator />}
      {activeTab === 'access'         && <ResultAccessControl />}
      {activeTab === 'timetable'      && <TimetableCreator />}
      {activeTab === 'exam-timetable' && <ExamTimetableCreator />}
      {activeTab === 'scheme'         && <SchemeOfWorkCreator />}
      {activeTab === 'password'       && <PasswordChange />}
    </DashboardLayout>
  );
};

export default ExamOfficerDashboard;
