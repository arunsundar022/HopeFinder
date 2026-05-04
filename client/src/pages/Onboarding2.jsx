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
  input, button, textarea { font-family: 'DM Sans', sans-serif; }
`;

const STEPS = ["Personal details", "Diagnosis", "Priorities", "Review"];

const ORPHAS = [
  { code: "ORPHA:586",    name: "Cystic fibrosis",                      group: "Rare respiratory disease" },
  { code: "ORPHA:848",    name: "Prader-Willi syndrome",                 group: "Rare developmental defect" },
  { code: "ORPHA:93",     name: "Wilson disease",                        group: "Rare hepatic disease" },
  { code: "ORPHA:2570",   name: "Gaucher disease type 1",                group: "Rare inborn error of metabolism" },
  { code: "ORPHA:90",     name: "Phenylketonuria",                       group: "Rare inborn error of metabolism" },
  { code: "ORPHA:166",    name: "Duchenne muscular dystrophy",           group: "Rare neuromuscular disease" },
  { code: "ORPHA:774",    name: "Marfan syndrome",                       group: "Rare systemic connective tissue disease" },
  { code: "ORPHA:289",    name: "Huntington disease",                    group: "Rare neurological disease" },
  { code: "ORPHA:365",    name: "Pompe disease",                         group: "Rare inborn error of metabolism" },
  { code: "ORPHA:324",    name: "Fabry disease",                         group: "Rare inborn error of metabolism" },
  { code: "ORPHA:77292",  name: "Niemann-Pick disease",                  group: "Rare inborn error of metabolism" },
  { code: "ORPHA:70",     name: "Spinal muscular atrophy",               group: "Rare neuromuscular disease" },
  { code: "ORPHA:803",    name: "Amyotrophic lateral sclerosis",         group: "Rare neurological disease" },
  { code: "ORPHA:802",    name: "Multiple sclerosis",                    group: "Rare neurological disease" },
  { code: "ORPHA:805",    name: "Tuberous sclerosis",                    group: "Rare neurodevelopmental disease" },
  { code: "ORPHA:636",    name: "Neurofibromatosis type 1",              group: "Rare neurological disease" },
  { code: "ORPHA:778",    name: "Rett syndrome",                         group: "Rare neurodevelopmental disease" },
  { code: "ORPHA:908",    name: "Fragile X syndrome",                    group: "Rare neurodevelopmental disease" },
  { code: "ORPHA:232",    name: "Sickle cell disease",                   group: "Rare haematological disease" },
  { code: "ORPHA:848",    name: "Beta thalassemia",                      group: "Rare haematological disease" },
  { code: "ORPHA:287",    name: "Ehlers-Danlos syndrome",                group: "Rare systemic connective tissue disease" },
  { code: "ORPHA:536",    name: "Systemic lupus erythematosus",          group: "Rare immunological disease" },
  { code: "ORPHA:183681", name: "Primary immunodeficiency",              group: "Rare immunological disease" },
  { code: "ORPHA:79361",  name: "Epidermolysis bullosa",                 group: "Rare skin disease" },
  { code: "ORPHA:550",    name: "Myasthenia gravis",                     group: "Rare neuromuscular disease" },
  { code: "ORPHA:732",    name: "Pulmonary arterial hypertension",       group: "Rare respiratory disease" },
];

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

export default function Onboarding2() {
  const navigate = useNavigate();
  const stored = loadOnboarding();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(stored.diagnosis.condition);
  const [notes, setNotes] = useState(stored.diagnosis.notes);
  const [error, setError] = useState("");

  const results = ORPHAS.filter(
    (r) =>
      r.name.toLowerCase().includes(query.toLowerCase()) ||
      r.code.toLowerCase().includes(query.toLowerCase())
  );

  const showCustomOption = query.trim().length >= 3 && results.length === 0;
  const customEntry = { code: "", name: query.trim(), group: "Custom search" };

  const pick = (r) => {
    setSelected(r);
    setQuery("");
    setOpen(false);
    saveOnboarding({ diagnosis: { condition: r, notes } });
  };

  const handleBack = () => {
    navigate("/onboarding1");
  };

  const handleContinue = () => {
    if (!selected) {
      setError("Choose a diagnosis before continuing.");
      return;
    }
    setError("");
    saveOnboarding({ diagnosis: { condition: selected, notes } });
    navigate("/onboarding3");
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
        <span style={{ fontSize: 12, color: C.slate }}>Step 2 of 4</span>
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
          <Stepper current={1} />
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
            What is your diagnosis?
          </span>
          <p style={{ fontSize: 14, color: C.slate, lineHeight: 1.65 }}>
            Search by condition name or Orphanet code. Used only for trial
            matching.
          </p>
        </div>

        <div
          style={{
            background: C.white,
            border: `1px solid ${C.linen}`,
            borderRadius: 14,
            padding: "28px 30px",
            boxShadow: "0 1px 4px rgba(59,46,30,0.06)",
          }}
        >
          {/* Selected pill */}
          {selected && (
            <div
              style={{
                background: C.sageLight,
                border: `1px solid ${C.sageBorder}`,
                borderRadius: 10,
                padding: "12px 16px",
                marginBottom: 18,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <p style={{ fontSize: 14, fontWeight: 500, color: C.sage }}>
                  {selected.name}
                </p>
                <p
                  style={{
                    fontSize: 11,
                    color: C.sageMid,
                    marginTop: 2,
                  }}
                >
                  {selected.code} · {selected.group}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                style={{
                  fontSize: 18,
                  lineHeight: 1,
                  background: "none",
                  border: "none",
                  color: C.sageMid,
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>
          )}

          {error && (
            <div style={{ background: "#FDE8E6", border: "1px solid #F5C0B7", borderRadius: 8, padding: "10px 14px", marginBottom: 18 }}>
              <p style={{ fontSize: 13, color: C.terra }}>{error}</p>
            </div>
          )}

          {/* Search */}
          <label
            style={{
              display: "block",
              fontSize: 12,
              fontWeight: 500,
              color: C.bark,
              marginBottom: 5,
            }}
          >
            {selected ? "Add another condition" : "Search condition"}
          </label>
          <div style={{ position: "relative" }}>
            <input
              type="text"
              placeholder="e.g. Cystic fibrosis, Gaucher, ORPHA:586…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(e.target.value.length > 0);
              }}
              onFocus={() => query.length > 0 && setOpen(true)}
              style={{
                width: "100%",
                padding: "10px 40px 10px 13px",
                border: `1px solid ${open ? C.clay : C.linen}`,
                borderRadius: open ? "8px 8px 0 0" : 8,
                fontSize: 13,
                color: C.soil,
                background: C.white,
                outline: "none",
              }}
            />
            <span
              style={{
                position: "absolute",
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                fontSize: 14,
                color: C.slate,
                pointerEvents: "none",
              }}
            >
              🔍
            </span>

            {open && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: C.white,
                  border: `1px solid ${C.linen}`,
                  borderTop: "none",
                  borderRadius: "0 0 8px 8px",
                  zIndex: 20,
                  maxHeight: 240,
                  overflowY: "auto",
                }}
              >
                {results.length > 0 ? (
                  results.map((r, i) => (
                    <div
                      key={r.code}
                      onClick={() => pick(r)}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = C.cream)
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = C.white)
                      }
                      style={{
                        padding: "11px 14px",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderBottom:
                          i < results.length - 1
                            ? `0.5px solid ${C.linen}`
                            : "none",
                        background: C.white,
                      }}
                    >
                      <div>
                        <p
                          style={{
                            fontSize: 13,
                            fontWeight: 500,
                            color: C.soil,
                          }}
                        >
                          {r.name}
                        </p>
                        <p
                          style={{
                            fontSize: 11,
                            color: C.slate,
                            marginTop: 2,
                          }}
                        >
                          {r.group}
                        </p>
                      </div>
                      <span
                        style={{
                          fontSize: 11,
                          background: C.cream,
                          color: C.bark,
                          border: `0.5px solid ${C.linen}`,
                          borderRadius: 999,
                          padding: "2px 9px",
                          flexShrink: 0,
                        }}
                      >
                        {r.code}
                      </span>
                    </div>
                  ))
                ) : showCustomOption ? (
                  <div
                    onClick={() => pick(customEntry)}
                    onMouseEnter={(e) => (e.currentTarget.style.background = C.cream)}
                    onMouseLeave={(e) => (e.currentTarget.style.background = C.white)}
                    style={{ padding: "11px 14px", cursor: "pointer", background: C.white }}
                  >
                    <p style={{ fontSize: 13, fontWeight: 500, color: C.soil, marginBottom: 2 }}>
                      Search trials for: &ldquo;{query.trim()}&rdquo;
                    </p>
                    <p style={{ fontSize: 11, color: C.slate }}>
                      Not in our list — we&apos;ll search ClinicalTrials.gov directly for this condition.
                    </p>
                  </div>
                ) : (
                  <div style={{ padding: "14px 16px" }}>
                    <p style={{ fontSize: 13, color: C.slate }}>
                      No results found. Keep typing or use a different spelling.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div
            style={{ height: "0.5px", background: C.linen, margin: "22px 0" }}
          />

          {/* Notes */}
          <label
            style={{
              display: "block",
              fontSize: 12,
              fontWeight: 500,
              color: C.bark,
              marginBottom: 5,
            }}
          >
            Additional notes{" "}
            <span style={{ color: C.slate, fontWeight: 400 }}>
              (optional)
            </span>
          </label>
          <textarea
            rows={3}
            placeholder="e.g. confirmed by genetic testing, currently on treatment X…"
            value={notes}
            onChange={(e) => {
              const next = e.target.value;
              setNotes(next);
              saveOnboarding({ diagnosis: { condition: selected, notes: next } });
            }}
            style={{
              width: "100%",
              padding: "10px 13px",
              border: `1px solid ${C.linen}`,
              borderRadius: 8,
              fontSize: 13,
              color: C.soil,
              background: C.white,
              outline: "none",
              resize: "vertical",
              lineHeight: 1.65,
            }}
          />

          {/* Privacy note */}
          <div
            style={{
              background: C.cream,
              border: `0.5px solid ${C.linen}`,
              borderRadius: 8,
              padding: "11px 14px",
              margin: "18px 0 22px",
            }}
          >
            <p style={{ fontSize: 12, color: C.bark, lineHeight: 1.65 }}>
              ℹ️ Diagnosis data is used solely for trial matching. It is
              encrypted at rest and never shared with trial sponsors without
              your explicit consent.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Btn variant="ghost" size="sm" onClick={handleBack}>
              ← Personal details
            </Btn>
            <Btn
              variant="primary"
              disabled={!selected}
              onClick={handleContinue}
            >
              Continue →
            </Btn>
          </div>
        </div>
      </div>
    </>
  );
}
