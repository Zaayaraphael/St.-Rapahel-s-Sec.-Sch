const SchoolBadge = ({ className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-12 h-12 sm:w-16 sm:h-16',
    md: 'w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24',
    lg: 'w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32'
  };

  return (
    <div className={`flex-shrink-0 ${className}`}>
      <img
        src="/school-badge.png"
        alt="St. Patrick's Secondary School Badge"
        className={`${sizeClasses[size]} object-contain`}
        onError={(e) => {
          // Fallback to a placeholder if image doesn't load
          e.target.style.display = 'none';
        }}
      />
    </div>
  );
};

export default SchoolBadge;
