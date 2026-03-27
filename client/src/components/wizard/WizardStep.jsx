export default function WizardStep({ title, children, step, currentStep }) {
  const active = step === currentStep;
  if (!active) return null;
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
      {children}
    </div>
  );
}
