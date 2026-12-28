
function Card({ children, title, className = "" }) {
  return (
    <div
      className={`rounded-xl bg-white p-6 shadow-md ${className}`}
    >
      {title && (
        <h2 className="mb-5 text-xl font-bold text-slate-800">
          {title}
        </h2>
      )}

      {children}
    </div>
  );
}

export default Card;
