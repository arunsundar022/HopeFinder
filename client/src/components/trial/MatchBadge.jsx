import { formatScore } from '../../utils/formatters';

export default function MatchBadge({ matchScore, size = 'md' }) {
  const score = matchScore ?? 0;
  const pct = Math.round(score * 100);
  const variant =
    pct >= 80 ? 'bg-green-100 text-green-800' : pct >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-800';
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center rounded font-medium ${variant} ${sizeClass}`}
    >
      {formatScore(score)} match
    </span>
  );
}
