import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { exportWatchlist, getWatchlist, removeWatchlistTrial } from "../api/watchlistApi";
import Navbar from "../components/Navbar";
import { SkeletonCard, SkeletonRow } from "../components/Skeleton";
import { useToast } from "../components/Toast";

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
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:ital,wght@0,500;1,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; }
  body { font-family: 'Inter', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  button { font-family: inherit; }
`;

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

export default function Watchlist() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getWatchlist()
      .then((data) => {
        setItems(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setError("Could not load your watchlist. Please try again later.");
        setItems([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id) => {
    try {
      await removeWatchlistTrial(id);
      setItems((i) => i.filter((t) => t.id !== id));
      addToast("Trial removed from watchlist", "success");
    } catch {
      addToast("Failed to remove trial. Please try again.", "error");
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
      addToast("Watchlist exported successfully", "success");
    } catch {
      setError("Export failed. Try again later.");
      addToast("Export failed. Try again later.", "error");
    }
  };

  return (
    <>
      <style>{FONTS}</style>
      <div style={{ width: "100%", minHeight: "100vh", background: C.bg, overflowX: "hidden" }}>
      <Navbar active="Watchlist" />

      <div style={{ width: "100%", padding: "36px 48px 72px" }}>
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
          <>
            <SkeletonCard height={80} style={{ marginBottom: 12 }} />
            <SkeletonCard height={80} style={{ marginBottom: 12 }} />
            <SkeletonCard height={80} style={{ marginBottom: 12 }} />
          </>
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
                📄 Export list (CSV)
              </Btn>
            </div>
          </>
        )}
      </div>
      </div>
    </>
  );
}
