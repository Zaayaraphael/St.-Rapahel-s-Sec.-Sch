import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../../config/api';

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

const Toast = ({ msg, type }) => {
  if (!msg) return null;
  const ok = type !== 'error';
  return (
    <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold ${ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${ok ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{ok ? '✓' : '✕'}</span>
      {msg}
    </div>
  );
};

const statusBadge = (status) => {
  const map = {
    Unread: 'bg-yellow-100 text-yellow-700',
    Read: 'bg-blue-100 text-blue-700',
    Responded: 'bg-green-100 text-green-700',
    Pending: 'bg-yellow-100 text-yellow-700',
    Approved: 'bg-green-100 text-green-700',
    Rejected: 'bg-red-100 text-red-700',
    Reviewed: 'bg-blue-100 text-blue-700',
    Shortlisted: 'bg-purple-100 text-purple-700',
  };
  return map[status] || 'bg-gray-100 text-gray-600';
};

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
    } catch (error) { console.error('Error fetching contact messages:', error); }
  };

  const fetchAdmissionRequests = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/admission-requests`, config);
      setAdmissionRequests(normalize(res.data));
    } catch (error) { console.error('Error fetching admission requests:', error); }
  };

  const fetchJobApplications = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/admin/job-applications`, config);
      setJobApplications(normalize(res.data));
    } catch (error) { console.error('Error fetching job applications:', error); }
  };

  const updateContactStatus = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`${API_BASE_URL}/api/admin/contact-messages/${id}`, { status }, config);
      setMessage('Status updated successfully');
      fetchContactMessages();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const updateAdmissionStatus = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`${API_BASE_URL}/api/admin/admission-requests/${id}`, { status }, config);
      setMessage('Status updated successfully');
      fetchAdmissionRequests();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const updateJobStatus = async (id, status) => {
    setLoading(true);
    try {
      await axios.put(`${API_BASE_URL}/api/admin/job-applications/${id}`, { status }, config);
      setMessage('Status updated successfully');
      fetchJobApplications();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const tabs = [
    { key: 'contact', label: 'Messages', count: contactMessages.length, emoji: '✉️' },
    { key: 'admission', label: 'Admissions', count: admissionRequests.length, emoji: '🎓' },
    { key: 'jobs', label: 'Job Applications', count: jobApplications.length, emoji: '💼' },
  ];

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      {/* Tabs */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-bold whitespace-nowrap border-b-2 transition-all flex-1 justify-center
                ${activeTab === tab.key
                  ? 'border-blue-600 text-blue-600 bg-blue-50/40'
                  : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}>
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-black ${activeTab === tab.key ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Contact Messages */}
      {activeTab === 'contact' && (
        <div className="flex flex-col gap-5">
          {contactMessages.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-3">✉️</p>
              <p className="text-sm font-semibold text-gray-500">No messages yet</p>
            </div>
          ) : contactMessages.map((msg) => (
            <div key={msg._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-black text-sm flex-shrink-0">
                      {msg.senderName?.[0] || '?'}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{msg.senderName}</p>
                      <p className="text-xs text-gray-500">{msg.senderEmail}{msg.senderPhone ? ` · ${msg.senderPhone}` : ''}</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 ml-12">{new Date(msg.createdAt).toLocaleString()}</p>
                </div>
                <span className={`self-start px-2.5 py-1 rounded-full text-xs font-bold ${statusBadge(msg.status)}`}>{msg.status}</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed mb-5 pl-12">{msg.message}</p>
              <div className="flex flex-wrap gap-2 pl-12">
                <button onClick={() => updateContactStatus(msg._id, 'Read')} disabled={loading}
                  className="px-4 py-2 text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl transition-all disabled:opacity-50">
                  {loading ? '…' : 'Mark as Read'}
                </button>
                <button onClick={() => updateContactStatus(msg._id, 'Responded')} disabled={loading}
                  className="px-4 py-2 text-xs font-bold bg-green-600 hover:bg-green-700 text-white rounded-xl transition-all disabled:opacity-50">
                  {loading ? '…' : 'Mark as Responded'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Admission Requests */}
      {activeTab === 'admission' && (
        <div className="flex flex-col gap-5">
          {admissionRequests.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-3">🎓</p>
              <p className="text-sm font-semibold text-gray-500">No admission requests yet</p>
            </div>
          ) : admissionRequests.map((req) => (
            <div key={req._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div>
                  <p className="font-bold text-gray-900 text-base">{req.studentName}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-gray-500">
                    <span>DOB: {new Date(req.dateOfBirth).toLocaleDateString()}</span>
                    <span>Class: <strong className="text-gray-700">{req.classApplyingFor}</strong></span>
                    <span>Ref: <span className="font-mono">{req.referenceNumber}</span></span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-gray-500">
                    <span>Parent: {req.parentName}</span>
                    <span>{req.parentPhone}</span>
                    {req.parentEmail && <span>{req.parentEmail}</span>}
                  </div>
                  {req.previousSchool && <p className="text-xs text-gray-500 mt-1">Previous School: {req.previousSchool}</p>}
                  <p className="text-xs text-gray-400 mt-1">{new Date(req.createdAt).toLocaleString()}</p>
                </div>
                <span className={`self-start px-2.5 py-1 rounded-full text-xs font-bold ${statusBadge(req.status)}`}>{req.status}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => updateAdmissionStatus(req._id, 'Approved')} disabled={loading}
                  className="px-4 py-2 text-xs font-bold bg-green-600 hover:bg-green-700 text-white rounded-xl transition-all disabled:opacity-50">
                  {loading ? '…' : 'Approve'}
                </button>
                <button onClick={() => updateAdmissionStatus(req._id, 'Rejected')} disabled={loading}
                  className="px-4 py-2 text-xs font-bold border border-red-200 text-red-600 hover:bg-red-50 rounded-xl transition-all disabled:opacity-50">
                  {loading ? '…' : 'Reject'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Applications */}
      {activeTab === 'jobs' && (
        <div className="flex flex-col gap-5">
          {jobApplications.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-3">💼</p>
              <p className="text-sm font-semibold text-gray-500">No job applications yet</p>
            </div>
          ) : jobApplications.map((app) => (
            <div key={app._id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-4">
                <div>
                  <p className="font-bold text-gray-900 text-base">{app.applicantName}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5 text-xs text-gray-500">
                    <span>{app.email}</span>
                    <span>{app.phoneNumber}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-xs text-gray-500">
                    <span>Position: <strong className="text-gray-700">{app.positionApplyingFor}</strong></span>
                    <span>Qualification: {app.qualification}</span>
                    <span>Experience: {app.yearsOfExperience} yr{app.yearsOfExperience !== 1 ? 's' : ''}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{new Date(app.createdAt).toLocaleString()}</p>
                  <div className="flex gap-3 mt-2">
                    {app.cvUrl && (
                      <a href={`${API_BASE_URL}${app.cvUrl}`} target="_blank" rel="noopener noreferrer"
                        className="text-xs font-bold text-blue-600 hover:underline">View CV ↗</a>
                    )}
                    {app.certificateUrl && (
                      <a href={`${API_BASE_URL}${app.certificateUrl}`} target="_blank" rel="noopener noreferrer"
                        className="text-xs font-bold text-green-600 hover:underline">View Certificate ↗</a>
                    )}
                  </div>
                </div>
                <span className={`self-start px-2.5 py-1 rounded-full text-xs font-bold ${statusBadge(app.status)}`}>{app.status}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => updateJobStatus(app._id, 'Reviewed')} disabled={loading}
                  className="px-4 py-2 text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl transition-all disabled:opacity-50">
                  {loading ? '…' : 'Mark Reviewed'}
                </button>
                <button onClick={() => updateJobStatus(app._id, 'Shortlisted')} disabled={loading}
                  className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all disabled:opacity-50">
                  {loading ? '…' : 'Shortlist'}
                </button>
                <button onClick={() => updateJobStatus(app._id, 'Rejected')} disabled={loading}
                  className="px-4 py-2 text-xs font-bold border border-red-200 text-red-600 hover:bg-red-50 rounded-xl transition-all disabled:opacity-50">
                  {loading ? '…' : 'Reject'}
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
