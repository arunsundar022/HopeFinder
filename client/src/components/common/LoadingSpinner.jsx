export default function LoadingSpinner({ size = 'md', fullPage = false }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-9 w-9', lg: 'h-14 w-14' };
  const spinner = (
    <div className={`animate-spin rounded-full border-b-2 border-brand-600 ${sizes[size]}`} />
  );
  if (fullPage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        {spinner}
        <p className="text-sm text-slate-400 font-medium animate-pulse">Loading…</p>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center min-h-[120px]">{spinner}</div>
  );
}

