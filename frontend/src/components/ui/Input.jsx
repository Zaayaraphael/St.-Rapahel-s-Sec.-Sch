const Input = ({ className = '', error, ...props }) => (
  <input
    className={`flex h-11 w-full rounded-lg border px-4 py-2.5 text-sm bg-white
      placeholder:text-gray-400 text-gray-900
      focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 focus:border-blue-500
      disabled:cursor-not-allowed disabled:opacity-50
      transition-colors duration-150
      ${error ? 'border-red-400 focus:ring-red-400' : 'border-gray-300 hover:border-gray-400'}
      ${className}`}
    {...props}
  />
);

export default Input;
