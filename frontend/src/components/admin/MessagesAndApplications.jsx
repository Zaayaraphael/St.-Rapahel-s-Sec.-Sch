import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config/api';

const MessagesAndApplications = () => {
  const [activeTab, setActiveTab] = useState('contact');
  const [contactMessages, setContactMessages] = useState([]);
  const [admissionRequests, setAdmissionRequests] = useState([]);
  const [jobApplications, setJobApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const normalize = (d) => Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : [];

  useEffect(() => {
    fetchContactMessages();
    fetchAdmissionRequests();
    fetchJobApplications();
  }, []);

  const fetchContactMessages = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/contact-messages`, config);
      setContactMessages(normalize(res.data));
    } catch (error) {
      console.error('Error fetching contact messages:', error);
    }
  };

  const fetchAdmissionRequests = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/admission-requests`, config);
      setAdmissionRequests(normalize(res.data));
    } catch (error) {
      console.error('Error fetching admission requests:', error);
    }
  };

  const fetchJobApplications = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/job-applications`, config);
      setJobApplications(normalize(res.data));
    } catch (error) {
      console.error('Error fetching job applications:', error);
    }
  };

  const updateContactStatus = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`${API_BASE_URL}/api/admin/contact-messages/${id}`, { status }, config);
      setMessage('Status updated successfully');
      fetchContactMessages();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const updateAdmissionStatus = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`${API_BASE_URL}/api/admin/admission-requests/${id}`, { status }, config);
      setMessage('Status updated successfully');
      fetchAdmissionRequests();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const updateJobStatus = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`${API_BASE_URL}/api/admin/job-applications/${id}`, { status }, config);
      setMessage('Status updated successfully');
      fetchJobApplications();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Messages & Applications</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-4">
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-4 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'contact'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Contact Messages ({contactMessages.length})
          </button>
          <button
            onClick={() => setActiveTab('admission')}
            className={`px-4 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'admission'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Admission Requests ({admissionRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'jobs'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Job Applications ({jobApplications.length})
          </button>
        </nav>
      </div>

      {/* Contact Messages */}
      {activeTab === 'contact' && (
        <div className="space-y-4">
          {contactMessages.map((msg) => (
            <div key={msg._id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{msg.senderName}</h3>
                  <p className="text-sm text-gray-600">{msg.senderEmail} | {msg.senderPhone}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs ${
                  msg.status === 'Unread' ? 'bg-yellow-100 text-yellow-800' :
                  msg.status === 'Read' ? 'bg-blue-100 text-blue-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {msg.status}
                </span>
              </div>
              <p className="text-gray-700 mb-4">{msg.message}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => updateContactStatus(msg._id, 'Read')}
                  disabled={loading}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
                >
                  Mark as Read
                </button>
                <button
                  onClick={() => updateContactStatus(msg._id, 'Responded')}
                  disabled={loading}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:bg-gray-400"
                >
                  Mark as Responded
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admission Requests */}
      {activeTab === 'admission' && (
        <div className="space-y-4">
          {admissionRequests.map((req) => (
            <div key={req._id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{req.studentName}</h3>
                  <p className="text-sm text-gray-600">
                    DOB: {new Date(req.dateOfBirth).toLocaleDateString()} | Class: {req.classApplyingFor}
                  </p>
                  <p className="text-sm text-gray-600">
                    Parent: {req.parentName} | {req.parentPhone} | {req.parentEmail}
                  </p>
                  <p className="text-sm text-gray-600">Previous School: {req.previousSchool}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Ref: {req.referenceNumber} | {new Date(req.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs ${
                  req.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                  req.status === 'Approved' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {req.status}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => updateAdmissionStatus(req._id, 'Approved')}
                  disabled={loading}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:bg-gray-400"
                >
                  Approve
                </button>
                <button
                  onClick={() => updateAdmissionStatus(req._id, 'Rejected')}
                  disabled={loading}
                  className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:bg-gray-400"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Applications */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          {jobApplications.map((app) => (
            <div key={app._id} className="bg-white p-6 rounded-lg shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{app.applicantName}</h3>
                  <p className="text-sm text-gray-600">{app.email} | {app.phoneNumber}</p>
                  <p className="text-sm text-gray-600">
                    Position: {app.positionApplyingFor} | Qualification: {app.qualification}
                  </p>
                  <p className="text-sm text-gray-600">Experience: {app.yearsOfExperience} years</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(app.createdAt).toLocaleString()}
                  </p>
                  {app.cvUrl && (
                    <a
                      href={`${API_BASE_URL}${app.cvUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm mt-2 inline-block mr-4"
                    >
                      View CV
                    </a>
                  )}
                  {app.certificateUrl && (
                    <a
                      href={`${API_BASE_URL}${app.certificateUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-600 hover:underline text-sm mt-2 inline-block"
                    >
                      View Certificate
                    </a>
                  )}
                </div>
                <span className={`px-3 py-1 rounded-full text-xs ${
                  app.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                  app.status === 'Reviewed' ? 'bg-blue-100 text-blue-800' :
                  app.status === 'Shortlisted' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {app.status}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => updateJobStatus(app._id, 'Reviewed')}
                  disabled={loading}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:bg-gray-400"
                >
                  Mark as Reviewed
                </button>
                <button
                  onClick={() => updateJobStatus(app._id, 'Shortlisted')}
                  disabled={loading}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:bg-gray-400"
                >
                  Shortlist
                </button>
                <button
                  onClick={() => updateJobStatus(app._id, 'Rejected')}
                  disabled={loading}
                  className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 disabled:bg-gray-400"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MessagesAndApplications;
