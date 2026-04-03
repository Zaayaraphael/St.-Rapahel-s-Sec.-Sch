import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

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
      // Backend returns { success, data: { overview, pending, studentsByClass, staffByDepartment } }
      const d = response.data?.data || response.data;
      setAnalytics({
        totalStudents:        d?.overview?.totalStudents        ?? d?.totalStudents        ?? 0,
        totalStaff:           d?.overview?.totalStaff           ?? d?.totalStaff           ?? 0,
        totalClasses:         d?.overview?.totalClasses         ?? d?.totalClasses         ?? 0,
        totalSubjects:        d?.overview?.totalSubjects        ?? d?.totalSubjects        ?? 0,
        activeSessions:       d?.overview?.activeSessions       ?? d?.activeSessions       ?? 0,
        activeTerms:          d?.overview?.activeTerms          ?? d?.activeTerms          ?? 0,
        pendingAdmissions:    d?.pending?.admissionRequests     ?? d?.pendingAdmissions    ?? 0,
        pendingJobApplications: d?.pending?.jobApplications     ?? d?.pendingJobApplications ?? 0,
        studentsByClass:      d?.studentsByClass  || [],
        staffByRole:          d?.staffByDepartment || d?.staffByRole || [],
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">System Analytics</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Students */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Students</p>
              <p className="text-3xl font-bold text-blue-600">{analytics?.totalStudents || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Staff */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Staff</p>
              <p className="text-3xl font-bold text-green-600">{analytics?.totalStaff || 0}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Classes */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Classes</p>
              <p className="text-3xl font-bold text-purple-600">{analytics?.totalClasses || 0}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
        </div>

        {/* Total Subjects */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Subjects</p>
              <p className="text-3xl font-bold text-orange-600">{analytics?.totalSubjects || 0}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Students by Class</h3>
          <div className="space-y-2">
            {analytics?.studentsByClass?.length > 0 ? analytics.studentsByClass.map((item) => (
              <div key={item._id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="font-medium">{item._id}</span>
                <span className="text-gray-600">{item.count} students</span>
              </div>
            )) : <p className="text-gray-400 text-sm">No data available</p>}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Staff by Department</h3>
          <div className="space-y-2">
            {analytics?.staffByRole?.length > 0 ? analytics.staffByRole.map((item) => (
              <div key={item._id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="font-medium">{item._id || 'Unassigned'}</span>
                <span className="text-gray-600">{item.count} staff</span>
              </div>
            )) : <p className="text-gray-400 text-sm">No data available</p>}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">System Information</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Active Sessions</p>
            <p className="text-xl font-semibold">{analytics?.activeSessions || 0}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Active Terms</p>
            <p className="text-xl font-semibold">{analytics?.activeTerms || 0}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Pending Admissions</p>
            <p className="text-xl font-semibold">{analytics?.pendingAdmissions || 0}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Pending Job Applications</p>
            <p className="text-xl font-semibold">{analytics?.pendingJobApplications || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
