import { useState } from 'react';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { useWatchlist } from '../hooks/useWatchlist';
import { useNotifications } from '../hooks/useNotifications';
import SubscriptionCard from '../components/watchlist/SubscriptionCard';
import NotificationFeed from '../components/watchlist/NotificationFeed';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function WatchlistPage() {
  const { subscriptions, loading: watchlistLoading, addSubscription, removeSubscription } = useWatchlist();
  const { notifications, loading: notifLoading, markRead, markAllRead } = useNotifications();

  const [conditionCode, setConditionCode] = useState('');
  const [conditionName, setConditionName] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(0.75);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubscribe = async (e) => {
    e.preventDefault();
    const code = conditionCode.trim();
    if (!code) return;
    setSubmitting(true);
    setFormError('');
    try {
      await addSubscription({
        conditionCode: code,
        conditionName: conditionName.trim() || code,
        alertThreshold: Number(alertThreshold) || 0.75,
      });
      setConditionCode('');
      setConditionName('');
    } catch (err) {
      setFormError('Failed to add subscription. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageWrapper>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-brand-900 mb-1">Watchlist</h1>
        <p className="text-slate-500 text-sm">Subscribe to conditions and get alerted when matching trials open.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column */}
        <div className="space-y-5">
          {/* Add subscription */}
          <Card>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h2 className="font-display font-bold text-brand-900 text-lg">Add subscription</h2>
            </div>
            <form onSubmit={handleSubscribe} className="space-y-4">
              <Input
                label="Condition code or name"
                value={conditionCode}
                onChange={(e) => setConditionCode(e.target.value)}
                placeholder="e.g. batten disease or ORPHA:123"
                required
              />
              <Input
                label="Display name (optional)"
                value={conditionName}
                onChange={(e) => setConditionName(e.target.value)}
                placeholder="e.g. Batten Disease"
              />
              <div>
                <label className="block text-sm font-semibold text-slate-600 mb-1.5">
                  Alert when match score ≥
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={alertThreshold}
                    onChange={(e) => setAlertThreshold(e.target.value)}
                    className="flex-1 accent-brand-600"
                  />
                  <span className="text-sm font-bold text-brand-700 w-10 text-right">
                    {Math.round(alertThreshold * 100)}%
                  </span>
                </div>
              </div>
              {formError && <p className="text-xs text-red-500 font-medium">{formError}</p>}
              <Button type="submit" disabled={submitting} className="w-full">
                {submitting ? 'Adding…' : 'Subscribe to condition'}
              </Button>
            </form>
          </Card>

          {/* Subscriptions list */}
          <Card>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h2 className="font-display font-bold text-brand-900 text-lg">
                Your subscriptions
                {subscriptions?.length > 0 && (
                  <span className="ml-2 text-xs bg-brand-100 text-brand-700 font-bold px-2 py-0.5 rounded-full">{subscriptions.length}</span>
                )}
              </h2>
            </div>
            {watchlistLoading ? (
              <LoadingSpinner />
            ) : !subscriptions?.length ? (
              <div className="text-center py-8">
                <p className="text-slate-400 text-sm">No subscriptions yet.</p>
                <p className="text-slate-400 text-xs mt-1">Add a condition above to get started.</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {subscriptions.map((sub) => (
                  <li key={sub._id}>
                    <SubscriptionCard subscription={sub} onUnsubscribe={removeSubscription} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        {/* Right column — Notifications */}
        <Card>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="font-display font-bold text-brand-900 text-lg">Notifications</h2>
            </div>
            {notifications?.some((n) => !n.read) && (
              <button onClick={markAllRead} className="text-xs text-brand-600 hover:underline font-semibold">
                Mark all read
              </button>
            )}
          </div>
          <NotificationFeed
            notifications={notifications}
            loading={notifLoading}
            onMarkRead={markRead}
            onMarkAllRead={markAllRead}
          />
        </Card>
      </div>
    </PageWrapper>
  );
}

