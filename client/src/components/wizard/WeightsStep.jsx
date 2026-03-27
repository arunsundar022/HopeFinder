import { useMemo } from 'react';
import { DEFAULT_WEIGHTS } from '../../utils/constants';

const KEYS = ['distance', 'phase', 'symptomMatch', 'status'];
const LABELS = { distance: 'Distance', phase: 'Trial phase', symptomMatch: 'Symptom match', status: 'Status' };

export default function WeightsStep({ value, onChange }) {
  const weights = useMemo(() => ({ ...DEFAULT_WEIGHTS, ...value }), [value]);
  const total = useMemo(() => KEYS.reduce((s, k) => s + (weights[k] || 0), 0), [weights]);
  const isValid = Math.abs(total - 1) < 0.01;

  const update = (key, v) => {
    const next = { ...weights, [key]: Math.max(0, Math.min(1, Number(v))) };
    onChange?.(next);
  };

  return (
    <div className="space-y-6 max-w-lg">
      <p className="text-gray-600 text-sm">Adjust importance (0–1). Total must equal 1.0.</p>
      {KEYS.map((key) => (
        <div key={key}>
          <div className="flex justify-between text-sm mb-1">
            <label className="font-medium text-gray-700">{LABELS[key]}</label>
            <span className="text-gray-500">{(weights[key] ?? 0).toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={weights[key] ?? 0}
            onChange={(e) => update(key, e.target.value)}
            className="w-full h-2 rounded-lg appearance-none bg-gray-200 accent-indigo-600"
          />
        </div>
      ))}
      <div className={`font-medium ${isValid ? 'text-green-600' : 'text-amber-600'}`}>
        Total: {(total).toFixed(2)} {isValid ? '✓' : '— must be 1.00'}
      </div>
    </div>
  );
}
