import TrialCard from '../trial/TrialCard';
import LoadingSpinner from '../common/LoadingSpinner';

export default function MatchList({ trials, loading, error }) {
  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">
        {error}
      </div>
    );
  }
  if (!trials?.length) {
    return (
      <div className="text-gray-500 text-center py-8">
        No trials found. Try completing your profile or changing filters.
      </div>
    );
  }

  return (
    <ul className="space-y-4">
      {trials.map((trial) => (
        <li key={trial.nctId}>
          <TrialCard trial={trial} />
        </li>
      ))}
    </ul>
  );
}
