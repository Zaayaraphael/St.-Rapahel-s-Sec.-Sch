import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const SectionCard = ({ icon, title, subtitle, children }) => (
  <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="flex flex-col items-center text-center px-6 pt-8 pb-6 border-b border-gray-100 bg-gray-50/60">
      <span className="text-4xl mb-3 leading-none">{icon}</span>
      <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-1.5 max-w-sm leading-relaxed">{subtitle}</p>}
    </div>
    <div className="px-6 sm:px-10 py-8 sm:py-10">{children}</div>
  </div>
);

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.analytics, config);
      const d = response.data?.data || response.data;

      setAnalytics({
        totalStudents: d?.overview?.totalStudents ?? d?.totalStudents ?? 0,
        totalStaff: d?.overview?.totalStaff ?? d?.totalStaff ?? 0,
        totalClasses: d?.overview?.totalClasses ?? d?.totalClasses ?? 0,
        totalSubjects: d?.overview?.totalSubjects ?? d?.totalSubjects ?? 0,
        activeSessions: d?.overview?.activeSessions ?? d?.activeSessions ?? 0,
        activeTerms: d?.overview?.activeTerms ?? d?.activeTerms ?? 0,
        pendingAdmissions: d?.pending?.admissionRequests ?? d?.pendingAdmissions ?? 0,
        pendingJobApplications: d?.pending?.jobApplications ?? d?.pendingJobApplications ?? 0,
        studentsByClass: d?.studentsByClass || [],
        staffByRole: d?.staffByDepartment || d?.staffByRole || [],
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Loading analytics...</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Students', value: analytics.totalStudents, emoji: '🎓', color: 'text-blue-600' },
    { label: 'Total Staff', value: analytics.totalStaff, emoji: '👩‍🏫', color: 'text-green-600' },
    { label: 'Total Classes', value: analytics.totalClasses, emoji: '🏫', color: 'text-purple-600' },
    { label: 'Total Subjects', value: analytics.totalSubjects, emoji: '📚', color: 'text-orange-600' },
  ];

  const infoCards = [
    { label: 'Active Sessions', value: analytics.activeSessions, emoji: '📅' },
    { label: 'Active Terms', value: analytics.activeTerms, emoji: '🗓️' },
    { label: 'Pending Admissions', value: analytics.pendingAdmissions, emoji: '📋' },
    { label: 'Pending Jobs', value: analytics.pendingJobApplications, emoji: '💼' },
  ];

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {/* Overview Stats */}
      <SectionCard icon="📊" title="School Overview" subtitle="Key metrics at a glance">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {statCards.map(({ label, value, emoji, color }) => (
            <div key={label} className="flex flex-col items-center text-center p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <span className="text-3xl mb-2">{emoji}</span>
              <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-widest mt-1">{label}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <SectionCard icon="🏫" title="Students by Class" subtitle="Distribution across all classes">
          {analytics.studentsByClass.length > 0 ? (
            <div className="space-y-3">
              {analytics.studentsByClass.map((item) => (
                <div key={item._id} className="flex justify-between items-center px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 hover:bg-blue-50/50 transition-colors">
                  <span className="text-sm font-semibold text-gray-800">{item._id}</span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">{item.count} students</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-sm font-semibold text-gray-500">No data available</p>
            </div>
          )}
        </SectionCard>

        <SectionCard icon="👥" title="Staff by Department" subtitle="Staff distribution across departments">
          {analytics.staffByRole.length > 0 ? (
            <div className="space-y-3">
              {analytics.staffByRole.map((item) => (
                <div key={item._id} className="flex justify-between items-center px-4 py-3 bg-gray-50 rounded-xl border border-gray-100 hover:bg-green-50/50 transition-colors">
                  <span className="text-sm font-semibold text-gray-800">{item._id || 'Unassigned'}</span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">{item.count} staff</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-sm font-semibold text-gray-500">No data available</p>
            </div>
          )}
        </SectionCard>
      </div>

      {/* System Info */}
      <SectionCard icon="⚙️" title="System Information" subtitle="Current session, term, and pending items">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {infoCards.map(({ label, value, emoji }) => (
            <div key={label} className="flex flex-col items-center text-center p-6 bg-gray-50 rounded-2xl border border-gray-100">
              <span className="text-2xl mb-2">{emoji}</span>
              <p className="text-3xl font-extrabold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-widest mt-1">{label}</p>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

export default Analytics;
