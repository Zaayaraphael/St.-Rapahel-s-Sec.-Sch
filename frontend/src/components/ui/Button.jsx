const variants = {
  default: 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm',
  destructive: 'bg-red-600 text-white hover:bg-red-700 shadow-sm',
  outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400',
  secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
  ghost: 'text-gray-700 hover:bg-gray-100',
  success: 'bg-green-600 text-white hover:bg-green-700 shadow-sm',
};

const sizes = {
  sm: 'h-9 px-4 text-sm rounded-lg',
  md: 'h-11 px-5 text-sm rounded-lg',
  lg: 'h-12 px-8 py-3 text-base rounded-lg min-w-[170px] max-w-[220px] w-auto shadow-md hover:shadow-lg',
  icon: 'h-10 w-10 rounded-lg',
};

const Button = ({ variant = 'default', size = 'md', className = '', disabled, children, ...props }) => (
  <button
    className={`inline-flex items-center justify-center gap-2 font-semibold
      transition-all duration-150
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2
      disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed
      ${variants[variant] || variants.default}
      ${sizes[size] || sizes.md}
      ${className}`}
    disabled={disabled}
    {...props}
  >
    {children}
  </button>
);

export default Button;
