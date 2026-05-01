import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { exportWatchlist, getWatchlist, removeWatchlistTrial } from "../api/watchlistApi";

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

const WATCHLIST_TRIALS = [
  { id: "NCT04821935", name: "Compound X — Rare Metabolic Disorders", match: 94, phase: "Phase III", status: "Recruiting", loc: "Dublin, IE", saved: "3 days ago", alert: "Deadline extended to 30 Jun 2026" },
  { id: "NCT03956290", name: "Gene Therapy in Lysosomal Storage Disease", match: 88, phase: "Phase II", status: "Recruiting", loc: "London, UK", saved: "1 week ago", alert: null },
  { id: "NCT05123400", name: "Enzyme Replacement for Gaucher Disease", match: 81, phase: "Phase III", status: "Active", loc: "Paris, FR", saved: "2 weeks ago", alert: "Now enrolling at 2 new sites" },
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

const Btn = ({ variant = "primary", size, onClick, children, style }) => {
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
    <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.clay, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff", fontWeight: 500 }}>
      JD
    </div>
  </nav>
);

export default function Watchlist() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getWatchlist()
      .then((data) => {
        setItems(Array.isArray(data) ? data : WATCHLIST_TRIALS);
      })
      .catch(() => {
        setError("Could not load your watchlist. Showing saved session data.");
        setItems(WATCHLIST_TRIALS);
      })
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id) => {
    try {
      await removeWatchlistTrial(id);
      setItems((i) => i.filter((t) => t.id !== id));
    } catch {
      setItems((i) => i.filter((t) => t.id !== id));
    }
  };

  const handleExport = async () => {
    try {
      const blob = await exportWatchlist();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hopefinder-watchlist-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Export failed. Try again later.");
    }
  };

  const handleNav = (link) => {
    const routes = { Dashboard: "/dashboard", Trials: "/trials", Watchlist: "/watchlist", Profile: "/profile" };
    if (routes[link]) navigate(routes[link]);
  };

  return (
    <>
      <style>{FONTS}</style>
      <Navbar active="Watchlist" onNav={handleNav} />

      <div style={{ maxWidth: 780, margin: "0 auto", padding: "36px 24px 72px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <span style={{ fontFamily: "'Lora', serif", fontSize: 24, color: C.soil, display: "block", marginBottom: 4 }}>
              My watchlist
            </span>
            <p style={{ fontSize: 14, color: C.bark }}>
              {items.length} saved trial{items.length !== 1 ? "s" : ""} — you'll be notified of status changes
            </p>
          </div>
          <Btn variant="ghost" size="sm">
            Notification settings ⚙️
          </Btn>
        </div>

        {loading ? (
          <Card style={{ padding: "48px 24px", textAlign: "center" }}>
            <p style={{ fontSize: 13, color: C.slate }}>Loading watchlist…</p>
          </Card>
        ) : (
          <>
            {error && (
              <Card style={{ padding: "12px 16px", marginBottom: 16, background: C.cream, borderColor: C.linen }}>
                <p style={{ fontSize: 12, color: C.bark }}>{error}</p>
              </Card>
            )}
            {items.length === 0 ? (
              <Card style={{ textAlign: "center", padding: "56px 24px" }}>
                <p style={{ fontSize: 32, marginBottom: 12 }}>⭐</p>
                <span
                  style={{
                    fontFamily: "'Lora', serif",
                    fontSize: 18,
                    color: C.soil,
                    display: "block",
                    marginBottom: 6,
                  }}
                >
                  Your watchlist is empty
                </span>
                <p style={{ fontSize: 13, color: C.slate }}>
                  Browse your trial matches and save ones you want to track.
                </p>
              </Card>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {items.map((t) => (
                  <Card key={t.id} pad="18px 20px">
                    {/* Alert banner */}
                    {t.alert && (
                      <div
                        style={{
                          background: C.amberLight,
                          border: `0.5px solid ${C.amberBorder}`,
                          borderRadius: 6,
                          padding: "7px 12px",
                          marginBottom: 12,
                          display: "flex",
                          gap: 8,
                          alignItems: "center",
                        }}
                      >
                        <span style={{ fontSize: 13 }}>⚠️</span>
                        <p style={{ fontSize: 12, color: C.amber }}>{t.alert}</p>
                      </div>
                    )}
                    <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                      <MatchRing val={t.match} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p
                          style={{
                            fontSize: 14,
                            fontWeight: 500,
                            color: C.soil,
                            marginBottom: 4,
                          }}
                        >
                          {t.name}
                        </p>
                        <p style={{ fontSize: 11, color: C.slate, marginBottom: 6 }}>
                          {t.id}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            gap: 6,
                            flexWrap: "wrap",
                            alignItems: "center",
                          }}
                        >
                          <Badge variant="phase">{t.phase}</Badge>
                          <Badge
                            variant={
                              t.status === "Recruiting"
                                ? "recruiting"
                                : "active"
                            }
                          >
                            {t.status}
                          </Badge>
                          <span style={{ fontSize: 11, color: C.slate }}>
                            📍 {t.loc}
                          </span>
                          <span style={{ fontSize: 11, color: C.slate }}>
                            · Saved {t.saved}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                        <Btn variant="primary" size="sm" onClick={() => navigate(`/trials/${t.id}`)}>
                          View
                        </Btn>
                        <Btn
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(t.id)}
                        >
                          Remove
                        </Btn>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {items.length > 0 && !loading && (
          <>
            <Divider margin="24px 0 16px" />
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn variant="ghost" size="sm" onClick={handleExport}>
                📄 Export list (PDF)
              </Btn>
              <Btn variant="ghost" size="sm">
                ✉️ Share with doctor
              </Btn>
            </div>
          </>
        )}
      </div>
    </>
  );
}
