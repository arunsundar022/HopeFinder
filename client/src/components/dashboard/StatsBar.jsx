export default function StatsBar({ total, page, limit }) {
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);
  return (
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
      <p className="text-sm text-slate-500">
        Showing <span className="font-semibold text-brand-800">{start}–{end}</span> of{' '}
        <span className="font-semibold text-brand-800">{total.toLocaleString()}</span> matched trials
      </p>
    </div>
  );
}

