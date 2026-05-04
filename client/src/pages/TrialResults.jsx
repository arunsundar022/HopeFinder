import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile } from "../api/profileApi";
import { getRankedTrials } from "../api/trialApi";
import { addToWatchlist } from "../api/watchlistApi";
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

const TRIALS = [
  { id: "NCT04821935", name: "Compound X — Rare Metabolic Disorders", sponsor: "BioNova Therapeutics", match: 94, phase: "Phase III", status: "Recruiting", loc: "Dublin, IE", dist: 8, updated: "2 days ago", enrolled: "142 / 200" },
  { id: "NCT03956290", name: "Gene Therapy in Lysosomal Storage Disease", sponsor: "GenViva Ltd", match: 88, phase: "Phase II", status: "Recruiting", loc: "London, UK", dist: 464, updated: "1 week ago", enrolled: "67 / 120" },
  { id: "NCT05123400", name: "Enzyme Replacement for Gaucher Disease", sponsor: "Takeda", match: 81, phase: "Phase III", status: "Active", loc: "Paris, FR", dist: 781, updated: "Today", enrolled: "198 / 250" },
  { id: "NCT05678900", name: "Oral Substrate Reduction Therapy — Gaucher Type 1", sponsor: "Sanofi Genzyme", match: 76, phase: "Phase II", status: "Recruiting", loc: "Amsterdam, NL", dist: 920, updated: "3 days ago", enrolled: "33 / 80" },
  { id: "NCT04200001", name: "Biomarker Study in Rare Lysosomal Disease", sponsor: "UniResearch", match: 61, phase: "Phase I", status: "Recruiting", loc: "Munich, DE", dist: 1320, updated: "2 weeks ago", enrolled: "12 / 40" },
  { id: "NCT03450000", name: "Long-term Safety Extension — Enzyme Replacement", sponsor: "Shire", match: 57, phase: "Phase IV", status: "Active", loc: "Barcelona, ES", dist: 1680, updated: "1 month ago", enrolled: "89 / 100" },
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
      <span style={{ fontSize: 13, fontWeight: 600, color, lineHeight: 1 }}>{val}%</span>
      <span style={{ fontSize: 8, color, opacity: 0.7, marginTop: 1 }}>match</span>
    </div>
  );
};

const Badge = ({ variant, children }) => {
  const map = {
    phase: { bg: C.cream, color: C.bark, border: C.linen },
    recruiting: { bg: C.amberLight, color: C.amber, border: C.amberBorder },
    active: { bg: C.sageLight, color: C.sage, border: C.sageBorder },
  };
  const v = map[variant] || map.phase;
  return (
    <span style={{ display: "inline-block", padding: "2px 9px", borderRadius: 999, fontSize: 11, fontWeight: 500, background: v.bg, color: v.color, border: `0.5px solid ${v.border}` }}>
      {children}
    </span>
  );
};

const Btn = ({ variant = "primary", size, onClick, children, disabled, style }) => {
  const [hov, setHov] = useState(false);
  const map = {
    primary: { bg: C.soil, color: "#fff", border: C.soil },
    ghost: { bg: "transparent", color: C.clay, border: C.linen },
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
        gap: 6,
        padding: size === "sm" ? "6px 14px" : "10px 20px",
        fontSize: size === "sm" ? 12 : 13,
        fontWeight: 500,
        borderRadius: 7,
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

const Card = ({ children, style, pad = "22px 24px" }) => (
  <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 12, padding: pad, boxShadow: "0 1px 3px rgba(59,46,30,0.06)", ...style }}>
    {children}
  </div>
);

const Divider = ({ margin = "16px 0" }) => <div style={{ height: "0.5px", background: C.linen, margin }} />;

