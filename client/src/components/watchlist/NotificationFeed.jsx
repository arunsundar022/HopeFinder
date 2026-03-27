import NotificationItem from './NotificationItem';
import Button from '../common/Button';
import LoadingSpinner from '../common/LoadingSpinner';

export default function NotificationFeed({
  notifications,
  loading,
  onMarkRead,
  onMarkAllRead,
}) {
  if (loading) return <LoadingSpinner />;
  if (!notifications?.length) {
    return (
      <p className="text-gray-500 text-center py-6">No notifications yet.</p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Button variant="secondary" className="text-sm py-1 px-2" onClick={onMarkAllRead}>
          Mark all read
        </Button>
      </div>
      <ul className="space-y-2">
        {notifications.map((n) => (
          <li key={n._id}>
            <NotificationItem notification={n} onMarkRead={onMarkRead} />
          </li>
        ))}
      </ul>
    </div>
  );
}
