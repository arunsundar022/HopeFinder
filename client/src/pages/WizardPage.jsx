import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import PageWrapper from '../components/layout/PageWrapper';
import WizardStep from '../components/wizard/WizardStep';
import DiagnosisStep from '../components/wizard/DiagnosisStep';
import BiometricsStep from '../components/wizard/BiometricsStep';
import WeightsStep from '../components/wizard/WeightsStep';
import { useProfile } from '../hooks/useProfile';
import { WIZARD_STEPS } from '../utils/constants';

const STEP_META = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    label: 'Diagnosis',
    desc: 'Your rare disease',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    label: 'Biometrics',
    desc: 'Age, location & more',
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    ),
    label: 'Priorities',
    desc: 'TOPSIS weights',
  },
];

export default function WizardPage() {
  const { profile, updateProfile, updateWeights } = useProfile();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [diagnosis, setDiagnosis] = useState(profile?.diagnosis ?? {});
  const [biometrics, setBiometrics] = useState(profile?.biometrics ?? {});
  const [weights, setWeights] = useState(
    profile?.weights ?? { distance: 0.35, phase: 0.3, symptomMatch: 0.25, status: 0.1 }
  );

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const weightsValid = Math.abs(totalWeight - 1) < 0.01;

  const handleNext = useCallback(async () => {
    if (currentStep === 0) {
      await updateProfile({ diagnosis });
    } else if (currentStep === 1) {
      await updateProfile({ biometrics });
    } else if (currentStep === 2) {
      if (!weightsValid) return;
      await updateWeights(weights);
      await updateProfile({ wizardComplete: true });
      navigate('/dashboard');
      return;
    }
    setCurrentStep((s) => Math.min(s + 1, WIZARD_STEPS.length - 1));
  }, [currentStep, diagnosis, biometrics, weights, weightsValid, updateProfile, updateWeights, navigate]);

  const handleBack = () => setCurrentStep((s) => Math.max(0, s - 1));

  return (
    <PageWrapper>
      <div className="max-w-2xl mx-auto">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-brand-900 mb-1">Profile wizard</h1>
          <p className="text-slate-500 text-sm">Tell us about yourself so we can rank trials specifically for you.</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {STEP_META.map((step, i) => (
            <div key={i} className="flex items-center gap-2 flex-1">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                i < currentStep
                  ? 'bg-brand-700 text-white'
                  : i === currentStep
                  ? 'bg-brand-100 text-brand-700 ring-2 ring-brand-400 ring-offset-1'
                  : 'bg-slate-100 text-slate-400'
              }`}>
                {i < currentStep ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step.icon
                )}
              </div>
              <div className="hidden sm:block">
                <div className={`text-xs font-bold leading-none ${i === currentStep ? 'text-brand-800' : 'text-slate-400'}`}>
                  {step.label}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">{step.desc}</div>
              </div>
              {i < STEP_META.length - 1 && (
                <div className={`flex-1 h-0.5 rounded-full ml-2 ${i < currentStep ? 'bg-brand-400' : 'bg-slate-200'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
          <WizardStep title="Diagnosis" step={0} currentStep={currentStep}>
            <DiagnosisStep value={diagnosis} onChange={setDiagnosis} />
          </WizardStep>
          <WizardStep title="Biometrics" step={1} currentStep={currentStep}>
            <BiometricsStep value={biometrics} onChange={setBiometrics} />
          </WizardStep>
          <WizardStep title="Priorities (TOPSIS weights)" step={2} currentStep={currentStep}>
            <WeightsStep value={weights} onChange={setWeights} />
          </WizardStep>

          <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
            <Button variant="secondary" onClick={handleBack} disabled={currentStep === 0}>
              ← Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={currentStep === 2 && !weightsValid}
            >
              {currentStep === 2 ? 'Finish & see matches →' : 'Continue →'}
            </Button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

