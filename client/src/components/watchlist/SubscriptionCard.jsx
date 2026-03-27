import Button from '../common/Button';
import { formatScore } from '../../utils/formatters';

export default function SubscriptionCard({
  subscription,
  onUnsubscribe,
  loading,
}) {
  const { _id, conditionCode, conditionName, alertThreshold, active } =
    subscription;

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white flex justify-between items-center gap-4">
      <div>
        <h3 className="font-medium text-gray-900">
          {conditionName || conditionCode}
        </h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Alert when match ≥ {formatScore(alertThreshold)}
        </p>
        {!active && (
          <span className="text-xs text-amber-600 mt-1 inline-block">
            Inactive
          </span>
        )}
      </div>
      <Button
        variant="danger"
        disabled={loading}
        onClick={() => onUnsubscribe?.(_id)}
      >
        Unsubscribe
      </Button>
    </div>
  );
}
