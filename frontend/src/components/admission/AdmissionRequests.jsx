import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const AdmissionRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [filter, setFilter] = useState('all');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const response = await axios.get(API_ENDPOINTS.admission.requests, config);
      setRequests(response.data.data);
    } catch (error) {
      setMessage('Error fetching requests: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    try {
      await axios.put(`${API_ENDPOINTS.admission.requests}/${requestId}`, { status: newStatus }, config);
      setMessage(`Request ${newStatus.toLowerCase()} successfully`);
      fetchRequests();
    } catch (error) {
      setMessage('Error updating status: ' + (error.response?.data?.message || error.message));
    }
  };

  const filteredRequests = requests.filter((req) => {
    if (filter === 'all') return true;
    return req.status === filter;
  });

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-lg text-gray-600">Loading admission requests...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="text-3xl font-bold text-gray-900">Admission Requests</h2>
        <p className="max-w-2xl text-sm text-gray-600">Review incoming admission requests with clear status badges and fast approval actions.</p>
      </div>

      {message && (
        <div className={`rounded-3xl p-4 ${message.includes('Error') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
          {message}
        </div>
      )}

      <div className="rounded-3xl border border-gray-200 bg-white shadow-sm p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-700">Filter by status</p>
            <p className="text-sm text-gray-500 mt-1">Show only pending, approved or rejected requests.</p>
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full sm:w-56 px-4 py-3 border border-gray-200 rounded-3xl bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition"
          >
            <option value="all">All Requests</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {filteredRequests.length > 0 ? (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <div key={request._id} className="rounded-3xl border border-gray-200 bg-white shadow-sm p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-gray-900">{request.studentName}</h3>
                  <p className="text-sm text-gray-500">Reference: {request.referenceNumber}</p>
                </div>
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${
                  request.status === 'Pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : request.status === 'Approved'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {request.status}
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Date of Birth</p>
                  <p className="mt-2 font-semibold text-gray-900">{new Date(request.dateOfBirth).toLocaleDateString('en-GB')}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Class Applying For</p>
                  <p className="mt-2 font-semibold text-gray-900">{request.classApplyingFor}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Parent Contact</p>
                  <p className="mt-2 font-semibold text-gray-900">{request.parentName}</p>
                  <p className="text-sm text-gray-600 mt-1">{request.parentPhone}</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Parent Email</p>
                  <p className="mt-2 font-semibold text-gray-900">{request.parentEmail}</p>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Previous School</p>
                  <p className="mt-2 font-semibold text-gray-900">{request.previousSchool || 'N/A'}</p>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-t border-gray-100 pt-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Submitted On</p>
                  <p className="mt-2 font-semibold text-gray-900">
                    {new Date(request.createdAt).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                {request.status === 'Pending' && (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button onClick={() => handleStatusUpdate(request._id, 'Approved')} className="rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700">
                      Approve
                    </button>
                    <button onClick={() => handleStatusUpdate(request._id, 'Rejected')} className="rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700">
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-gray-200 bg-white shadow-sm p-12 text-center">
          <p className="text-gray-600">{filter === 'all' ? 'No admission requests found.' : `No ${filter.toLowerCase()} requests found.`}</p>
        </div>
      )}
    </div>
  );
};

export default AdmissionRequests;
