
function Label({ htmlFor, children, className = "" }) {
  return (
    <label
      htmlFor={htmlFor}
      className={`mb-2 block text-sm font-semibold text-slate-700 ${className}`}
    >
      {children}
    </label>
  );
}

export default Label;
