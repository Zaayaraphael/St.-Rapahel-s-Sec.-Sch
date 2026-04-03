const LoadingSpinner = ({ size = 'md', message = 'Loading...', color = 'blue' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4'
  };

  const colorClasses = {
    blue: 'border-blue-600 border-t-transparent',
    white: 'border-white border-t-transparent',
    gray: 'border-gray-600 border-t-transparent'
  };

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div
        className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full animate-spin`}
      />
      {message && (
        <p className="mt-3 text-gray-600 text-sm sm:text-base">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
