import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadOnboarding, saveOnboarding } from "../utils/onboardingStorage";

const C = {
  soil: "#0F172A",
  bark: "#334155",
  clay: "#0369A1",
  linen: "#E2E8F0",
  cream: "#EFF6FF",
  bg: "#F8FAFC",
  white: "#FFFFFF",
  sage: "#065F46",
  sageMid: "#10B981",
  sageLight: "#ECFDF5",
  sageBorder: "#A7F3D0",
  slate: "#64748B",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, select, button { font-family: 'DM Sans', sans-serif; }
`;

const STEPS = ["Personal details", "Diagnosis", "Priorities", "Review"];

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

const Field = ({ label, type = "text", placeholder, value, onChange, col }) => (
  <div style={{ marginBottom: 16, gridColumn: col }}>
    <label
      style={{
        display: "block",
        fontSize: 12,
        fontWeight: 500,
        color: C.bark,
        marginBottom: 5,
      }}
    >
      {label}
    </label>
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      style={{
        width: "100%",
        padding: "10px 13px",
        border: `1px solid ${C.linen}`,
        borderRadius: 8,
        fontSize: 13,
        color: C.soil,
        background: C.white,
        outline: "none",
      }}
    />
  </div>
);

const Select = ({ label, options, value, onChange, col }) => (
  <div style={{ marginBottom: 16, gridColumn: col }}>
    <label
      style={{
        display: "block",
        fontSize: 12,
        fontWeight: 500,
        color: C.bark,
        marginBottom: 5,
      }}
    >
      {label}
    </label>
    <select
      value={value}
      onChange={onChange}
      style={{
        width: "100%",
        padding: "10px 13px",
        border: `1px solid ${C.linen}`,
        borderRadius: 8,
        fontSize: 13,
        color: C.soil,
        background: C.white,
        outline: "none",
      }}
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  </div>
);

const Btn = ({
  variant = "primary",
  size,
  onClick,
  disabled,
  children,
  full,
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
        width: full ? "100%" : undefined,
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

const SectionTitle = ({ children }) => (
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

export default function Onboarding1() {
  const navigate = useNavigate();
  const stored = loadOnboarding();
  const [form, setForm] = useState(stored.personal);
  const [error, setError] = useState("");

  const set = (k, v) => {
    const next = { ...form, [k]: v };
    setForm(next);
    saveOnboarding({ personal: next });
  };

  const handleContinue = () => {
    if (!form.dob || form.sex === "Select…" || !form.city) {
      setError("Please complete your personal details before continuing.");
      return;
    }
    setError("");
    navigate("/onboarding2");
  };

  const handleBack = () => {
    navigate("/");
  };

  return (
    <>
      <style>{FONTS}</style>

      {/* Header */}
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
        <span style={{ fontSize: 12, color: C.slate }}>Step 1 of 4</span>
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
          <Stepper current={0} />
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
            Tell us about yourself
          </span>
          <p style={{ fontSize: 14, color: C.slate, lineHeight: 1.65 }}>
            This helps us filter trials to ones you are eligible for. Stored
            securely, never shared.
          </p>
        </div>

        {/* Form card */}
        <div
          style={{
            background: C.white,
            border: `1px solid ${C.linen}`,
            borderRadius: 14,
            padding: "28px 30px",
            boxShadow: "0 1px 4px rgba(59,46,30,0.06)",
          }}
        >
          {/* Basic info */}
          <SectionTitle>Basic information</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
            <Field
              label="Date of birth"
              type="date"
              value={form.dob}
              onChange={(e) => set("dob", e.target.value)}
            />
            <Select
              label="Sex at birth"
              options={[
                "Select…",
                "Male",
                "Female",
                "Intersex",
                "Prefer not to say",
              ]}
              value={form.sex}
              onChange={(e) => set("sex", e.target.value)}
            />
          </div>

          <div
            style={{
              height: "0.5px",
              background: C.linen,
              margin: "8px 0 22px",
            }}
          />

          {/* Location */}
          <SectionTitle>Location</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
            <Field
              label="City / Town"
              placeholder="e.g. Dublin"
              value={form.city}
              onChange={(e) => set("city", e.target.value)}
            />
            <Select
              label="Country"
              options={[
                "Ireland",
                "United Kingdom",
                "France",
                "Germany",
                "Spain",
                "Italy",
                "Other",
              ]}
              value={form.country}
              onChange={(e) => set("country", e.target.value)}
            />
          </div>

          <div
            style={{
              height: "0.5px",
              background: C.linen,
              margin: "8px 0 22px",
            }}
          />

          {/* Biometrics */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <SectionTitle>
              Biometrics{" "}
              <span
                style={{
                  color: C.slate,
                  fontWeight: 400,
                  textTransform: "none",
                  letterSpacing: 0,
                  fontSize: 11,
                }}
              >
                (optional)
              </span>
            </SectionTitle>
            <div style={{ display: "flex", gap: 4, marginTop: -16 }}>
              {["metric", "imperial"].map((u) => (
                <button
                  key={u}
                  onClick={() => set("units", u)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 500,
                    cursor: "pointer",
                    background: form.units === u ? C.soil : C.white,
                    color: form.units === u ? "#fff" : C.slate,
                    border: `1px solid ${
                      form.units === u ? C.soil : C.linen
                    }`,
                  }}
                >
                  {u === "metric" ? "kg / cm" : "lb / in"}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
            <Field
              label={`Height (${
                form.units === "metric" ? "cm" : "in"
              })`}
              type="number"
              placeholder={form.units === "metric" ? "e.g. 168" : "e.g. 66"}
              value={form.height}
              onChange={(e) => set("height", e.target.value)}
            />
            <Field
              label={`Weight (${
                form.units === "metric" ? "kg" : "lb"
              })`}
              type="number"
              placeholder={form.units === "metric" ? "e.g. 65" : "e.g. 143"}
              value={form.weight}
              onChange={(e) => set("weight", e.target.value)}
            />
          </div>

          <div
            style={{
              height: "0.5px",
              background: C.linen,
              margin: "8px 0 22px",
            }}
          />

          {/* Actions */}
          {error && (
            <div style={{ background: "#FDE8E6", border: "1px solid #F5C0B7", borderRadius: 8, padding: "10px 14px", marginBottom: 16 }}>
              <p style={{ fontSize: 13, color: C.terra }}>{error}</p>
            </div>
          )}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Btn variant="ghost" size="sm" onClick={handleBack}>
              ← Back
            </Btn>
            <Btn variant="primary" onClick={handleContinue}>
              Continue →
            </Btn>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: C.slate, marginTop: 18 }}>
          🔒 Your data is encrypted and never sold to third parties.
        </p>
      </div>
    </>
  );
}
