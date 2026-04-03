import { useState, useEffect } from 'react';
import { getFileUrl } from '../../config/api';

const StudentProfile = ({ profile }) => {
  if (!profile) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading profile...</div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Student Profile</h2>
        <div className="text-sm text-gray-500">
          Read-only information
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Personal Information</h3>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Student Photo */}
            <div className="md:col-span-2 lg:col-span-1 flex justify-center md:justify-start">
              {profile.photo ? (
                <img
                  src={getFileUrl(profile.photo)}
                  alt={`${profile.firstName} ${profile.lastName}`}
                  className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-500 text-lg">No Photo</span>
                </div>
              )}
            </div>

            {/* Basic Information */}
            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Student ID</label>
                  <p className="mt-1 text-lg font-semibold text-blue-600">{profile.studentId}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Current Class</label>
                  <p className="mt-1 text-lg font-semibold text-green-600">{profile.currentClass}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">First Name</label>
                  <p className="mt-1 text-gray-900">{profile.firstName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Middle Name</label>
                  <p className="mt-1 text-gray-900">{profile.middleName || 'N/A'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600">Last Name</label>
                  <p className="mt-1 text-gray-900">{profile.lastName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Date of Birth</label>
                  <p className="mt-1 text-gray-900">{formatDate(profile.dateOfBirth)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Academic Information */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Academic Information</h3>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-600">Admission Session</label>
              <p className="mt-1 text-gray-900">{profile.admissionSession}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">Admission Term</label>
              <p className="mt-1 text-gray-900">{profile.admissionTerm}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">Current Session</label>
              <p className="mt-1 text-gray-900 font-medium">{profile.currentSession}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">Current Term</label>
              <p className="mt-1 text-gray-900 font-medium">{profile.currentTerm}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Origin Information */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Origin Information</h3>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-600">Country of Origin</label>
              <p className="mt-1 text-gray-900">{profile.countryOfOrigin}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">State of Origin</label>
              <p className="mt-1 text-gray-900">{profile.stateOfOrigin}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Parent/Guardian Information */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Parent/Guardian Information</h3>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-600">Parent Address</label>
              <p className="mt-1 text-gray-900">{profile.parentAddress}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">Parent Phone Number</label>
              <p className="mt-1 text-gray-900">{profile.parentPhoneNumber}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Information Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Profile Information
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                This information is read-only and managed by the school administration. 
                If you notice any errors or need updates, please contact the admission office.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;