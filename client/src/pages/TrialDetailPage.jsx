import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import PageWrapper from '../components/layout/PageWrapper';
import TrialDetail from '../components/trial/TrialDetail';
import LoadingSpinner from '../components/common/LoadingSpinner';
import * as trialApi from '../services/trialApi';

export default function TrialDetailPage() {
  const { nctId } = useParams();
  const [trial, setTrial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!nctId) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    trialApi.getTrial(nctId)
      .then(setTrial)
      .catch((err) => setError(err.response?.data?.error || err.message))
      .finally(() => setLoading(false));
  }, [nctId]);

  return (
    <PageWrapper>
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-800 font-semibold mb-6 group"
      >
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back to dashboard
      </Link>

      {loading ? (
        <LoadingSpinner fullPage />
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6 text-sm flex items-start gap-3">
          <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="font-semibold mb-0.5">Could not load trial</p>
            <p>{error}</p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 md:p-8">
          <TrialDetail trial={trial} loading={false} error={null} />
        </div>
      )}
    </PageWrapper>
  );
}

