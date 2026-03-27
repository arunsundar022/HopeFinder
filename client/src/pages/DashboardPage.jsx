import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { useAuth } from '../hooks/useAuth';
import { useProfile } from '../hooks/useProfile';
import { useTrials } from '../hooks/useTrials';
import LoadingSpinner from '../components/common/LoadingSpinner';
import MatchList from '../components/dashboard/MatchList';
import FilterPanel from '../components/dashboard/FilterPanel';
import WeightDisplay from '../components/dashboard/WeightDisplay';
import StatsBar from '../components/dashboard/StatsBar';
import { exportTrialsPdf } from '../services/exportApi';

export default function DashboardPage() {
  const { user } = useAuth();
  const { profile, loading: profileLoading } = useProfile();
  const [filters, setFilters] = useState({ page: 1, limit: 20 });
  const { trials, total, loading: trialsLoading, error } = useTrials(filters);
  const [exporting, setExporting] = useState(false);

  if (profileLoading) return <PageWrapper><LoadingSpinner fullPage /></PageWrapper>;

  const needsWizard = !profile?.wizardComplete;

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await exportTrialsPdf({ trials, profile, user: user ? { email: user.email } : {} });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hopefinder-trial-summary.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-900">
            {user?.name ? `${user.name.split(' ')[0]}'s Dashboard` : 'Dashboard'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">Your personalised clinical trial matches</p>
        </div>
        {!needsWizard && (
          <div className="flex items-center gap-3">
            <Link to="/wizard">
              <Button variant="secondary" className="text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit profile
              </Button>
            </Link>
            <Button
              variant="primary"
              className="text-sm"
              onClick={handleExport}
              disabled={exporting || trialsLoading || !trials?.length}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              {exporting ? 'Exporting…' : 'Export PDF'}
            </Button>
          </div>
        )}
      </div>

      {needsWizard ? (
        <div className="flex items-center justify-center min-h-[50vh]">
          <Card className="max-w-md w-full text-center py-12 px-8">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto mb-5">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h2 className="font-display text-2xl font-bold text-brand-900 mb-2">Set up your profile</h2>
            <p className="text-slate-500 text-sm mb-7 leading-relaxed">
              Complete the 3-step wizard to tell us about your diagnosis and priorities. We'll rank every relevant trial against your profile.
            </p>
            <Link to="/wizard">
              <Button className="w-full py-3">Start profile wizard →</Button>
            </Link>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main content */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <StatsBar total={total} page={filters.page} limit={filters.limit} />
            </div>
            <MatchList trials={trials} loading={trialsLoading} error={error} />
            {/* Pagination */}
            {total > filters.limit && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button
                  variant="secondary"
                  className="text-sm"
                  disabled={filters.page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}
                >
                  ← Previous
                </Button>
                <span className="text-sm text-slate-500">Page {filters.page}</span>
                <Button
                  variant="secondary"
                  className="text-sm"
                  disabled={filters.page * filters.limit >= total}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                >
                  Next →
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <FilterPanel
              initialCondition={profile?.diagnosis?.conditionName || profile?.diagnosis?.orphacode || ''}
              onFilterChange={(next) => setFilters((f) => ({ ...f, ...next, page: 1 }))}
            />
            <WeightDisplay weights={profile?.weights} />
          </aside>
        </div>
      )}
    </PageWrapper>
  );
}

