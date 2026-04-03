/**
 * SchoolLogo / SchoolBadge image component.
 * Single source of truth: /images/school-badge.jpeg
 * Place your school badge image at: frontend/public/images/school-badge.jpeg
 * Sizes: sm=40px, md=56px, lg=80px, xl=120px, hero=160px
 */
const sizes = {
  sm:   'w-10 h-10',
  md:   'w-14 h-14',
  lg:   'w-20 h-20',
  xl:   'w-28 h-28',
  hero: 'w-40 h-40',
};

const SchoolLogo = ({ size = 'sm', className = '' }) => (
  <img
    src="/images/school-badge.jpeg"
    alt="Raphael's Academy School Badge"
    className={`${sizes[size]} object-contain ${className}`}
    onError={(e) => { e.target.style.display = 'none'; }}
  />
);

/* LogoBadge — same image, used in Navbar */
export const LogoBadge = ({ size = 'sm', className = '' }) => (
  <img
    src="/images/school-badge.jpeg"
    alt="Raphael's Academy School Badge"
    className={`${sizes[size]} object-contain ${className}`}
    onError={(e) => { e.target.style.display = 'none'; }}
  />
);

export default SchoolLogo;
