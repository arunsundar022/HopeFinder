import Card from '../common/Card';

const LABELS = {
  distance: 'Distance',
  phase: 'Phase',
  symptomMatch: 'Symptom match',
  status: 'Status',
};

const COLORS = ['bg-brand-500', 'bg-teal-500', 'bg-amber-400', 'bg-purple-400'];

export default function WeightDisplay({ weights }) {
  if (!weights) return null;
  const entries = Object.entries(weights);
  return (
    <Card>
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
          </svg>
        </div>
        <h3 className="font-display font-bold text-brand-900">Your priorities</h3>
      </div>
      <ul className="space-y-3">
        {entries.map(([k, v], i) => (
          <li key={k}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-semibold text-slate-600">{LABELS[k] ?? k}</span>
              <span className="text-xs font-bold text-brand-700">{(Number(v) * 100).toFixed(0)}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${COLORS[i % COLORS.length]} transition-all`}
                style={{ width: `${Number(v) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

