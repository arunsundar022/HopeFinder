import { formatScore } from '../../utils/formatters';

export default function ScoreBar({ score, label, className = '' }) {
  const pct = Math.round((score ?? 0) * 100);
  return (
    <div className={className}>
      {label && (
        <span className="text-xs text-gray-500 block mb-0.5">{label}</span>
      )}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-500 rounded-full transition-all"
          style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
        />
      </div>
      <span className="text-xs text-gray-600 mt-0.5">{formatScore(score)}</span>
    </div>
  );
}
