import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loadOnboarding, clearOnboarding } from "../utils/onboardingStorage";
import { upsertProfile } from "../api/profileApi";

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
  terra: "#B5563A",
  terraLight: "#FAF0EC",
  terraBorder: "#E8C0B0",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, select, button, textarea { font-family: 'DM Sans', sans-serif; }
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

const ReviewRow = ({ label, value, onEdit }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "9px 0",
    }}
  >
    <span style={{ fontSize: 12, color: C.slate, flex: "0 0 130px" }}>
      {label}
    </span>
    <span
      style={{
        fontSize: 13,
        color: C.soil,
        fontWeight: 500,
        flex: 1,
      }}
    >
      {value}
    </span>
    <button
      onClick={onEdit}
      style={{
        fontSize: 11,
        color: C.clay,
        background: "none",
        border: "none",
        cursor: "pointer",
        textDecoration: "underline",
      }}
    >
      Edit
    </button>
  </div>
);

const Card = ({ children, style, pad = "22px 24px" }) => (
  <div
    style={{
      background: C.white,
      border: `1px solid ${C.linen}`,
      borderRadius: 12,
      padding: pad,
      boxShadow: "0 1px 3px rgba(59,46,30,0.06)",
      ...style,
    }}
  >
    {children}
  </div>
);

const Divider = ({ margin = "16px 0" }) => (
  <div style={{ height: "0.5px", background: C.linen, margin }} />
);

const SectionLabel = ({ children }) => (
  <p
    style={{
      fontSize: 10,
      fontWeight: 600,
      textTransform: "uppercase",
      letterSpacing: "0.09em",
      color: C.slate,
      marginBottom: 14,
    }}
  >
    {children}
  </p>
);

const Btn = ({
  variant = "primary",
  size,
  full,
  onClick,
  disabled,
  children,
  style,
}) => {
  const [hov, setHov] = useState(false);
  const map = {
    primary: { bg: C.soil, color: "#fff", border: C.soil },
    ghost: { bg: "transparent", color: C.bark, border: C.linen },
    sage: { bg: C.sage, color: "#fff", border: C.sage },
    danger: { bg: C.terra, color: "#fff", border: C.terra },
    outline: { bg: C.white, color: C.soil, border: C.linen },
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
        justifyContent: "center",
        gap: 6,
        width: full ? "100%" : undefined,
        padding:
          size === "sm"
            ? "6px 14px"
            : size === "lg"
            ? "13px 28px"
            : "10px 20px",
        fontSize: size === "sm" ? 12 : size === "lg" ? 15 : 13,
        fontWeight: 500,
        borderRadius: 8,
        background: v.bg,
        color: v.color,
        border: `1px solid ${v.border}`,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : hov ? 0.85 : 1,
        transition: "opacity 0.15s",
        ...style,
      }}
    >
      {children}
    </button>
  );
};

