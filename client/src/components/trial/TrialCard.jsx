import { Link } from 'react-router-dom';
import MatchBadge from './MatchBadge';
import ScoreBar from './ScoreBar';

export default function TrialCard({ trial }) {
  const { nctId, title, phase, status, matchScore, scoreBreakdown } = trial;

  const statusColor = {
    RECRUITING: 'bg-green-50 text-green-700 border-green-200',
    ACTIVE_NOT_RECRUITING: 'bg-amber-50 text-amber-700 border-amber-200',
    COMPLETED: 'bg-slate-100 text-slate-500 border-slate-200',
    NOT_YET_RECRUITING: 'bg-blue-50 text-blue-700 border-blue-200',
  }[status] || 'bg-slate-100 text-slate-500 border-slate-200';

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group">
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1 min-w-0">
          <Link
            to={`/trial/${nctId}`}
            className="font-semibold text-brand-800 hover:text-brand-600 leading-snug line-clamp-2 block group-hover:underline"
          >
            {title || nctId}
          </Link>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            {phase && (
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-medium">{phase}</span>
            )}
            {status && (
              <span className={`text-xs px-2 py-0.5 rounded-md font-medium border ${statusColor}`}>
                {status.replace(/_/g, ' ')}
              </span>
            )}
            <span className="text-xs text-slate-400 font-mono">{nctId}</span>
          </div>
        </div>
        <div className="flex-shrink-0">
          <MatchBadge matchScore={matchScore} size="sm" />
        </div>
      </div>

      {scoreBreakdown && (
        <div className="mt-4 pt-4 border-t border-slate-50 grid grid-cols-2 gap-2">
          <ScoreBar score={scoreBreakdown.distance} label="Distance" />
          <ScoreBar score={scoreBreakdown.phase} label="Phase" />
          <ScoreBar score={scoreBreakdown.symptomMatch} label="Symptom" />
          <ScoreBar score={scoreBreakdown.status} label="Status" />
        </div>
      )}
    </div>
  );
}

