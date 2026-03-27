import { formatScore } from '../../utils/formatters';
import MatchBadge from './MatchBadge';
import ScoreBar from './ScoreBar';
import Card from '../common/Card';

export default function TrialDetail({ trial, loading, error }) {
  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/2" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">
        {error}
      </div>
    );
  }
  if (!trial) return null;

  const {
    nctId,
    title,
    phase,
    status,
    matchScore,
    scoreBreakdown,
    conditions = [],
    eligibility = {},
    locations = [],
  } = trial;

  const criteria = eligibility?.sex || eligibility?.minimumAge != null || eligibility?.maximumAge != null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">{title || nctId}</h1>
        <p className="text-gray-500 mt-1">NCT ID: {nctId}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <MatchBadge matchScore={matchScore} />
          <span className="text-sm text-gray-500">{phase}</span>
          <span className="text-sm text-gray-500">{status}</span>
        </div>
      </div>

      {scoreBreakdown && (
        <Card>
          <h2 className="font-semibold text-gray-800 mb-3">Score breakdown</h2>
          <div className="grid grid-cols-2 gap-4">
            <ScoreBar score={scoreBreakdown.distance} label="Distance" />
            <ScoreBar score={scoreBreakdown.phase} label="Phase" />
            <ScoreBar score={scoreBreakdown.symptomMatch} label="Symptom match" />
            <ScoreBar score={scoreBreakdown.status} label="Status" />
          </div>
        </Card>
      )}

      {conditions.length > 0 && (
        <Card>
          <h2 className="font-semibold text-gray-800 mb-2">Conditions</h2>
          <ul className="list-disc list-inside text-gray-600">
            {conditions.map((c, i) => (
              <li key={i}>{typeof c === 'string' ? c : c.name || c}</li>
            ))}
          </ul>
        </Card>
      )}

      {criteria && (
        <Card>
          <h2 className="font-semibold text-gray-800 mb-2">Eligibility</h2>
          <ul className="text-sm text-gray-600 space-y-1">
            {eligibility.sex && <li>Sex: {eligibility.sex}</li>}
            {eligibility.minimumAge != null && <li>Minimum age: {eligibility.minimumAge}</li>}
            {eligibility.maximumAge != null && <li>Maximum age: {eligibility.maximumAge}</li>}
            {eligibility.healthyVolunteers != null && (
              <li>Healthy volunteers: {eligibility.healthyVolunteers ? 'Yes' : 'No'}</li>
            )}
          </ul>
        </Card>
      )}

      {locations.length > 0 && (
        <Card>
          <h2 className="font-semibold text-gray-800 mb-2">Locations</h2>
          <ul className="text-sm text-gray-600 space-y-1">
            {locations.slice(0, 10).map((loc, i) => (
              <li key={i}>
                {loc.facility?.name || loc.city || 'Unknown'}{' '}
                {loc.city && loc.country && `— ${loc.city}, ${loc.country}`}
              </li>
            ))}
            {locations.length > 10 && <li className="text-gray-500">+{locations.length - 10} more</li>}
          </ul>
        </Card>
      )}
    </div>
  );
}
