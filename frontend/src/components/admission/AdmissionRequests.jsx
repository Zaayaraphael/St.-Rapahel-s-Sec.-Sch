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
      await axios.put(
        `${API_ENDPOINTS.admission.requests}/${requestId}`,
        { status: newStatus },
        config
      );
      setMessage(`Request ${newStatus.toLowerCase()} successfully`);
      fetchRequests();
    } catch (error) {
      setMessage('Error updating status: ' + (error.response?.data?.message || error.message));
    }
  };

  const filteredRequests = requests.filter(req => {
    if (filter === 'all') return true;
    return req.status === filter;
  });

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="text-lg text-gray-600">Loading admission requests...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Admission Requests</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Filter */}
      <div className="bg-white p-4 rounded-lg shadow">
        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="all">All Requests</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {/* Requests List */}
      {filteredRequests.length > 0 ? (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <div key={request._id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{request.studentName}</h3>
                  <p className="text-sm text-gray-600">
                    Reference: {request.referenceNumber}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  request.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                  request.status === 'Approved' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {request.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600">Date of Birth</p>
                  <p className="font-medium">
                    {new Date(request.dateOfBirth).toLocaleDateString('en-GB')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Class Applying For</p>
                  <p className="font-medium">{request.classApplyingFor}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Parent Name</p>
                  <p className="font-medium">{request.parentName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Parent Phone</p>
                  <p className="font-medium">{request.parentPhone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Parent Email</p>
                  <p className="font-medium">{request.parentEmail}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Previous School</p>
                  <p className="font-medium">{request.previousSchool || 'N/A'}</p>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600">Submitted On</p>
                <p className="font-medium">
                  {new Date(request.createdAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              {request.status === 'Pending' && (
                <div className="flex gap-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleStatusUpdate(request._id, 'Approved')}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(request._id, 'Rejected')}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">
            {filter === 'all' ? 'No admission requests found.' : `No ${filter.toLowerCase()} requests found.`}
          </p>
        </div>
      )}
    </div>
  );
};

export default AdmissionRequests;
