import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import LoadingSpinner from '../LoadingSpinner';
import { showSuccess, showError } from '../../utils/toast';

const LandingContentManager = () => {
  const [content, setContent] = useState(null);
  const [staff, setStaff] = useState([]);
  const [galleryImages, setGalleryImages] = useState([]);
  const [schoolHistory, setSchoolHistory] = useState('');
  const [statistics, setStatistics] = useState({
    graduatedStudentsCount: 0,
    totalStudentsCount: 0,
    totalStaffCount: 0
  });
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [portalSettings, setPortalSettings] = useState({ jobApplicationOpen: false, admissionOpen: false });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchContent();
    fetchStaff();
    fetchGalleryImages();
  }, []);

  const fetchContent = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.landing.info);
      const data = response.data?.data || response.data;
      setContent(data);
      setSchoolHistory(data.schoolHistory || '');
      setStatistics({
        graduatedStudentsCount: data.graduatedStudentsCount || 0,
        totalStudentsCount: data.totalStudentsCount || 0,
        totalStaffCount: data.totalStaffCount || 0,
      });
      setPortalSettings({
        jobApplicationOpen: data.jobApplicationOpen ?? false,
        admissionOpen: data.admissionOpen ?? false,
      });
    } catch (error) {
      console.error('Error fetching content:', error);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.staff, config);
      const data = response.data;
      setStaff(Array.isArray(data) ? data : (data?.staff || data?.data || []));
    } catch (error) {
      console.error('Error fetching staff:', error);
      setStaff([]);
    }
  };

  const fetchGalleryImages = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.landing.gallery);
      const data = response.data;
      // Handle both array response and wrapped response
      setGalleryImages(Array.isArray(data) ? data : (data?.images || data?.data || []));
    } catch (error) {
      console.error('Error fetching gallery:', error);
      setGalleryImages([]);
    }
  };

  const handleUploadGalleryImage = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLoading(true);
    setMessage('');
    try {
      await axios.post('http://localhost:5000/api/admin/landing/gallery', formData, config);
      showSuccess('Gallery image uploaded successfully');
      setMessage('Gallery image uploaded successfully');
      fetchGalleryImages();
      e.target.reset();
    } catch (error) {
      const errorMsg = 'Error uploading image: ' + (error.response?.data?.message || error.message);
      showError(errorMsg);
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateHistory = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await axios.put('http://localhost:5000/api/admin/landing/history', 
        { schoolHistory }, config);
      showSuccess('School history updated successfully');
      setMessage('School history updated successfully');
      fetchContent();
    } catch (error) {
      const errorMsg = 'Error updating history: ' + (error.response?.data?.message || error.message);
      showError(errorMsg);
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatistics = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await axios.put('http://localhost:5000/api/admin/landing/statistics', statistics, config);
      showSuccess('Statistics updated successfully');
      setMessage('Statistics updated successfully');
      fetchContent();
    } catch (error) {
      const errorMsg = 'Error updating statistics: ' + (error.response?.data?.message || error.message);
      showError(errorMsg);
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handlePostStaffProfile = async (e) => {
    e.preventDefault();
    if (!selectedStaffId) return;
    setLoading(true);
    setMessage('');
    try {
      await axios.post('http://localhost:5000/api/admin/landing/staff-profile', 
        { staffId: selectedStaffId }, config);
      showSuccess('Staff profile posted to landing page');
      setMessage('Staff profile posted to landing page');
      setSelectedStaffId('');
      fetchStaff();
    } catch (error) {
      const errorMsg = 'Error posting staff: ' + (error.response?.data?.message || error.message);
      showError(errorMsg);
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveStaffProfile = async (staffId) => {
    if (!confirm('Remove this staff profile from landing page?')) return;
    setLoading(true);
    setMessage('');
    try {
      await axios.delete(`http://localhost:5000/api/admin/landing/staff-profile/${staffId}`, config);
      showSuccess('Staff profile removed from landing page');
      setMessage('Staff profile removed from landing page');
      fetchStaff();
    } catch (error) {
      const errorMsg = 'Error removing staff: ' + (error.response?.data?.message || error.message);
      showError(errorMsg);
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadBackground = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLoading(true);
    setMessage('');
    try {
      await axios.post('http://localhost:5000/api/admin/landing/background', formData, config);
      showSuccess('Background image uploaded successfully');
      setMessage('Background image uploaded successfully');
      e.target.reset();
    } catch (error) {
      const errorMsg = 'Error uploading background: ' + (error.response?.data?.message || error.message);
      showError(errorMsg);
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePortal = async (field) => {
    const updated = { ...portalSettings, [field]: !portalSettings[field] };
    setPortalSettings(updated);
    try {
      await axios.put(API_ENDPOINTS.admin.portalSettings, { [field]: updated[field] }, config);
      showSuccess(`${field === 'jobApplicationOpen' ? 'Job application' : 'Admission'} portal ${updated[field] ? 'opened' : 'closed'}`);
    } catch (error) {
      // revert on failure
      setPortalSettings(portalSettings);
      showError('Error updating portal settings: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Landing Page Content Management</h2>

      {/* Portal Open/Close Toggles */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Portal Settings</h3>
        <div className="space-y-4">
          {[
            { field: 'jobApplicationOpen', label: 'Job Applications', desc: 'When ON, applicants can submit job applications from the landing page.' },
            { field: 'admissionOpen', label: 'Admission Requests', desc: 'When ON, parents can submit admission requests from the landing page.' },
          ].map(({ field, label, desc }) => (
            <div key={field} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <p className="font-medium text-gray-800">{label}</p>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
              <button
                type="button"
                onClick={() => handleTogglePortal(field)}
                className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors focus:outline-none ${
                  portalSettings[field] ? 'bg-green-500' : 'bg-gray-300'
                }`}
              >
                <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  portalSettings[field] ? 'translate-x-8' : 'translate-x-1'
                }`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* School History */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">School History</h3>
        <form onSubmit={handleUpdateHistory}>
          <textarea
            value={schoolHistory}
            onChange={(e) => setSchoolHistory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
            rows="6"
            placeholder="Enter school history..."
          />
          <button
            type="submit"
            disabled={loading}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" color="white" message="" />
                <span className="ml-2">Updating...</span>
              </>
            ) : (
              'Update History'
            )}
          </button>
        </form>
      </div>

      {/* Statistics */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Statistics</h3>
        <form onSubmit={handleUpdateStatistics} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Graduated Students</label>
            <input
              type="number"
              value={statistics.graduatedStudentsCount}
              onChange={(e) => setStatistics({...statistics, graduatedStudentsCount: parseInt(e.target.value) || 0})}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Total Students</label>
            <input
              type="number"
              value={statistics.totalStudentsCount}
              onChange={(e) => setStatistics({...statistics, totalStudentsCount: parseInt(e.target.value) || 0})}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Total Staff</label>
            <input
              type="number"
              value={statistics.totalStaffCount}
              onChange={(e) => setStatistics({...statistics, totalStaffCount: parseInt(e.target.value) || 0})}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center"
          >
            {loading ? (
              <>
                <LoadingSpinner size="sm" color="white" message="" />
                <span className="ml-2">Updating...</span>
              </>
            ) : (
              'Update Statistics'
            )}
          </button>
        </form>
      </div>

      {/* Gallery Images */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Gallery Images</h3>
        <form onSubmit={handleUploadGalleryImage} className="mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Image</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                required
                className="mt-1 w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Caption (optional)</label>
              <input
                type="text"
                name="caption"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" color="white" message="" />
                  <span className="ml-2">Uploading...</span>
                </>
              ) : (
                'Upload Image'
              )}
            </button>
          </div>
        </form>
        <div className="grid grid-cols-3 gap-4">
          {galleryImages.map((img) => (
            <div key={img._id} className="relative">
              <img src={img.imageUrl} alt={img.caption} className="w-full h-32 object-cover rounded" />
              {img.caption && <p className="text-sm text-gray-600 mt-1">{img.caption}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Background Images */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Background Images</h3>
        <form onSubmit={handleUploadBackground}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Background Image</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                required
                className="mt-1 w-full"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" color="white" message="" />
                  <span className="ml-2">Uploading...</span>
                </>
              ) : (
                'Upload Background'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Staff Profiles */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Staff Profiles on Landing Page</h3>
        <form onSubmit={handlePostStaffProfile} className="mb-6">
          <div className="flex gap-4">
            <select
              value={selectedStaffId}
              onChange={(e) => setSelectedStaffId(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select staff to add...</option>
              {staff.filter(s => !s.displayOnLanding).map((s) => (
                <option key={s._id} value={s._id}>
                  {s.firstName} {s.lastName}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={loading || !selectedStaffId}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" color="white" message="" />
                  <span className="ml-2">Adding...</span>
                </>
              ) : (
                'Add to Landing'
              )}
            </button>
          </div>
        </form>
        <div className="space-y-2">
          {staff.filter(s => s.displayOnLanding).map((s) => (
            <div key={s._id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div className="flex items-center gap-3">
                {s.photo && <img src={s.photo} alt={s.firstName} className="w-10 h-10 rounded-full object-cover" />}
                <div>
                  <p className="font-medium">{s.firstName} {s.lastName}</p>
                  <p className="text-sm text-gray-600">{s.qualification}</p>
                </div>
              </div>
              <button
                onClick={() => handleRemoveStaffProfile(s._id)}
                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LandingContentManager;
