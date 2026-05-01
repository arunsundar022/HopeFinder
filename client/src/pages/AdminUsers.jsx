import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchUsers, updateUserStatus } from "../api/adminApi";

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

const USERS = [
  { id: 1, name: "Jane Doe", email: "jane.doe@example.com", role: "Patient", status: "Active", lastLogin: "2026-04-28 14:32", trials: 12 },
  { id: 2, name: "Dr. Sarah Chen", email: "sarah.chen@hospital.ie", role: "Clinician", status: "Active", lastLogin: "2026-04-29 09:15", trials: 0 },
  { id: 3, name: "Michael O'Connor", email: "michael.oconnor@gmail.com", role: "Patient", status: "Inactive", lastLogin: "2026-03-15 16:45", trials: 8 },
  { id: 4, name: "Emma Wilson", email: "emma.wilson@research.org", role: "Researcher", status: "Active", lastLogin: "2026-04-30 08:22", trials: 0 },
  { id: 5, name: "Liam Murphy", email: "liam.murphy@nhs.uk", role: "Admin", status: "Active", lastLogin: "2026-04-30 11:58", trials: 0 },
  { id: 6, name: "Aoife Kelly", email: "aoife.kelly@example.com", role: "Patient", status: "Active", lastLogin: "2026-04-27 19:12", trials: 5 },
];

const Badge = ({ variant, children }) => {
  const map = {
    active: { bg: C.sageLight, color: C.sage, border: C.sageBorder },
    inactive: { bg: "#F4F4F4", color: C.slate, border: "#D8D8D8" },
    patient: { bg: C.cream, color: C.bark, border: C.linen },
    clinician: { bg: C.amberLight, color: C.amber, border: C.amberBorder },
    researcher: { bg: C.sageLight, color: C.sage, border: C.sageBorder },
    admin: { bg: "#F0F0F0", color: C.soil, border: C.linen },
  };
  const v = map[variant] || map.patient;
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
    danger: { bg: C.terra, color: "#fff", border: C.terra },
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

export default function AdminUsers() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const roles = ["All", "Patient", "Clinician", "Researcher", "Admin"];
  const statuses = ["All", "Active", "Inactive"];

  useEffect(() => {
    fetchUsers()
      .then((data) => {
        setUsers(Array.isArray(data) ? data : USERS);
      })
      .catch(() => {
        setError("Could not load users. Showing cached data.");
        setUsers(USERS);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                         u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "All" || u.role === roleFilter;
    const matchesStatus = statusFilter === "All" || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleNav = (link) => {
    const routes = { Dashboard: "/dashboard", Trials: "/trials", Watchlist: "/watchlist", Profile: "/profile" };
    if (routes[link]) navigate(routes[link]);
  };

  return (
    <>
      <style>{FONTS}</style>
      <Navbar active="Dashboard" onNav={handleNav} />

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "36px 24px 72px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <span style={{ fontFamily: "'Lora', serif", fontSize: 24, color: C.soil, display: "block", marginBottom: 4 }}>
              User Management
            </span>
            <p style={{ fontSize: 14, color: C.bark }}>
              Manage user accounts and permissions across the platform
            </p>
          </div>
          <Btn variant="primary">Add New User</Btn>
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
                placeholder="Search by name or email…"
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

            {/* Role filter */}
            <div style={{ display: "flex", gap: 4 }}>
              {roles.map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 500,
                    cursor: "pointer",
                    background: roleFilter === r ? C.soil : C.white,
                    color: roleFilter === r ? "#fff" : C.bark,
                    border: `1px solid ${roleFilter === r ? C.soil : C.linen}`,
                  }}
                >
                  {r}
                </button>
              ))}
            </div>

            <Divider margin="0" />

            {/* Status filter */}
            <div style={{ display: "flex", gap: 4 }}>
              {statuses.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 500,
                    cursor: "pointer",
                    background: statusFilter === s ? C.soil : C.white,
                    color: statusFilter === s ? "#fff" : C.bark,
                    border: `1px solid ${statusFilter === s ? C.soil : C.linen}`,
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Users table */}
        <Card pad="0">
          {loading ? (
            <div style={{ padding: "40px 24px", textAlign: "center" }}>
              <p style={{ fontSize: 13, color: C.slate }}>Loading users…</p>
            </div>
          ) : (
            <>
              {/* Table header */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr 120px", gap: 16, padding: "16px 20px", borderBottom: `1px solid ${C.linen}`, fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", color: C.slate }}>
                <div>Name</div>
            <div>Email</div>
            <div>Role</div>
            <div>Status</div>
            <div>Last Login</div>
            <div>Actions</div>
          </div>

          {/* Table rows */}
          {filteredUsers.map((u, i) => (
            <div key={u.id}>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr 120px", gap: 16, padding: "16px 20px", alignItems: "center" }}>
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500, color: C.soil }}>{u.name}</p>
                  <p style={{ fontSize: 11, color: C.slate }}>{u.trials} trials</p>
                </div>
                <div style={{ fontSize: 13, color: C.bark }}>{u.email}</div>
                <Badge variant={u.role.toLowerCase()}>{u.role}</Badge>
                <Badge variant={u.status.toLowerCase()}>{u.status}</Badge>
                <div style={{ fontSize: 12, color: C.bark }}>{u.lastLogin}</div>
                <div style={{ display: "flex", gap: 6 }}>
                  <Btn variant="ghost" size="sm">Edit</Btn>
                  <Btn
                    variant="danger"
                    size="sm"
                    style={{ padding: "4px 8px", fontSize: 11 }}
                    onClick={async () => {
                      const nextStatus = u.status === "Active" ? "Inactive" : "Active";
                      try {
                        const updated = await updateUserStatus(u.id, nextStatus);
                        setUsers((prev) => prev.map((user) => (user.id === u.id ? { ...user, status: updated.status || nextStatus } : user)));
                      } catch {
                        setUsers((prev) => prev.map((user) => (user.id === u.id ? { ...user, status: nextStatus } : user)));
                      }
                    }}
                  >
                    {u.status === "Active" ? "Deactivate" : "Activate"}
                  </Btn>
                </div>
              </div>
              {i < filteredUsers.length - 1 && <Divider margin="0" />}
            </div>
          ))}
        </>
          )}
        </Card>

        {/* Summary */}
        <div style={{ marginTop: 16, fontSize: 12, color: C.slate, textAlign: "center" }}>
          Showing {filteredUsers.length} of {USERS.length} users
        </div>
      </div>
    </>
  );
}
