export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-semibold text-slate-600 mb-1.5">
          {label}
        </label>
      )}
      <input
        className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm bg-white text-slate-800 placeholder-slate-400
          focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400
          transition-all duration-150 font-body"
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}

