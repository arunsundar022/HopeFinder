import Input from '../common/Input';

function formatDateForInput(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toISOString().slice(0, 10);
}

export default function BiometricsStep({ value, onChange }) {
  const biometrics = value || {};
  const update = (key, val) => {
    const next = { ...biometrics, [key]: val };
    if (key === 'dateOfBirth' && val) next.dateOfBirth = new Date(val).toISOString();
    onChange?.(next);
  };

  return (
    <div className="space-y-4 max-w-md">
      <Input
        label="Date of birth"
        type="date"
        value={formatDateForInput(biometrics.dateOfBirth)}
        onChange={(e) => update('dateOfBirth', e.target.value)}
      />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Biological sex</label>
        <select
          className="w-full border border-gray-300 rounded-lg px-3 py-2"
          value={biometrics.biologicalSex ?? ''}
          onChange={(e) => update('biologicalSex', e.target.value || undefined)}
        >
          <option value="">—</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
          <option value="not_specified">Not specified</option>
        </select>
      </div>
      <Input
        label="Weight (kg)"
        type="number"
        min="0"
        step="0.1"
        value={biometrics.weightKg ?? ''}
        onChange={(e) => update('weightKg', e.target.value ? Number(e.target.value) : undefined)}
      />
      <Input
        label="Height (cm)"
        type="number"
        min="0"
        value={biometrics.heightCm ?? ''}
        onChange={(e) => update('heightCm', e.target.value ? Number(e.target.value) : undefined)}
      />
    </div>
  );
}
