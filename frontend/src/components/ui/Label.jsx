/**
 * Shadcn-style Label component
 */
const Label = ({ className = '', required, children, ...props }) => {
  return (
    <label
      className={`text-sm font-medium leading-none text-gray-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
      {...props}
    >
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
};

export default Label;
