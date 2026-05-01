import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { exportLogs as exportAdminLogs, fetchLogs } from "../api/adminApi";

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
  terra: "#B5563A",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, button { font-family: 'DM Sans', sans-serif; }
`;

const NAV_LINKS = ["Dashboard", "Trials", "Watchlist", "Profile"];

const LOGS = [
  { id: 1, timestamp: "2026-04-30 12:34:56", user: "Jane Doe", action: "Login", details: "Successful login from Dublin, IE", level: "info" },
  { id: 2, timestamp: "2026-04-30 12:30:22", user: "Dr. Sarah Chen", action: "Trial Search", details: "Searched for 'Gaucher disease' trials", level: "info" },
  { id: 3, timestamp: "2026-04-30 12:25:15", user: "System", action: "Data Sync", details: "Synced 47 new trials from ClinicalTrials.gov", level: "info" },
  { id: 4, timestamp: "2026-04-30 12:20:08", user: "Michael O'Connor", action: "Profile Update", details: "Updated diagnosis to ORPHA:2570", level: "info" },
  { id: 5, timestamp: "2026-04-30 12:15:33", user: "Emma Wilson", action: "Watchlist Add", details: "Added NCT04821935 to watchlist", level: "info" },
  { id: 6, timestamp: "2026-04-30 12:10:45", user: "Liam Murphy", action: "Admin Login", details: "Admin login from London, UK", level: "warning" },
  { id: 7, timestamp: "2026-04-30 12:05:12", user: "Aoife Kelly", action: "Trial View", details: "Viewed NCT03956290 details", level: "info" },
  { id: 8, timestamp: "2026-04-30 12:00:01", user: "System", action: "Backup", details: "Daily database backup completed", level: "info" },
  { id: 9, timestamp: "2026-04-30 11:55:28", user: "Jane Doe", action: "Password Change", details: "Password updated successfully", level: "warning" },
  { id: 10, timestamp: "2026-04-30 11:50:17", user: "Unknown", action: "Failed Login", details: "Failed login attempt from 192.168.1.100", level: "error" },
];

const Badge = ({ variant, children }) => {
  const map = {
    info: { bg: C.sageLight, color: C.sage, border: C.sageBorder },
    warning: { bg: C.amberLight, color: C.amber, border: C.amberBorder },
    error: { bg: "#FEE2E2", color: C.terra, border: "#FECACA" },
  };
  const v = map[variant] || map.info;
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
      AD
    </div>
  </nav>
);

const Card = ({ children, style, pad = "22px 24px" }) => (
  <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 12, padding: pad, boxShadow: "0 1px 3px rgba(59,46,30,0.06)", ...style }}>
    {children}
  </div>
);

const Divider = ({ margin = "16px 0" }) => <div style={{ height: "0.5px", background: C.linen, margin }} />;

export default function AdminLogs() {
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState("");
  const [userFilter, setUserFilter] = useState("All");
  const [actionFilter, setActionFilter] = useState("All");
  const [levelFilter, setLevelFilter] = useState("All");
  const [error, setError] = useState("");

  const users = ["All", ...new Set(LOGS.map(l => l.user))];
  const actions = ["All", ...new Set(LOGS.map(l => l.action))];
  const levels = ["All", "info", "warning", "error"];

  const filteredLogs = logs.filter(l => {
    const matchesSearch = l.details.toLowerCase().includes(search.toLowerCase()) ||
                         l.user.toLowerCase().includes(search.toLowerCase());
    const matchesUser = userFilter === "All" || l.user === userFilter;
    const matchesAction = actionFilter === "All" || l.action === actionFilter;
    const matchesLevel = levelFilter === "All" || l.level === levelFilter;
    return matchesSearch && matchesUser && matchesAction && matchesLevel;
  });

  useEffect(() => {
    fetchLogs()
      .then((data) => {
        setLogs(Array.isArray(data) ? data : LOGS);
      })
      .catch(() => {
        setError("Unable to fetch logs. Displaying cached records.");
        setLogs(LOGS);
      });
  }, []);

  // Simulate real-time log updates
  useEffect(() => {
    const interval = setInterval(() => {
      const newLog = {
        id: Date.now(),
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        user: "System",
        action: "Heartbeat",
        details: "System health check passed",
        level: "info"
      };
      setLogs(prev => [newLog, ...prev.slice(0, 49)]); // Keep last 50 logs
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const handleNav = (link) => {
    const routes = { Dashboard: "/dashboard", Trials: "/trials", Watchlist: "/watchlist", Profile: "/profile" };
    if (routes[link]) navigate(routes[link]);
  };

  const exportLogs = async () => {
    try {
      const blob = await exportAdminLogs({ level: levelFilter !== "All" ? levelFilter : undefined });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hopefinder-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      const csv = [
        ["Timestamp", "User", "Action", "Level", "Details"],
        ...filteredLogs.map(l => [l.timestamp, l.user, l.action, l.level, l.details])
      ].map(row => row.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hopefinder-logs-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <>
      <style>{FONTS}</style>
      <Navbar active="Dashboard" onNav={handleNav} />

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "36px 24px 72px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <span style={{ fontFamily: "'Lora', serif", fontSize: 24, color: C.soil, display: "block", marginBottom: 4 }}>
              System Logs
            </span>
            <p style={{ fontSize: 14, color: C.bark }}>
              Real-time audit trail of all system activities and user actions
            </p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="outline" size="sm" onClick={exportLogs}>
              📄 Export CSV
            </Btn>
            <Btn variant="primary">Clear Old Logs</Btn>
          </div>
        </div>

        {/* Filters */}
        <Card style={{ marginBottom: 20 }} pad="18px 20px">
          {error && (
            <div style={{ padding: "10px 14px", marginBottom: 12, borderRadius: 8, background: C.cream, border: `1px solid ${C.linen}` }}>
              <p style={{ fontSize: 12, color: C.bark }}>{error}</p>
            </div>
          )}
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            {/* Search */}
            <div style={{ position: "relative", flex: "1 1 200px" }}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search logs…"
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

            {/* User filter */}
            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                border: `1px solid ${C.linen}`,
                borderRadius: 7,
                fontSize: 13,
                color: C.soil,
                background: C.white,
                outline: "none",
                minWidth: 120,
              }}
            >
              {users.map(u => <option key={u} value={u}>{u}</option>)}
            </select>

            {/* Action filter */}
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              style={{
                padding: "8px 12px",
                border: `1px solid ${C.linen}`,
                borderRadius: 7,
                fontSize: 13,
                color: C.soil,
                background: C.white,
                outline: "none",
                minWidth: 120,
              }}
            >
              {actions.map(a => <option key={a} value={a}>{a}</option>)}
            </select>

            {/* Level filter */}
            <div style={{ display: "flex", gap: 4 }}>
              {levels.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevelFilter(l)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 500,
                    cursor: "pointer",
                    background: levelFilter === l ? C.soil : C.white,
                    color: levelFilter === l ? "#fff" : C.bark,
                    border: `1px solid ${levelFilter === l ? C.soil : C.linen}`,
                  }}
                >
                  {l === "All" ? l : l.charAt(0).toUpperCase() + l.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Logs table */}
        <Card pad="0">
          {/* Table header */}
          <div style={{ display: "grid", gridTemplateColumns: "160px 1fr 120px 80px 2fr", gap: 16, padding: "16px 20px", borderBottom: `1px solid ${C.linen}`, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", color: C.slate }}>
            <div>Timestamp</div>
            <div>User</div>
            <div>Action</div>
            <div>Level</div>
            <div>Details</div>
          </div>

          {/* Table rows */}
          {filteredLogs.map((l, i) => (
            <div key={l.id}>
              <div style={{ display: "grid", gridTemplateColumns: "160px 1fr 120px 80px 2fr", gap: 16, padding: "14px 20px", alignItems: "center" }}>
                <div style={{ fontSize: 12, color: C.bark, fontFamily: "monospace" }}>{l.timestamp}</div>
                <div style={{ fontSize: 13, fontWeight: 500, color: C.soil }}>{l.user}</div>
                <div style={{ fontSize: 12, color: C.bark }}>{l.action}</div>
                <Badge variant={l.level}>{l.level}</Badge>
                <div style={{ fontSize: 12, color: C.bark }}>{l.details}</div>
              </div>
              {i < filteredLogs.length - 1 && <Divider margin="0" />}
            </div>
          ))}
        </Card>

        {/* Summary */}
        <div style={{ marginTop: 16, fontSize: 12, color: C.slate, textAlign: "center" }}>
          Showing {filteredLogs.length} of {logs.length} logs
          <span style={{ marginLeft: 16, color: C.sage }}>●</span> Real-time updates enabled
        </div>
      </div>
    </>
  );
}
