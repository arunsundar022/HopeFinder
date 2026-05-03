import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getTrial } from "../api/trialApi";
import { addToWatchlist, getWatchlist, removeWatchlistTrial } from "../api/watchlistApi";
import { useToast } from "../components/Toast";
import jsPDF from 'jspdf';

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
  amberLight: "#FDF3E3",
  amberBorder: "#EDCF98",
  amber: "#C47D2B",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, button { font-family: 'DM Sans', sans-serif; }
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

const MatchRing = ({ val }) => {
  const color = val >= 80 ? C.sage : val >= 60 ? C.clay : C.slate;
  return (
    <div
      style={{
        width: 52,
        height: 52,
        borderRadius: "50%",
        background: val >= 80 ? C.sageLight : val >= 60 ? "#FDF3E3" : "#F4F4F4",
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
    enrollment: trial.protocolSection?.statusModule?.enrollmentInfo?.count,
    completionDate: trial.protocolSection?.statusModule?.completionDateStruct?.date,
    intervention: trial.protocolSection?.armsInterventionsModule?.interventions?.[0]?.name,
    matchScore: trial.matchScore
  } : trialData;


  const matchValue = t.matchScore != null ? Math.round(t.matchScore * 100) : (t.match ?? 0);


  const handleBack = () => {
    navigate("/trials");
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text(t.title || "Trial Details", 20, 30);
    
    // Basic info
    doc.setFontSize(12);
    let y = 50;
    doc.text(`NCT ID: ${t.nctId}`, 20, y);
    y += 10;
    doc.text(`Sponsor: ${t.sponsor}`, 20, y);
    y += 10;
    doc.text(`Phase: ${t.phase}`, 20, y);
    y += 10;
    doc.text(`Status: ${t.status}`, 20, y);
    y += 10;
    doc.text(`Match Score: ${matchValue}%`, 20, y);
    y += 20;
    
    // Description
    doc.setFontSize(14);
    doc.text("Description:", 20, y);
    y += 10;
    doc.setFontSize(10);
    const description = t.description || "No description available";
    const splitDescription = doc.splitTextToSize(description, 170);
    doc.text(splitDescription, 20, y);
    y += splitDescription.length * 5 + 10;
    
    // Eligibility
    if (y > 250) {
      doc.addPage();
      y = 30;
    }
    doc.setFontSize(14);
    doc.text("Eligibility Criteria:", 20, y);
    y += 10;
    
    doc.setFontSize(12);
    doc.text("Inclusion:", 20, y);
    y += 8;
    doc.setFontSize(10);
    (t.eligibility?.inc || []).slice(0, 5).forEach(criterion => {
      if (y > 270) {
        doc.addPage();
        y = 30;
      }
      doc.text(`• ${criterion}`, 25, y);
      y += 6;
    });
    
    y += 10;
    doc.setFontSize(12);
    doc.text("Exclusion:", 20, y);
    y += 8;
    doc.setFontSize(10);
    (t.eligibility?.exc || []).slice(0, 5).forEach(criterion => {
      if (y > 270) {
        doc.addPage();
        y = 30;
      }
      doc.text(`• ${criterion}`, 25, y);
      y += 6;
    });
    
    // Save the PDF
    doc.save(`${t.nctId || 'trial'}-details.pdf`);
  };

  useEffect(() => {
    const loadTrial = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getTrial(id);
        setTrial(data);

        // Check if trial is already in watchlist
        try {
          const watchlist = await getWatchlist();
          const isWatchlisted = Array.isArray(watchlist) && watchlist.some(item => item.trialId === id);
          setWatchlisted(isWatchlisted);
        } catch (watchlistErr) {
          // If watchlist fetch fails, assume not watchlisted
          console.error("Watchlist fetch error:", watchlistErr);
          setWatchlisted(false);
        }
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
      {loading ? (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 24px 72px", color: C.slate, fontSize: 14 }}>
          Loading trial details…
        </div>
      ) : error ? (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 24px 72px", background: C.terraLight, border: `1px solid ${C.terraBorder}`, borderRadius: 10, color: C.terra, fontSize: 14 }}>
          {error}
        </div>
      ) : (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 24px 72px" }}>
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
                    await addToWatchlist(id, t.title || "Unknown Trial", matchValue / 100);
                    setWatchlisted(true);
                    addToast("Trial added to watchlist", "success");
                  } catch (err) {
                    const errorMsg = err?.response?.data?.error || err?.message || "Failed to add to watchlist. Please try again.";
                    console.error("Add to watchlist error:", err);
                    setError(errorMsg);
                    addToast(errorMsg, "error");
                  }
                }
              }}
            >
              {watchlisted ? "⭐ Watchlisted" : "⭐ Add to watchlist"}
            </Btn>
            <Btn variant="ghost" size="sm" onClick={exportPDF}>
              📄 Export PDF
            </Btn>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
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

                { label: "Duration", val: "52 weeks + OLE" },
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
                  94%
                </span>
              </div>
            </Card>

            {/* Actions */}
            <Card>
              <Btn
                variant={watchlisted ? "sage" : "primary"}
                full
                style={{ marginBottom: 8 }}
                onClick={async () => {
                  if (!watchlisted) {
                    try {
                      await addToWatchlist(id, t.title || "Unknown Trial", matchValue / 100);
                      setWatchlisted(true);
                      addToast("Trial added to watchlist", "success");
                    } catch (err) {
                      const errorMsg = err?.response?.data?.error || err?.message || "Failed to add to watchlist. Please try again.";
                      console.error("Add to watchlist error:", err);
                      setError(errorMsg);
                      addToast(errorMsg, "error");
                    }
                  } else {
                    try {
                      // Find the watchlist item to remove
                      const watchlist = await getWatchlist();
                      const itemToRemove = Array.isArray(watchlist) && watchlist.find(item => item.trialId === id);
                      if (itemToRemove) {
                        await removeWatchlistTrial(itemToRemove._id);
                        setWatchlisted(false);
                        addToast("Trial removed from watchlist", "success");
                      }
                    } catch (err) {
                      const errorMsg = err?.response?.data?.error || err?.message || "Failed to remove from watchlist. Please try again.";
                      console.error("Remove from watchlist error:", err);
                      setError(errorMsg);
                      addToast(errorMsg, "error");
                    }
                  }
                }}
              >
                {watchlisted ? "⭐ Watchlisted" : "⭐ Add to watchlist"}
              </Btn>
              <Btn variant="outline" full style={{ marginBottom: 8 }}>
                📄 Download summary
              </Btn>
            </Card>
          </div>
        </div>
      </div>
    )}
    </>
  );
}