export default function Onboarding4() {
  const navigate = useNavigate();
  const stored = loadOnboarding();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const profile = stored.personal;
  const condition = stored.diagnosis.condition;
  const priorities = stored.priorities;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");

    try {
      await upsertProfile({
        personal: stored.personal,
        diagnosis: {
          ...stored.diagnosis.condition,
          notes: stored.diagnosis.notes,
        },
        preferences: {
          phase: stored.priorities.phase,
          distance: stored.priorities.distance,
        },
        weights: stored.priorities.weights,
      });

      clearOnboarding();
      setDone(true);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Unable to save your profile. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (step) => {
    const routes = {
      personal: "/onboarding1",
      diagnosis: "/onboarding2",
      priorities: "/onboarding3",
    };
    navigate(routes[step] || "/onboarding1");
  };

  const handleDashboard = () => {
    navigate("/dashboard");
  };

  if (done)
    return (
      <div
        style={{
          minHeight: "calc(100vh - 58px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: C.bg,
          padding: 24,
        }}
      >
        <div style={{ textAlign: "center", maxWidth: 420 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: C.sageLight,
              border: `2px solid ${C.sageBorder}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              margin: "0 auto 24px",
            }}
          >
            🎯
          </div>
          <span
            style={{
              fontFamily: "'Lora', serif",
              fontSize: 26,
              color: C.soil,
              display: "block",
              marginBottom: 10,
            }}
          >
            You're all set, Jane
          </span>
          <p
            style={{
              fontSize: 14,
              color: C.bark,
              lineHeight: 1.7,
              marginBottom: 28,
            }}
          >
            HopeFinder is now searching <strong>147 active trials</strong> matched
            to your profile. Your personalised dashboard is ready.
          </p>
          <div
            style={{
              background: C.sageLight,
              border: `1px solid ${C.sageBorder}`,
              borderRadius: 10,
              padding: "14px 18px",
              marginBottom: 24,
              textAlign: "left",
            }}
          >
            <p
              style={{
                fontSize: 13,
                color: C.sage,
                fontWeight: 500,
                marginBottom: 4,
              }}
            >
              ✨ Top match found
            </p>
            <p style={{ fontSize: 12, color: C.bark }}>
              NCT04821935 — 94% match · Phase III · Dublin
            </p>
          </div>
          <Btn variant="primary" size="lg" full onClick={handleDashboard}>
            Go to my dashboard →
          </Btn>
        </div>
      </div>
    );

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
        <span style={{ fontSize: 12, color: C.slate }}>Step 4 of 4</span>
      </header>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "44px 24px 80px" }}>
        <Card style={{ marginBottom: 30 }} pad="16px 22px">
          <Stepper current={3} />
        </Card>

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
            Review your profile
          </span>
          <p style={{ fontSize: 14, color: C.slate, lineHeight: 1.65 }}>
            Check everything looks right before we start your search.
          </p>
        </div>

        {/* Personal details */}
        <Card style={{ marginBottom: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <SectionLabel>Personal details</SectionLabel>
            <button
              style={{
                fontSize: 11,
                color: C.clay,
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
              }}
              onClick={() => handleEdit("personal")}
            >
              Edit section
            </button>
          </div>
          <ReviewRow
            label="Date of birth"
            value={profile.dob || "Not provided"}
            onEdit={() => handleEdit("personal")}
          />
          <Divider margin="0" />
          <ReviewRow
            label="Sex at birth"
            value={profile.sex || "Not provided"}
            onEdit={() => handleEdit("personal")}
          />
          <Divider margin="0" />
          <ReviewRow
            label="Location"
            value={`${profile.city || "Unknown"}, ${profile.country || "Unknown"}`}
            onEdit={() => handleEdit("personal")}
          />
          <Divider margin="0" />
          <ReviewRow
            label="Height / Weight"
            value={`${profile.height || "-"} ${profile.units === "imperial" ? "in" : "cm"} · ${profile.weight || "-"} ${profile.units === "imperial" ? "lb" : "kg"}`}
            onEdit={() => handleEdit("personal")}
          />
        </Card>

        {/* Diagnosis */}
        <Card style={{ marginBottom: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <SectionLabel>Diagnosis</SectionLabel>
            <button
              style={{
                fontSize: 11,
                color: C.clay,
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
              }}
              onClick={() => handleEdit("diagnosis")}
            >
              Edit section
            </button>
          </div>
          <div
            style={{
              background: C.sageLight,
              border: `1px solid ${C.sageBorder}`,
              borderRadius: 8,
              padding: "12px 14px",
              marginBottom: 10,
            }}
          >
            <p style={{ fontSize: 13, fontWeight: 500, color: C.sage }}>
              {condition?.name || "No diagnosis selected"}
            </p>
            <p style={{ fontSize: 11, color: C.sageMid, marginTop: 2 }}>
              {condition?.code || ""}{condition?.group ? ` · ${condition.group}` : ""}
            </p>
          </div>
          {stored.diagnosis.notes && (
            <p style={{ fontSize: 12, color: C.slate, fontStyle: "italic" }}>
              {stored.diagnosis.notes}
            </p>
          )}
        </Card>

        {/* Priorities */}
        <Card style={{ marginBottom: 14 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <SectionLabel>Matching priorities</SectionLabel>
            <button
              style={{
                fontSize: 11,
                color: C.clay,
                background: "none",
                border: "none",
                cursor: "pointer",
                textDecoration: "underline",
              }}
              onClick={() => handleEdit("priorities")}
            >
              Edit section
            </button>
          </div>
          {[
            { label: "Symptom alignment", val: priorities.weights.alignment, color: C.sage },
            { label: "Recruitment status", val: priorities.weights.status, color: C.sage },
            { label: "Distance to site", val: priorities.weights.distance, color: C.clay },
            { label: "Trial phase", val: priorities.weights.phase, color: C.clay },
          ].map((w, i, arr) => (
            <div key={w.label}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: C.bark }}>{w.label}</span>
                <span style={{ fontSize: 12, fontWeight: 600, color: w.color }}>
                  {w.val}
                </span>
              </div>
              <div
                style={{
                  height: 6,
                  background: C.linen,
                  borderRadius: 3,
                  marginBottom: i < arr.length - 1 ? 12 : 0,
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${w.val}%`,
                    background: w.color,
                    borderRadius: 3,
                  }}
                />
              </div>
            </div>
          ))}
          <Divider />
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: C.slate }}>Phase preference:</span>
            <span
              style={{
                display: "inline-block",
                padding: "2px 9px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 500,
                background: C.cream,
                color: C.bark,
                border: `0.5px solid ${C.linen}`,
              }}
            >
              {priorities.phase}
            </span>
            <span
              style={{ fontSize: 12, color: C.slate, marginLeft: 8 }}
            >
              Max distance:
            </span>
            <span
              style={{
                display: "inline-block",
                padding: "2px 9px",
                borderRadius: 999,
                fontSize: 11,
                fontWeight: 500,
                background: C.cream,
                color: C.bark,
                border: `0.5px solid ${C.linen}`,
              }}
            >
              {priorities.distance} km
            </span>
          </div>
        </Card>

        {/* Consent */}
        {error && (
          <div style={{ background: "#FDE8E6", border: "1px solid #F5C0B7", borderRadius: 8, padding: "10px 14px", marginBottom: 18 }}>
            <p style={{ fontSize: 13, color: C.terra }}>{error}</p>
          </div>
        )}
        <Card
          style={{
            marginBottom: 24,
            background: C.cream,
            border: `0.5px solid ${C.linen}`,
          }}
          pad="16px 18px"
        >
          <p style={{ fontSize: 12, color: C.bark, lineHeight: 1.7 }}>
            🔒 By submitting, you agree to our{" "}
            <span
              style={{
                color: C.clay,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Terms of Service
            </span>{" "}
            and{" "}
            <span
              style={{
                color: C.clay,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Privacy Policy
            </span>
            . Your diagnosis data is encrypted and never shared with trial
            sponsors without your explicit consent.
          </p>
        </Card>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Btn
            variant="ghost"
            size="sm"
            onClick={() => navigate("/onboarding3")}
          >
            ← Priorities
          </Btn>
          <Btn
            variant="primary"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Searching trials…" : "Find my trials →"}
          </Btn>
        </div>
      </div>
    </>
  );
}
