import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadOnboarding, saveOnboarding } from "../utils/onboardingStorage";

const C = {
  soil: "#3B2E1E",
  bark: "#6B5240",
  clay: "#A07855",
  linen: "#EDE5D8",
  cream: "#F5F0E8",
  bg: "#FAFAF8",
  white: "#FFFFFF",
  sage: "#4A7C59",
  sageMid: "#6FA882",
  sageLight: "#E8F2EC",
  sageBorder: "#B5D8C2",
  slate: "#7A8A96",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, button { font-family: 'DM Sans', sans-serif; }
`;

const STEPS = ["Personal details", "Diagnosis", "Priorities", "Review"];

const WEIGHTS = [
  {
    key: "distance",
    label: "Distance to site",
    desc: "Favour trials closer to your location.",
    icon: "📍",
  },
  {
    key: "phase",
    label: "Trial phase",
    desc: "Prefer later-phase trials with more safety data.",
    icon: "🔬",
  },
  {
    key: "status",
    label: "Recruitment status",
    desc: "Prioritise trials actively recruiting.",
    icon: "✅",
  },
  {
    key: "alignment",
    label: "Symptom alignment",
    desc: "How closely the trial targets your diagnosis.",
    icon: "🎯",
  },
];

const PHASES = ["No preference", "Phase I", "Phase II", "Phase III / IV"];
const DISTANCES = [25, 50, 100, 200, 500];

const Stepper = ({ current }) => (
  <div style={{ display: "flex", alignItems: "center" }}>
    {STEPS.map((s, i) => {
      const done = i < current,
        active = i === current;
      return (
        <div
          key={s}
          style={{
            display: "flex",
            alignItems: "center",
            flex: i < STEPS.length - 1 ? 1 : "none",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 500,
                background: done ? C.sage : active ? C.soil : C.white,
                border: `1px solid ${
                  done ? C.sage : active ? C.soil : C.linen
                }`,
                color: done || active ? "#fff" : C.slate,
              }}
            >
              {done ? "✓" : i + 1}
            </div>
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                whiteSpace: "nowrap",
                color: done ? C.sage : active ? C.soil : C.slate,
              }}
            >
              {s}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              style={{
                flex: 1,
                height: "0.5px",
                background: done ? C.sage : C.linen,
                margin: "0 12px",
              }}
            />
          )}
        </div>
      );
    })}
  </div>
);

const Btn = ({
  variant = "primary",
  size,
  onClick,
  disabled,
  children,
}) => {
  const [hov, setHov] = useState(false);
  const map = {
    primary: { bg: C.soil, color: "#fff", border: C.soil },
    ghost: { bg: "transparent", color: C.bark, border: C.linen },
  };
  const v = map[variant];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding:
          size === "sm"
            ? "8px 16px"
            : size === "lg"
            ? "13px 28px"
            : "11px 22px",
        fontSize: 13,
        fontWeight: 500,
        borderRadius: 8,
        background: v.bg,
        color: v.color,
        border: `1px solid ${v.border}`,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : hov ? 0.85 : 1,
        transition: "opacity 0.15s",
      }}
    >
      {children}
    </button>
  );
};

const SectionLabel = ({ children }) => (
  <p
    style={{
      fontSize: 10,
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.09em",
      color: C.slate,
      marginBottom: 16,
    }}
  >
    {children}
  </p>
);

const scoreColor = (v) => (v >= 70 ? C.sage : v >= 40 ? C.clay : C.slate);

export default function Onboarding3() {
  const navigate = useNavigate();
  const stored = loadOnboarding();
  const [weights, setWeights] = useState(stored.priorities.weights);
  const [phase, setPhase] = useState(stored.priorities.phase);
  const [dist, setDist] = useState(stored.priorities.distance);

  const setW = (k, v) => {
    const next = { ...weights, [k]: v };
    setWeights(next);
    saveOnboarding({ priorities: { weights: next, phase, distance: dist } });
  };

  const handleBack = () => {
    navigate("/onboarding2");
  };

  const handleContinue = () => {
    saveOnboarding({ priorities: { weights, phase, distance: dist } });
    navigate("/onboarding4");
  };

  return (
    <>
      <style>{FONTS}</style>

      <header
        style={{
          background: C.white,
          borderBottom: `1px solid ${C.linen}`,
          padding: "0 48px",
          height: 58,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span style={{ fontFamily: "'Lora', serif", fontSize: 19, color: C.soil }}>
          Hope<span style={{ color: C.sage }}>Finder</span>
        </span>
        <span style={{ fontSize: 12, color: C.slate }}>Step 3 of 4</span>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "44px 24px 80px" }}>
        {/* Stepper */}
        <div
          style={{
            background: C.white,
            border: `1px solid ${C.linen}`,
            borderRadius: 12,
            padding: "16px 22px",
            marginBottom: 30,
          }}
        >
          <Stepper current={2} />
        </div>

        {/* Heading */}
        <div style={{ marginBottom: 26 }}>
          <span
            style={{
              fontFamily: "'Lora', serif",
              fontSize: 24,
              color: C.soil,
              display: "block",
              marginBottom: 6,
            }}
          >
            Set your priorities
          </span>
          <p style={{ fontSize: 14, color: C.slate, lineHeight: 1.65 }}>
            Adjust these sliders to tell the TOPSIS algorithm what matters most
            to you.
          </p>
        </div>

        {/* Weights card */}
        <div
          style={{
            background: C.white,
            border: `1px solid ${C.linen}`,
            borderRadius: 14,
            padding: "28px 30px",
            boxShadow: "0 1px 4px rgba(59,46,30,0.06)",
            marginBottom: 14,
          }}
        >
          <SectionLabel>Matching weights</SectionLabel>
          {WEIGHTS.map((w, i) => (
            <div key={w.key}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 7,
                }}
              >
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500, color: C.soil }}>
                    {w.icon} {w.label}
                  </p>
                  <p style={{ fontSize: 11, color: C.slate, marginTop: 2 }}>
                    {w.desc}
                  </p>
                </div>
                <span
                  style={{
                    fontSize: 15,
                    fontWeight: 600,
                    color: scoreColor(weights[w.key]),
                    minWidth: 30,
                    textAlign: "right",
                  }}
                >
                  {weights[w.key]}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={weights[w.key]}
                onChange={(e) => setW(w.key, +e.target.value)}
                style={{
                  width: "100%",
                  accentColor: scoreColor(weights[w.key]),
                }}
              />
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: i < WEIGHTS.length - 1 ? 18 : 0,
                  marginTop: 2,
                }}
              >
                <span style={{ fontSize: 10, color: C.slate }}>Low</span>
                <span style={{ fontSize: 10, color: C.slate }}>High</span>
              </div>
              {i < WEIGHTS.length - 1 && (
                <div
                  style={{
                    height: "0.5px",
                    background: C.linen,
                    margin: "14px 0",
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Phase preference */}
        <div
          style={{
            background: C.white,
            border: `1px solid ${C.linen}`,
            borderRadius: 14,
            padding: "24px 30px",
            boxShadow: "0 1px 4px rgba(59,46,30,0.06)",
            marginBottom: 14,
          }}
        >
          <SectionLabel>Phase preference</SectionLabel>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {PHASES.map((p) => (
              <button
                key={p}
                onClick={() => {
                  setPhase(p);
                  saveOnboarding({ priorities: { weights, phase: p, distance: dist } });
                }}
                style={{
                  padding: "10px 12px",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 500,
                  textAlign: "left",
                  cursor: "pointer",
                  background: phase === p ? C.soil : C.white,
                  color: phase === p ? "#fff" : C.bark,
                  border: `1px solid ${phase === p ? C.soil : C.linen}`,
                }}
              >
                {phase === p && <span style={{ marginRight: 6 }}>✓</span>}
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Max distance */}
        <div
          style={{
            background: C.white,
            border: `1px solid ${C.linen}`,
            borderRadius: 14,
            padding: "24px 30px",
            boxShadow: "0 1px 4px rgba(59,46,30,0.06)",
            marginBottom: 24,
          }}
        >
          <SectionLabel>Maximum travel distance</SectionLabel>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {DISTANCES.map((d) => (
              <button
                key={d}
                onClick={() => {
                  setDist(d);
                  saveOnboarding({ priorities: { weights, phase, distance: d } });
                }}
                style={{
                  padding: "8px 18px",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer",
                  background: dist === d ? C.soil : C.white,
                  color: dist === d ? "#fff" : C.bark,
                  border: `1px solid ${dist === d ? C.soil : C.linen}`,
                }}
              >
                {d} km
              </button>
            ))}
            <button
              onClick={() => {
                setDist(9999);
                saveOnboarding({ priorities: { weights, phase, distance: 9999 } });
              }}
              style={{
                padding: "8px 18px",
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
                background: dist === 9999 ? C.soil : C.white,
                color: dist === 9999 ? "#fff" : C.bark,
                border: `1px solid ${dist === 9999 ? C.soil : C.linen}`,
              }}
            >
              No limit
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Btn variant="ghost" size="sm" onClick={handleBack}>
            ← Diagnosis
          </Btn>
          <Btn variant="primary" onClick={handleContinue}>
            Review & finish →
          </Btn>
        </div>
      </div>
    </>
  );
}
