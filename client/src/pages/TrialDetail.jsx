import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTrial } from "../api/trialApi";
import { addToWatchlist } from "../api/watchlistApi";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";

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
  amberLight: "#FFFBEB",
  amberBorder: "#FCD34D",
  amber: "#92400E",
  terra: "#991B1B",
  terraLight: "#FEF2F2",
  terraBorder: "#FECACA",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:ital,wght@0,500;1,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; }
  body { font-family: 'Inter', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, button { font-family: inherit; }
`;

const ELIGIBILITY_INC = [
  "Confirmed diagnosis of Gaucher disease type 1 (enzymatic or genetic)",
  "Age 12–60 years at time of enrolment",
  "Stable on current ERT for ≥ 6 months (if applicable)",
  "ECOG performance status 0–2",
  "Willing and able to provide informed consent",
];
const ELIGIBILITY_EXC = [
  "Gaucher type 2 or type 3 diagnosis",
  "Active malignancy within the past 2 years",
  "Pregnancy or breastfeeding",
  "Severe hepatic impairment (Child-Pugh C)",
];

const SITES = [
  { name: "Mater Misericordiae University Hospital", city: "Dublin, IE", dist: 8, contact: "trials@mater.ie" },
  { name: "Great Ormond Street Hospital", city: "London, UK", dist: 464, contact: "gaucher@gosh.nhs.uk" },
  { name: "Hôpital Necker-Enfants Malades", city: "Paris, FR", dist: 781, contact: "necker.trials@aphp.fr" },
];

const MatchRing = ({ val }) => {
  const color = val >= 80 ? C.sage : val >= 60 ? C.clay : C.slate;
  return (
    <div
      style={{
        width: 52,
        height: 52,
        borderRadius: "50%",
        background: val >= 80 ? C.sageLight : val >= 60 ? C.amberLight : "#F1F5F9",
        border: `1.5px solid ${val >= 80 ? C.sageBorder : val >= 60 ? C.amberBorder : "#D8D8D8"}`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <span style={{ fontSize: 16, fontWeight: 600, color, lineHeight: 1 }}>{val}</span>
      <span style={{ fontSize: 8, color, opacity: 0.7, marginTop: 1 }}>match</span>
    </div>
  );
};

const Badge = ({ variant, children }) => {
  const map = {
    phase: { bg: C.cream, color: C.bark, border: C.linen },
    recruiting: { bg: C.amberLight, color: C.amber, border: C.amberBorder },
    active: { bg: C.sageLight, color: C.sage, border: C.sageBorder },
    match: { bg: C.sageLight, color: C.sage, border: C.sageBorder },
  };
  const v = map[variant] || map.phase;
  return (
    <span style={{ display: "inline-block", padding: "2px 9px", borderRadius: 999, fontSize: 11, fontWeight: 500, background: v.bg, color: v.color, border: `0.5px solid ${v.border}` }}>
      {children}
    </span>
  );
};

const Card = ({ children, style, pad = "22px 24px" }) => (
  <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 12, padding: pad, boxShadow: "0 1px 3px rgba(59,46,30,0.06)", ...style }}>
    {children}
  </div>
);

const Divider = ({ margin = "16px 0" }) => <div style={{ height: "0.5px", background: C.linen, margin }} />;

const SectionLabel = ({ children }) => (
  <p style={{ fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.09em", color: C.slate, marginBottom: 14 }}>
    {children}
  </p>
);

const Btn = ({ variant = "primary", size, onClick, children, style, full }) => {
  const [hov, setHov] = useState(false);
  const map = {
    primary: { bg: C.soil, color: "#fff", border: C.soil },
    ghost: { bg: "transparent", color: C.clay, border: C.linen },
    sage: { bg: C.sage, color: "#fff", border: C.sage },
    outline: { bg: C.white, color: C.soil, border: C.linen },
  };
  const v = map[variant];
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        width: full ? "100%" : undefined,
        padding: size === "sm" ? "6px 14px" : "10px 20px",
        fontSize: size === "sm" ? 12 : 13,
        fontWeight: 500,
        borderRadius: 8,
        background: v.bg,
        color: v.color,
        border: `1px solid ${v.border}`,
        cursor: "pointer",
        opacity: hov ? 0.85 : 1,
        transition: "opacity 0.15s",
        ...style,
      }}
    >
      {children}
    </button>
  );
};

const trialData = {
  id: "NCT04821935",
  name: "Randomised Study of Compound X in Rare Metabolic Disorders",
  sponsor: "BioNova Therapeutics",
  match: 94,
  phase: "Phase III",
  status: "Recruiting",
  loc: "Dublin, IE",
  dist: 8,
};

export default function TrialDetail() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { id } = useParams();
  const [watchlisted, setWatchlisted] = useState(false);
  const [trial, setTrial] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const parseEligibility = (criteria) => {
    if (!criteria) return { inc: [], exc: [] };
    const parts = criteria.split(/Exclusion Criteria:/i);
    const incPart = parts[0].replace(/Inclusion Criteria:/i, "").trim();
    const excPart = parts[1] ? parts[1].trim() : "";

    const splitDots = (txt) =>
      txt
        .split("\n")
        .map((line) => line.replace(/^[\s\-\*•]+/, "").trim())
        .filter((line) => line.length > 5);

    return {
      inc: splitDots(incPart),
      exc: splitDots(excPart),
    };
  };

  const t = trial ? {
    nctId: trial.protocolSection?.identificationModule?.nctId || trial.id,
    title: trial.protocolSection?.identificationModule?.officialTitle || trial.name,
    sponsor: trial.protocolSection?.sponsorCollaboratorsModule?.leadSponsor?.name || trial.sponsor,
    phase: trial.protocolSection?.designModule?.phases?.[0] || trial.phase,
    status: trial.protocolSection?.statusModule?.overallStatus || trial.status,
    description: trial.protocolSection?.descriptionModule?.briefSummary || trial.description,
    eligibility: parseEligibility(trial.protocolSection?.eligibilityModule?.eligibilityCriteria),
    sites: (trial.protocolSection?.contactsLocationsModule?.locations || []).map(l => ({
      name: l.facility,
      city: `${l.city}, ${l.country}`,
      contact: l.contacts?.[0]?.email || null
    })),
    enrollment: trial.protocolSection?.statusModule?.enrollmentInfo?.count,
    completionDate: trial.protocolSection?.statusModule?.completionDateStruct?.date,
    intervention: trial.protocolSection?.armsInterventionsModule?.interventions?.[0]?.name,
    matchScore: trial.matchScore
  } : trialData;


  const matchValue = t.matchScore != null ? Math.round(t.matchScore * 100) : (t.match ?? 0);


  const handleBack = () => {
    navigate("/trials");
  };

  useEffect(() => {
    const loadTrial = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getTrial(id);
        setTrial(data);
      } catch (err) {
        setError(err?.response?.data?.error || err?.message || "Failed to load trial details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadTrial();
    }
  }, [id]);

  return (
    <>
      <style>{FONTS}</style>
      <div style={{ width: "100%", minHeight: "100vh", background: C.bg, overflowX: "hidden" }}>
      <Navbar active="Trials" />
      {loading ? (
        <div style={{ width: "100%", padding: "36px 48px 72px", color: C.slate, fontSize: 14 }}>
          Loading trial details…
        </div>
      ) : error ? (
        <div style={{ width: "100%", padding: "36px 48px 72px" }}>
          <button onClick={handleBack} style={{ fontSize: 13, color: C.clay, background: "none", border: "none", cursor: "pointer", marginBottom: 20 }}>
            ← Back to results
          </button>
          <div style={{ background: "#FDF2F2", border: "1px solid #F8D7DA", borderRadius: 10, padding: "20px 24px", color: "#9B1C1C", fontSize: 14 }}>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>Trial not found</p>
            <p style={{ fontSize: 13 }}>{error}</p>
          </div>
        </div>
      ) : (
        <div style={{ width: "100%", padding: "36px 48px 72px" }}>
        {/* Back + watchlist */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <button
            onClick={handleBack}
            style={{
              fontSize: 13,
              color: C.clay,
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            ← Back to results
          </button>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn
              variant={watchlisted ? "sage" : "outline"}
              size="sm"
              onClick={async () => {
                if (!watchlisted) {
                  try {
                    const trialData = {
                      id: t.nctId,
                      name: t.title,
                      phase: t.phase,
                      status: t.status,
                      match: matchValue,
                      loc: t.sites?.[0]?.city || "N/A",
                    };
                    await addToWatchlist(t.nctId, trialData);
                    setWatchlisted(true);
                    addToast("Trial added to watchlist", "success");
                  } catch {
                    addToast("Failed to add to watchlist", "error");
                  }
                }
              }}
            >
              {watchlisted ? "⭐ Watchlisted" : "⭐ Add to watchlist"}
            </Btn>
            <Btn
              variant="ghost"
              size="sm"
              onClick={async () => {
                try {
                  const res = await fetch("http://localhost/api/export/trials", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${localStorage.getItem("hopefinder_token")}`,
                    },
                    body: JSON.stringify({
                      trials: [{
                        title: t.title,
                        nctId: t.nctId,
                        matchScore: matchValue / 100,
                      }],
                    }),
                  });
                  if (!res.ok) throw new Error("Export failed");
                  const blob = await res.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${t.nctId || "trial"}-hopefinder.pdf`;
                  a.click();
                  URL.revokeObjectURL(url);
                  addToast("PDF exported successfully", "success");
                } catch {
                  addToast("Export failed. Please try again.", "error");
                }
              }}
            >
              📄 Export PDF
            </Btn>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, minWidth: 0 }}>
          {/* Main */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Title card */}
            <Card>
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <MatchRing val={matchValue} />
                <div style={{ flex: 1 }}>
                  <span
                    style={{
                      fontFamily: "'Lora', serif",
                      fontSize: 20,
                      color: C.soil,
                      lineHeight: 1.3,
                      display: "block",
                      marginBottom: 6,
                    }}
                  >
                    {t.title || t.name}
                  </span>
                  <p style={{ fontSize: 12, color: C.slate, marginBottom: 10 }}>
                    {t.nctId || t.id} · {t.sponsor}
                  </p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <Badge variant="phase">{t.phase}</Badge>
                    <Badge variant={t.status === "Recruiting" ? "recruiting" : "active"}>{t.status}</Badge>
                    <Badge variant="match">{matchValue}% match</Badge>
                  </div>
                </div>
              </div>
            </Card>

            {/* Description */}
            <Card>
              <SectionLabel>Study overview</SectionLabel>
              <p style={{ fontSize: 13, color: C.bark, lineHeight: 1.75 }}>
                {t.description || "No description available for this trial."}
              </p>
            </Card>

            {/* Eligibility */}
            <Card>
              <SectionLabel>Eligibility criteria</SectionLabel>
              <p style={{ fontSize: 12, fontWeight: 600, color: C.sage, marginBottom: 8 }}>Inclusion</p>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6, marginBottom: 18 }}>
                {(t.eligibility?.inc || ELIGIBILITY_INC).map((e, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, fontSize: 13, color: C.bark, lineHeight: 1.55 }}>
                    <span style={{ color: C.sage, flexShrink: 0, marginTop: 1 }}>✓</span>
                    {e}
                  </li>
                ))}
              </ul>
              <p style={{ fontSize: 12, fontWeight: 600, color: C.clay, marginBottom: 8 }}>Exclusion</p>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                {(t.eligibility?.exc || ELIGIBILITY_EXC).map((e, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, fontSize: 13, color: C.bark, lineHeight: 1.55 }}>
                    <span style={{ color: C.clay, flexShrink: 0, marginTop: 1 }}>✕</span>
                    {e}
                  </li>
                ))}
              </ul>
            </Card>

            {/* Trial sites */}
            <Card>
              <SectionLabel>Trial sites</SectionLabel>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {(t.sites || SITES).slice(0, 5).map((s, i, arr) => (
                  <div key={s.name + i}>
                    <div style={{ padding: "10px 0" }}>
                      <p style={{ fontSize: 13, fontWeight: 500, color: C.soil, marginBottom: 3 }}>
                        {s.name}
                      </p>
                      <p style={{ fontSize: 11, color: C.slate }}>
                        📍 {s.city}
                      </p>
                    </div>
                    {i < arr.length - 1 && <Divider margin="0" />}
                  </div>
                ))}
                {(!t.sites || t.sites.length === 0) && (
                  <p style={{ fontSize: 13, color: C.slate, textAlign: "center", padding: "20px 0" }}>
                    No trial sites information available.
                  </p>
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Key facts */}
            <Card>
              <SectionLabel>Key facts</SectionLabel>
              {[
                { label: "NCT ID", val: t.nctId || t.id },
                { label: "Sponsor", val: t.sponsor || "BioNova Therapeutics" },
                { label: "Phase", val: t.phase },
                { label: "Status", val: t.status },
                { label: "Enrollment", val: t.enrollment || "N/A" },
                { label: "Closing date", val: t.completionDate || "N/A" },
                { label: "Intervention", val: t.intervention || "N/A" },
              ].map((r, i, arr) => (
                <div key={r.label}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "7px 0",
                      alignItems: "flex-start",
                    }}
                  >
                    <span style={{ fontSize: 11, color: C.slate, flex: "0 0 90px" }}>
                      {r.label}
                    </span>
                    <span style={{ fontSize: 12, color: C.soil, fontWeight: 500, textAlign: "right" }}>
                      {r.val}
                    </span>
                  </div>
                  {i < arr.length - 1 && <Divider margin="0" />}
                </div>
              ))}
            </Card>

            {/* Hope Score breakdown */}
            <Card>
              <SectionLabel>Hope Score breakdown</SectionLabel>
              {[
                { label: "Symptom alignment", score: 96, weight: 90 },
                { label: "Recruitment status", score: 90, weight: 80 },
                { label: "Distance", score: 95, weight: 70 },
                { label: "Trial phase", score: 88, weight: 60 },
              ].map((s, i, arr) => (
                <div key={s.label} style={{ marginBottom: i < arr.length - 1 ? 10 : 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: C.bark }}>{s.label}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.sage }}>{s.score}</span>
                  </div>
                  <div style={{ height: 5, background: C.linen, borderRadius: 3 }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${s.score}%`,
                        background: C.sageMid,
                        borderRadius: 3,
                      }}
                    />
                  </div>
                </div>
              ))}
              <Divider />
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: C.bark, fontWeight: 500 }}>
                  Composite score
                </span>
                <span style={{ fontFamily: "'Lora', serif", fontSize: 20, color: C.sage }}>
                  {matchValue > 0 ? `${matchValue}%` : "N/A"}
                </span>
              </div>
            </Card>

            {/* Actions */}
            <Card>
              <Btn
                variant={watchlisted ? "sage" : "primary"}
                full
                onClick={async () => {
                  if (!watchlisted) {
                    try {
                      const trialData = {
                        id: t.nctId,
                        name: t.title,
                        phase: t.phase,
                        status: t.status,
                        match: matchValue,
                        loc: t.sites?.[0]?.city || "N/A",
                      };
                      await addToWatchlist(t.nctId, trialData);
                      setWatchlisted(true);
                      addToast("Trial added to watchlist", "success");
                    } catch {
                      addToast("Failed to add to watchlist", "error");
                    }
                  }
                }}
              >
                {watchlisted ? "⭐ Watchlisted" : "⭐ Add to watchlist"}
              </Btn>
            </Card>
          </div>
        </div>
      </div>
    )}
      </div>
    </>
  );
}