export default function TrialResults() {
  const navigate = useNavigate();
  const [trials, setTrials] = useState(TRIALS);
  const [profile, setProfile] = useState(null);
  const [sort, setSort] = useState("match");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("list");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [refreshCount, setRefreshCount] = useState(0);
  const [watchlisted, setWatchlisted] = useState({});

  const phases = ["All", "Phase I", "Phase II", "Phase III", "Phase IV"];

  useEffect(() => {
    const loadResults = async () => {
      setLoading(true);
      setApiError("");
      try {
        const profileData = await getProfile();
        setProfile(profileData);
        const condition = profileData?.diagnosis?.conditionName || profileData?.diagnosis?.orphacode;
        if (!condition) {
          setApiError("Please complete your diagnosis in your profile before searching trials.");
          return;
        }

        const response = await getRankedTrials(condition);
        setTrials(response.trials || []);
      } catch (err) {
        setApiError(err?.response?.data?.error || err?.message || "Unable to fetch trial matches.");
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [refreshCount]);

  const sorted = [...trials]
    .filter((t) =>
      filter === "All" ||
      t.phase?.toLowerCase().includes(filter.toLowerCase())
    )
    .filter((t) => {
      const name = (t.title || t.name || "").toLowerCase();
      const id = (t.nctId || t.id || "").toLowerCase();
      return name.includes(search.toLowerCase()) || id.includes(search.toLowerCase());
    })
    .sort((a, b) => {
      const aMatch = a.matchScore != null ? a.matchScore * 100 : (a.match ?? 0);
      const bMatch = b.matchScore != null ? b.matchScore * 100 : (b.match ?? 0);
      const aDist = a.dist ?? a.distance ?? 0;
      const bDist = b.dist ?? b.distance ?? 0;
      return sort === "match" ? bMatch - aMatch : aDist - bDist;
    });

  const handleWatchlist = async (t) => {
    const id = t.nctId || t.id;
    if (watchlisted[id]) return;
    try {
      const trialData = {
        id,
        name: t.title || t.name,
        phase: t.phase,
        status: t.status,
        match: Math.round((t.matchScore ?? t.match ?? 0) * 100),
        loc: t.loc || t.locations?.[0]?.facility || "N/A",
      };
      await addToWatchlist(id, trialData);
      setWatchlisted((prev) => ({ ...prev, [id]: true }));
    } catch {
      // silently fail — user can try again from trial detail
    }
  };

  return (
    <>
      <style>{FONTS}</style>
      <div style={{ width: "100%", minHeight: "100vh", background: C.bg, overflowX: "hidden" }}>
      <Navbar active="Trials" />

      <div style={{ width: "100%", padding: "36px 48px 72px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <span style={{ fontFamily: "'Lora', serif", fontSize: 24, color: C.soil, display: "block", marginBottom: 4 }}>Your trial matches</span>
            <p style={{ fontSize: 14, color: C.bark }}>
              Showing <strong style={{ color: C.sage }}>{sorted.length}</strong> trials ranked by your TOPSIS Hope Score
            </p>
          </div>
          <Btn variant="primary" onClick={() => setRefreshCount((count) => count + 1)} disabled={loading}>
            {loading ? "Refreshing…" : "🔄 Refresh results"}
          </Btn>
        </div>
        {(apiError || (!loading && !sorted.length && trials.length === 0)) && (
          <div style={{ background: C.terraLight, border: `1px solid ${C.terraBorder}`, borderRadius: 8, padding: "12px 14px", marginBottom: 18 }}>
            <p style={{ margin: 0, fontSize: 13, color: C.terra }}>
              {apiError || "No trials matched your profile yet. Please update your diagnosis or preferences."}
            </p>
          </div>
        )}

        {/* Toolbar */}
        <Card style={{ marginBottom: 20 }} pad="14px 18px">
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            {/* Search */}
            <div style={{ position: "relative", flex: "1 1 200px" }}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or NCT ID…"
                style={{
                  width: "100%",
                  padding: "8px 36px 8px 12px",
                  border: `1px solid ${C.linen}`,
                  borderRadius: 7,
                  fontSize: 13,
                  color: C.soil,
                  background: C.bg,
                  outline: "none",
                }}
              />
              <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 13, color: C.slate }}>🔍</span>
            </div>
            {/* Phase filter */}
            <div style={{ display: "flex", gap: 4 }}>
              {phases.map((p) => (
                <button
                  key={p}
                  onClick={() => setFilter(p)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 500,
                    cursor: "pointer",
                    background: filter === p ? C.soil : C.white,
                    color: filter === p ? "#fff" : C.bark,
                    border: `1px solid ${filter === p ? C.soil : C.linen}`,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
            <Divider margin="0" />
            {/* Sort */}
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: C.slate }}>Sort:</span>
              <button
                onClick={() => setSort("match")}
                style={{
                  padding: "5px 10px",
                  borderRadius: 5,
                  fontSize: 11,
                  fontWeight: 500,
                  cursor: "pointer",
                  background: sort === "match" ? C.soil : "transparent",
                  color: sort === "match" ? "#fff" : C.bark,
                  border: `1px solid ${sort === "match" ? C.soil : C.linen}`,
                }}
              >
                Best match
              </button>
              <button
                onClick={() => setSort("dist")}
                style={{
                  padding: "5px 10px",
                  borderRadius: 5,
                  fontSize: 11,
                  fontWeight: 500,
                  cursor: "pointer",
                  background: sort === "dist" ? C.soil : "transparent",
                  color: sort === "dist" ? "#fff" : C.bark,
                  border: `1px solid ${sort === "dist" ? C.soil : C.linen}`,
                }}
              >
                Nearest
              </button>
            </div>
            {/* View toggle */}
            <div style={{ display: "flex", gap: 2, marginLeft: "auto" }}>
              {["list", "grid"].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    background: view === v ? C.soil : "transparent",
                    color: view === v ? "#fff" : C.slate,
                    border: `1px solid ${view === v ? C.soil : C.linen}`,
                    fontSize: 13,
                  }}
                >
                  {v === "list" ? "☰" : "⊞"}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Trial cards */}
        {view === "list" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {sorted.map((t) => (
              <Card key={t.nctId || t.id} pad="16px 20px">
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <MatchRing val={t.matchScore != null ? Math.round(t.matchScore * 100) : (t.match ?? 0)} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 5 }}>
                      <p
                        style={{
                          fontSize: 14,
                          fontWeight: 500,
                          color: C.soil,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.title || t.name}
                      </p>
                    </div>
                    <p style={{ fontSize: 11, color: C.slate, marginBottom: 6 }}>
                      {t.nctId || t.id}{t.sponsor ? ` · ${t.sponsor}` : ""}
                    </p>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                      <Badge variant="phase">{t.phase}</Badge>
                      <Badge variant={t.status === "Recruiting" ? "recruiting" : "active"}>{t.status}</Badge>
                      <span style={{ fontSize: 11, color: C.slate }}>
                        📍 {t.loc || (t.locations?.[0]?.facility ?? "Unknown location")} ({t.dist ?? t.distance ?? 0} km)
                      </span>
                      {t.updated && <span style={{ fontSize: 11, color: C.slate }}>· Updated {t.updated}</span>}
                      {t.enrolled && <span style={{ fontSize: 11, color: C.slate }}>· {t.enrolled} enrolled</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <Btn variant="ghost" size="sm" onClick={() => handleWatchlist(t)}>
                      {watchlisted[t.nctId || t.id] ? "★" : "⭐"}
                    </Btn>
                    <Btn
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/trials/${t.nctId || t.id}`)}
                    >
                      View →
                    </Btn>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14 }}>
            {sorted.map((t) => (
              <Card key={t.nctId || t.id} pad="18px 20px">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <MatchRing val={t.matchScore != null ? Math.round(t.matchScore * 100) : (t.match ?? 0)} />
                  <Btn variant="ghost" size="sm" onClick={() => handleWatchlist(t)}>
                    {watchlisted[t.nctId || t.id] ? "★" : "⭐"}
                  </Btn>
                </div>
                <p style={{ fontSize: 13, fontWeight: 500, color: C.soil, marginBottom: 4, lineHeight: 1.4 }}>{t.title || t.name}</p>
                <p style={{ fontSize: 11, color: C.slate, marginBottom: 10 }}>
                  {t.nctId || t.id}{t.sponsor ? ` · ${t.sponsor}` : ""}
                </p>
                <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 12 }}>
                  <Badge variant="phase">{t.phase}</Badge>
                  <Badge variant={t.status === "Recruiting" ? "recruiting" : "active"}>{t.status}</Badge>
                </div>
                <p style={{ fontSize: 11, color: C.slate, marginBottom: 12 }}>
                  📍 {t.loc || (t.locations?.[0]?.facility ?? "Unknown location")} · {t.dist ?? t.distance ?? 0} km
                </p>
                <Btn
                  variant="primary"
                  size="sm"
                  style={{ width: "100%" }}
                  onClick={() => navigate(`/trials/${t.nctId || t.id}`)}
                >
                  View details →
                </Btn>
              </Card>
            ))}
          </div>
        )}
      </div>
      </div>
    </>
  );
}
