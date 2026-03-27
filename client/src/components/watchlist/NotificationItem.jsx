import { Link } from 'react-router-dom';
import { formatScore } from '../../utils/formatters';

export default function NotificationItem({ notification, onMarkRead }) {
  const { _id, trialId, trialTitle, matchScore, message, read, createdAt } = notification;
  const dateStr = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : '';

  return (
    <div
      className={`p-3 rounded-lg border ${
        read ? 'bg-gray-50 border-gray-200' : 'bg-indigo-50/50 border-indigo-200'
      }`}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1 min-w-0">
          {trialId ? (
            <Link
              to={`/trial/${trialId}`}
              className="font-medium text-indigo-600 hover:underline block truncate"
            >
              {trialTitle || trialId}
            </Link>
          ) : (
            <span className="font-medium text-gray-800">{trialTitle || 'Trial'}</span>
          )}
          <p className="text-sm text-gray-600 mt-0.5">{message}</p>
          <p className="text-xs text-gray-500 mt-1">
            {formatScore(matchScore)} match · {dateStr}
          </p>
        </div>
        {!read && (
          <button
            type="button"
            onClick={() => onMarkRead?.(_id)}
            className="text-xs text-indigo-600 hover:underline shrink-0"
          >
            Mark read
          </button>
        )}
      </div>
    </div>
  );
}
