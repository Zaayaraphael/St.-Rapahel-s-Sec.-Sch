import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import BackgroundCarousel from '../components/BackgroundCarousel';
import AnimatedCounter from '../components/AnimatedCounter';
import PhotoGallery from '../components/PhotoGallery';
import StaffProfiles from '../components/StaffProfiles';
import AdmissionRequestModal from '../components/AdmissionRequestModal';
import JobApplicationModal from '../components/JobApplicationModal';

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
        axios.get('http://localhost:5000/api/landing/info'),
        axios.get('http://localhost:5000/api/landing/gallery'),
        axios.get('http://localhost:5000/api/landing/staff'),
        axios.get('http://localhost:5000/api/landing/statistics'),
      ]);

      setLandingData({
        info: infoRes.data,
        gallery: galleryRes.data,
        staff: staffRes.data,
        statistics: statsRes.data,
      });
    } catch (error) {
      console.error('Error fetching landing data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  const backgroundImages = landingData?.info?.backgroundImages || [];
  const schoolInfo = landingData?.info || {};
  const statistics = landingData?.statistics || {};

  return (
    <div className="min-h-screen">
      <Navbar
        onAdmissionClick={() => setShowAdmissionModal(true)}
        onVacancyClick={() => setShowJobModal(true)}
      />

      {/* Hero Section with Background Carousel */}
      <section className="relative h-screen flex items-center justify-center">
        <BackgroundCarousel images={backgroundImages} />
        <div className="relative z-10 text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            {schoolInfo.schoolName || 'Mount St. Raphael\'s Secondary School'}
          </h1>
          <p className="text-xl md:text-2xl mb-2">
            {schoolInfo.address || 'Ushongo Town, Benue State'}
          </p>
          <p className="text-lg md:text-xl italic">
            {schoolInfo.motto || 'Per Scientiam et Virtutem'}
          </p>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
            Our Achievements
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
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
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
              Our History
            </h2>
            <div className="max-w-4xl mx-auto">
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                {schoolInfo.schoolHistory}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Photo Gallery Section */}
      {landingData?.gallery && landingData.gallery.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
              Photo Gallery
            </h2>
            <PhotoGallery images={landingData.gallery} />
          </div>
        </section>
      )}

      {/* Staff Profiles Section */}
      {landingData?.staff && landingData.staff.length > 0 && (
        <section id="staff" className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
              Our Staff
            </h2>
            <StaffProfiles staff={landingData.staff} />
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-blue-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-2">
            &copy; {new Date().getFullYear()} St. Raphael's Secondary School, Ushongo
          </p>
          <p className="text-sm text-blue-200">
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
