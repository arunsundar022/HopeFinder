export default function Button({ children, variant = 'primary', type = 'button', disabled, className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 font-body';

  const variants = {
    primary:   'bg-brand-700 text-white hover:bg-brand-800 active:scale-[0.98] shadow-sm hover:shadow-md focus:ring-brand-500',
    secondary: 'bg-white text-brand-700 border border-brand-200 hover:bg-brand-50 hover:border-brand-300 focus:ring-brand-400',
    danger:    'bg-red-600 text-white hover:bg-red-700 focus:ring-red-400 shadow-sm',
    ghost:     'text-brand-700 hover:bg-brand-50 focus:ring-brand-400',
    amber:     'bg-amber-500 text-white hover:bg-amber-600 shadow-sm hover:shadow-md focus:ring-amber-400',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] ?? variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

