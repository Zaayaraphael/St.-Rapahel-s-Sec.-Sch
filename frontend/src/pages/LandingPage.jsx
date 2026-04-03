import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import BackgroundCarousel from '../components/BackgroundCarousel';
import AnimatedCounter from '../components/AnimatedCounter';
import PhotoGallery from '../components/PhotoGallery';
import StaffProfiles from '../components/StaffProfiles';
import AdmissionRequestModal from '../components/AdmissionRequestModal';
import JobApplicationModal from '../components/JobApplicationModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { API_ENDPOINTS } from '../config/api';
import { showError } from '../utils/toast';

const LandingPage = () => {
  const [landingData, setLandingData] = useState(null);
  const [showAdmissionModal, setShowAdmissionModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLandingData();
  }, []);

  const fetchLandingData = async () => {
    try {
      const [infoRes, galleryRes, staffRes, statsRes] = await Promise.all([
        axios.get(API_ENDPOINTS.landing.info),
        axios.get(API_ENDPOINTS.landing.gallery),
        axios.get(API_ENDPOINTS.landing.staff),
        axios.get(API_ENDPOINTS.landing.statistics),
      ]);

      setLandingData({
        info: infoRes.data,
        gallery: galleryRes.data,
        staff: staffRes.data,
        statistics: statsRes.data,
      });
    } catch (error) {
      console.error('Error fetching landing data:', error);
      showError('Failed to load some content. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <LoadingSpinner size="lg" message="Loading school information..." />
      </div>
    );
  }

  // Static background images from public folder
  const backgroundImages = [
    '/images/bg1.jpg',
    '/images/bg2.jpg',
    '/images/bg3.jpg',
  ];
  const schoolInfo = landingData?.info || {};
  const statistics = landingData?.statistics || {};

  return (
    <div className="min-h-screen">
      <Navbar
        onAdmissionClick={() => setShowAdmissionModal(true)}
        onVacancyClick={() => setShowJobModal(true)}
      />

      {/* Hero Section with Background Carousel */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <BackgroundCarousel images={backgroundImages} />
        <div className="relative z-10 text-center text-white px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto animate-fade-in">
          <div className="backdrop-blur-sm bg-black/20 rounded-2xl p-6 sm:p-8 md:p-10 lg:p-12 shadow-2xl">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 leading-tight drop-shadow-lg">
              {schoolInfo.schoolName || 'St. Patrick\'s Secondary School'}
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-3 sm:mb-4 font-medium drop-shadow-md">
              {schoolInfo.address || 'Use-Ushongo, Benue State'}
            </p>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl italic font-light drop-shadow-md">
              {schoolInfo.motto || 'Excellence Through Knowledge'}
            </p>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12 md:mb-16 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Our Achievements
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 lg:gap-10">
            <AnimatedCounter
              end={statistics.graduatedStudents || 0}
              label="Graduated Students"
            />
            <AnimatedCounter
              end={statistics.totalStudents || 0}
              label="Current Students"
            />
            <AnimatedCounter
              end={statistics.totalStaff || 0}
              label="Qualified Staff"
            />
          </div>
        </div>
      </section>

      {/* School History Section */}
      {schoolInfo.schoolHistory && (
        <section className="py-12 sm:py-16 md:py-20 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12 md:mb-16 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Our History
            </h2>
            <div className="max-w-4xl mx-auto bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-6 sm:p-8 md:p-10 shadow-lg">
              <p className="text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed whitespace-pre-line">
                {schoolInfo.schoolHistory}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Photo Gallery Section */}
      {landingData?.gallery && landingData.gallery.length > 0 && (
        <section className="py-12 sm:py-16 md:py-20 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12 md:mb-16 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Photo Gallery
            </h2>
            <PhotoGallery images={landingData.gallery} />
          </div>
        </section>
      )}

      {/* Staff Profiles Section */}
      {landingData?.staff && landingData.staff.length > 0 && (
        <section id="staff" className="py-12 sm:py-16 md:py-20 bg-white">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-center mb-8 sm:mb-12 md:mb-16 bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent">
              Our Staff
            </h2>
            <StaffProfiles staff={landingData.staff} />
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white py-8 sm:py-10 md:py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="mb-2 text-sm sm:text-base md:text-lg font-medium">
            &copy; {new Date().getFullYear()} St. Patrick's Secondary School, Use-Ushongo
          </p>
          <p className="text-xs sm:text-sm md:text-base text-blue-200">
            All rights reserved
          </p>
        </div>
      </footer>

      {/* Modals */}
      <AdmissionRequestModal
        isOpen={showAdmissionModal}
        onClose={() => setShowAdmissionModal(false)}
      />
      <JobApplicationModal
        isOpen={showJobModal}
        onClose={() => setShowJobModal(false)}
      />
    </div>
  );
};

export default LandingPage;
