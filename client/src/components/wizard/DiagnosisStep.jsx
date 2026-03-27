import { useState, useEffect } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import { getSynonyms } from '../../services/integrateApi';

export default function DiagnosisStep({ value, onChange }) {
  const [conditionName, setConditionName] = useState(value?.conditionName ?? '');
  const [orphacode, setOrphacode] = useState(value?.orphacode ?? '');
  const [synonyms, setSynonyms] = useState(value?.synonyms ?? []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    onChange?.({ conditionName, orphacode, synonyms });
  }, [conditionName, orphacode, synonyms]);

  const fetchSynonyms = async () => {
    if (!orphacode.trim()) {
      setError('Enter an Orphanet code (e.g. 588');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await getSynonyms(orphacode.trim());
      setSynonyms(data.synonyms || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load synonyms');
      setSynonyms([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Input
        label="Condition name"
        value={conditionName}
        onChange={(e) => setConditionName(e.target.value)}
        placeholder="e.g. Batten disease"
      />
      <div className="flex gap-2 items-end">
        <Input
          label="Orphanet code (optional — for synonyms)"
          value={orphacode}
          onChange={(e) => setOrphacode(e.target.value)}
          placeholder="e.g. 588"
        />
        <Button type="button" onClick={fetchSynonyms} disabled={loading}>
          {loading ? 'Loading…' : 'Load synonyms'}
        </Button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {synonyms.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Synonyms (from Orphanet)</p>
          <div className="flex flex-wrap gap-2">
            {synonyms.map((s, i) => (
              <span key={i} className="px-2 py-1 bg-indigo-100 text-indigo-800 rounded text-sm">
                {typeof s === 'string' ? s : s?.label ?? s}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
