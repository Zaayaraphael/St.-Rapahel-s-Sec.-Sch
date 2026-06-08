import { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import BackgroundCarousel from '../components/BackgroundCarousel';
import SchoolLogo, { LogoBadge } from '../components/SchoolLogo';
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
  const [portalStatus, setPortalStatus] = useState({ jobApplicationOpen: false, admissionOpen: false });
  const [portalNotice, setPortalNotice] = useState(null); // 'job' | 'admission' | null
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLandingData();
    fetchPortalStatus();
  }, []);

  const fetchPortalStatus = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.landing.portalStatus);
      setPortalStatus(res.data?.data || {});
    } catch {
      // silently fail — defaults to closed
    }
  };

  const handleVacancyClick = () => {
    if (portalStatus.jobApplicationOpen) {
      setShowJobModal(true);
    } else {
      setPortalNotice('job');
    }
  };

  const handleAdmissionClick = () => {
    if (portalStatus.admissionOpen) {
      setShowAdmissionModal(true);
    } else {
      setPortalNotice('admission');
    }
  };

  const fetchLandingData = async () => {
    try {
      const [infoRes, galleryRes, staffRes, statsRes] = await Promise.all([
        axios.get(API_ENDPOINTS.landing.info),
        axios.get(API_ENDPOINTS.landing.gallery),
        axios.get(API_ENDPOINTS.landing.staff),
        axios.get(API_ENDPOINTS.landing.statistics),
      ]);

      setLandingData({
        info: infoRes.data?.data || infoRes.data,
        gallery: galleryRes.data?.data || galleryRes.data,
        staff: staffRes.data?.data || staffRes.data,
        statistics: statsRes.data?.data || statsRes.data,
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
        <LoadingSpinner size="lg" message="Loading..." />
      </div>
    );
  }

  // Static background images from public folder
  const backgroundImages = [
    '/images/bg1.jfif',
    '/images/bg2.jfif',
    '/images/bg3.jfif',
  ];
  const schoolInfo = landingData?.info || {};
  const statistics = landingData?.statistics || {};

  return (
    <div className="min-h-screen">
      <Navbar
        onAdmissionClick={handleAdmissionClick}
        onVacancyClick={handleVacancyClick}
      />

      {/* Hero Section with Background Carousel */}
      <section className="relative flex items-center justify-center overflow-hidden" style={{ height: '100vh', paddingTop: '96px' }}>
        <BackgroundCarousel images={backgroundImages} />
        <div className="relative z-10 text-center text-white px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto -mt-20">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 px-8 sm:px-12 md:px-16 py-10 sm:py-12 md:py-14">
            {/* Big logo badge */}
            <div className="flex justify-center mb-6">
              <div className="rounded-full bg-white/20 border-4 border-white/40 p-2 shadow-2xl">
                <SchoolLogo size="hero" className="border-0 shadow-none" />
                <LogoBadge size="hero" className="hidden" />
              </div>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold mb-4 sm:mb-5 leading-tight tracking-tight drop-shadow-lg uppercase">
              {schoolInfo.schoolName || "Raphael's Academy School"}
            </h1>
            <div className="w-20 h-1 bg-white/60 mx-auto mb-4 sm:mb-5" />
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-2 sm:mb-3 font-medium drop-shadow-md tracking-wide">
              {schoolInfo.address || 'Benue State, Nigeria'}
            </p>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl italic font-light drop-shadow-md text-white/90">
              {schoolInfo.motto || 'Excellence in Education'}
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

      {/* ── Footer ── */}
      <footer className="bg-gray-900 text-gray-300">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

            {/* Brand */}
            <div className="lg:col-span-1">
              <h3 className="text-white font-bold text-lg mb-3">Raphael's Academy</h3>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">
                School<br />Plateau State, Nigeria
              </p>
              <p className="text-xs text-blue-400 italic">Excellence in Education</p>
            </div>

            {/* Useful Links */}
            <div>
              <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Useful Links</h4>
              <ul className="space-y-2.5 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Home</a></li>
                <li><a href="#staff" className="hover:text-white transition-colors">Our Staff</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><button onClick={() => setShowAdmissionModal(true)} className="hover:text-white transition-colors">Apply for Admission</button></li>
                <li><button onClick={() => setShowJobModal(true)} className="hover:text-white transition-colors">Job Vacancies</button></li>
              </ul>
            </div>

            {/* Student Portal */}
            <div>
              <h4 className="text-white font-semibold text-sm uppercase tracking-wider  mb-4">Student Portal</h4>
              <ul className="space-y-2.5 text-sm">
                <li><span className="text-gray-400">View Results</span></li>
                <li><span className="text-gray-400">Check Timetable</span></li>
                <li><span className="text-gray-400">Attendance Record</span></li>
                <li><span className="text-gray-400">Exam Timetable</span></li>
              </ul>
              <p className="text-xs text-gray-500 mt-3">Login required to access portal</p>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">Contact Us</h4>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5">📍</span>
                  <span>Plateau State, Nigeria</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>📞</span>
                  <span>+234 810 701 6650</span>
                </li>
                <li className="flex items-start gap-2">
                  <span>✉️</span>
                  <span>raphaelzaaya1@gmail.com</span>
                </li>
                <li className="flex items-start gap-2 pt-2 border-t border-gray-800">
                  <span>🕐</span>
                  <div>
                    <p className="text-gray-300 font-medium mb-0.5">Office Hours</p>
                    <p className="text-gray-400">Mon – Fri: 8:00 AM – 4:00 PM</p>
                    <p className="text-gray-400">Saturday: 9:00 AM – 1:00 PM</p>
                    <p className="text-gray-500 text-xs mt-1">Closed on Sundays & Public Holidays</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} Raphael's Academy School. All rights reserved.</p>
            
          </div>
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

      {/* Portal closed / open notice modal */}
      {portalNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
            {portalNotice === 'job' ? (
              <>
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Applications Closed</h3>
                <p className="text-gray-600 text-sm">
                  Job applications are not currently open at Raphael's Academy School. Please check back later or contact the school for more information.
                </p>
              </>
            ) : (
              <>
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Admissions Closed</h3>
                <p className="text-gray-600 text-sm">
                  Admission applications are not currently open at Raphael's Academy School. Please check back later or contact the school for more information.
                </p>
              </>
            )}
            <button
              onClick={() => setPortalNotice(null)}
              className="mt-6 px-8 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
