import { useState } from "react";
import { useNavigate } from "react-router-dom";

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
  button { font-family: 'DM Sans', sans-serif; }
`;

const NAV_LINKS = ["Dashboard", "Trials", "Watchlist", "Profile"];

const STATS = [
  { label: "Trials found", value: "147", delta: "12 this week", icon: "🔬", up: true },
  { label: "Top match", value: "94%", delta: "NCT04821935", icon: "🎯", up: true },
  { label: "Watchlisted", value: "8", delta: "2 updated today", icon: "⭐", up: true },
  { label: "Nearby trials", value: "31", delta: "within 50 km", icon: "📍", up: true },
];

const PHASES = [
  { label: "Phase I", count: 12, color: "#D4B896" },
  { label: "Phase II", count: 38, color: C.clay },
  { label: "Phase III", count: 71, color: C.sage },
  { label: "Phase IV", count: 26, color: C.sageMid },
];
const PHASE_TOTAL = PHASES.reduce((s, p) => s + p.count, 0);

const MATCHES = [
  { id: "NCT04821935", name: "Compound X — Rare Metabolic Disorders", match: 94, phase: "Phase III", status: "Recruiting", loc: "Dublin" },
  { id: "NCT03956290", name: "Gene Therapy in Lysosomal Storage Disease", match: 88, phase: "Phase II", status: "Recruiting", loc: "London" },
  { id: "NCT05123400", name: "Enzyme Replacement for Gaucher Disease", match: 81, phase: "Phase III", status: "Active", loc: "Paris" },
];

const ALERTS = [
  { text: "NCT04821935 deadline extended — now closing 30 Jun 2026", type: "amber" },
  { text: "New Phase III trial added matching your profile", type: "sage" },
];

const QUICK_ACTIONS = [
  { label: "Update my diagnosis", icon: "🔬", path: "/profile" },
  { label: "Adjust priorities", icon: "⚖️", path: "/profile" },
  { label: "Export trial list (PDF)", icon: "📄", path: null },
  { label: "View my watchlist", icon: "⭐", path: "/watchlist" },
];

const Navbar = ({ active, onNav }) => (
  <nav style={{ background: C.soil, height: 56, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 36px", position: "sticky", top: 0, zIndex: 100 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
      <span style={{ fontFamily: "'Lora', serif", fontSize: 19, color: "#fff" }}>
        Hope<span style={{ color: C.sageMid }}>Finder</span>
      </span>
      <div style={{ display: "flex", gap: 24 }}>
        {NAV_LINKS.map((l) => (
          <span
            key={l}
            onClick={() => onNav && onNav(l)}
            style={{
              fontSize: 13,
              color: l === active ? "#fff" : "rgba(255,255,255,0.5)",
              cursor: "pointer",
              transition: "color 0.15s",
            }}
          >
            {l}
          </span>
        ))}
      </div>
    </div>
    <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.clay, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff", fontWeight: 500 }}>JD</div>
  </nav>
);

const StatCard = ({ label, value, delta, icon, up }) => (
  <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 12, padding: "18px 20px", boxShadow: "0 1px 3px rgba(59,46,30,0.06)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <p style={{ fontSize: 11, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.07em", color: C.slate, marginBottom: 8 }}>{label}</p>
      <span style={{ fontSize: 15, opacity: 0.45 }}>{icon}</span>
    </div>
    <p style={{ fontFamily: "'Lora', serif", fontSize: 30, fontWeight: 500, color: C.soil, lineHeight: 1, marginBottom: 6 }}>{value}</p>
    <p style={{ fontSize: 11, color: up ? C.sage : C.clay }}>{up ? "↑" : "→"} {delta}</p>
  </div>
);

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

const Btn = ({ variant = "primary", size, onClick, children, style }) => {
  const [hov, setHov] = useState(false);
  const map = {
    primary: { bg: C.soil, color: "#fff", border: C.soil },
    ghost: { bg: "transparent", color: C.clay, border: C.linen },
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
        gap: 6,
        padding: size === "sm" ? "6px 14px" : "10px 20px",
        fontSize: size === "sm" ? 12 : 13,
        fontWeight: 500,
        borderRadius: 7,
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

export default function Dashboard() {
  const navigate = useNavigate();
  const [dismissedAlerts, setDismissed] = useState([]);
  const visibleAlerts = ALERTS.filter((_, i) => !dismissedAlerts.includes(i));

  const handleNav = (link) => {
    const routes = { Dashboard: "/dashboard", Trials: "/trials", Watchlist: "/watchlist", Profile: "/profile" };
    if (routes[link]) navigate(routes[link]);
  };

  const handleQuickAction = (path) => {
    if (path) navigate(path);
  };

  return (
    <>
      <style>{FONTS}</style>
      <div style={{ minHeight: "100vh", background: C.bg }}>
        <Navbar active="Dashboard" onNav={handleNav} />

        <div style={{ maxWidth: 980, margin: "0 auto", padding: "36px 24px 72px" }}>
          {/* Page header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
            <div>
              <p style={{ fontSize: 12, color: C.slate, marginBottom: 4 }}>Monday, 28 April 2026</p>
              <span style={{ fontFamily: "'Lora', serif", fontSize: 26, color: C.soil, display: "block", marginBottom: 4 }}>Good morning, Jane</span>
              <p style={{ fontSize: 14, color: C.bark }}>
                You have <strong style={{ color: C.sage }}>3 new trial matches</strong> since your last visit.
              </p>
            </div>
            <Btn variant="primary" onClick={() => navigate("/trials")}>🔄 Run new search</Btn>
          </div>

          {/* Stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
            {STATS.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </div>

          {/* Alerts */}
          {visibleAlerts.map((a, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 16px",
                marginBottom: 10,
                borderRadius: 8,
                background: a.type === "amber" ? C.amberLight : C.sageLight,
                border: `0.5px solid ${a.type === "amber" ? C.amberBorder : C.sageBorder}`,
              }}
            >
              <span style={{ fontSize: 14, flexShrink: 0 }}>{a.type === "amber" ? "⚠️" : "✨"}</span>
              <p style={{ fontSize: 13, color: a.type === "amber" ? C.amber : C.sage, flex: 1 }}>{a.text}</p>
              <button
                onClick={() =>
                  setDismissed((d) => [...d, ALERTS.indexOf(a)])
                }
                style={{
                  fontSize: 16,
                  background: "none",
                  border: "none",
                  color: C.slate,
                  cursor: "pointer",
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
          ))}

          <div style={{ height: "0.5px", background: C.linen, margin: "20px 0" }} />

          {/* Main grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>
            {/* Top matches */}
            <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 12, padding: "22px 24px", boxShadow: "0 1px 3px rgba(59,46,30,0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <span style={{ fontFamily: "'Lora', serif", fontSize: 17, color: C.soil }}>Top matches for you</span>
                <Btn variant="ghost" size="sm" onClick={() => navigate("/trials")}>
                  View all →
                </Btn>
              </div>
              {MATCHES.map((t, i) => (
                <div key={t.id}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 0" }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        background: C.sageLight,
                        border: `1px solid ${C.sageBorder}`,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 600, color: C.sage, lineHeight: 1 }}>{t.match}</span>
                      <span style={{ fontSize: 8, color: C.sageMid }}>match</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: C.soil,
                          marginBottom: 5,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {t.name}
                      </p>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <Badge variant="phase">{t.phase}</Badge>
                        <Badge variant={t.status === "Recruiting" ? "recruiting" : "active"}>{t.status}</Badge>
                        <span style={{ fontSize: 11, color: C.slate }}>📍 {t.loc}</span>
                      </div>
                    </div>
                    <Btn variant="ghost" size="sm" onClick={() => navigate(`/trials/${t.id}`)}>
                      View
                    </Btn>
                  </div>
                  {i < MATCHES.length - 1 && <div style={{ height: "0.5px", background: C.linen }} />}
                </div>
              ))}
            </div>

            {/* Right column */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {/* Phase breakdown */}
              <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 12, padding: "20px 22px", boxShadow: "0 1px 3px rgba(59,46,30,0.06)" }}>
                <span style={{ fontFamily: "'Lora', serif", fontSize: 15, color: C.soil, display: "block", marginBottom: 16 }}>Trials by phase</span>
                {PHASES.map((p) => (
                  <div key={p.label} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: C.bark }}>{p.label}</span>
                      <span style={{ fontSize: 12, fontWeight: 500, color: C.soil }}>{p.count}</span>
                    </div>
                    <div style={{ height: 7, background: C.linen, borderRadius: 4 }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${Math.round((p.count / PHASE_TOTAL) * 100)}%`,
                          background: p.color,
                          borderRadius: 4,
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div style={{ height: "0.5px", background: C.linen, margin: "12px 0 8px" }} />
                <p style={{ fontSize: 11, color: C.slate, textAlign: "center" }}>Total: {PHASE_TOTAL} trials matched</p>
              </div>

              {/* Quick actions */}
              <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 12, padding: "20px 22px", boxShadow: "0 1px 3px rgba(59,46,30,0.06)" }}>
                <span style={{ fontFamily: "'Lora', serif", fontSize: 15, color: C.soil, display: "block", marginBottom: 14 }}>Quick actions</span>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {QUICK_ACTIONS.map((a) => (
                    <button
                      key={a.label}
                      onClick={() => handleQuickAction(a.path)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 12px",
                        borderRadius: 8,
                        background: C.bg,
                        border: `0.5px solid ${C.linen}`,
                        cursor: "pointer",
                        fontSize: 13,
                        color: C.bark,
                        textAlign: "left",
                      }}
                    >
                      <span style={{ fontSize: 14 }}>{a.icon}</span>
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
