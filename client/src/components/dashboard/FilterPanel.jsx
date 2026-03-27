import { useState } from 'react';
import Card from '../common/Card';

export default function FilterPanel({ onFilterChange, initialCondition = '' }) {
  const [condition, setCondition] = useState(initialCondition);

  const handleApply = () => {
    onFilterChange?.({ condition: condition.trim() || undefined });
  };

  return (
    <Card className="sticky top-20">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 13.414V19a1 1 0 01-.553.894l-4 2A1 1 0 017 21v-7.586L3.293 6.707A1 1 0 013 6V4z" />
          </svg>
        </div>
        <h3 className="font-display font-bold text-brand-900">Filters</h3>
      </div>
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
            Condition override
          </label>
          <input
            type="text"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleApply()}
            placeholder="e.g. batten disease"
            className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-brand-400 transition-all"
          />
        </div>
        <button
          type="button"
          onClick={handleApply}
          className="w-full py-2.5 rounded-xl bg-brand-700 text-white text-sm font-semibold hover:bg-brand-800 active:scale-[0.98] transition-all"
        >
          Apply filters
        </button>
      </div>
    </Card>
  );
}

