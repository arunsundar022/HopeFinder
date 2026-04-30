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
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, button { font-family: 'DM Sans', sans-serif; }
`;

const NAV_LINKS = ["Dashboard", "Trials", "Watchlist", "Profile"];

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

export default function Profile() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "Jane Doe",
    email: "jane.doe@example.com",
    dob: "1990-03-12",
    sex: "Female",
    city: "Dublin",
    country: "Ireland",
    height: "168",
    weight: "62",
    units: "metric",
  });
  const [weights, setWeights] = useState({
    distance: 70,
    phase: 60,
    status: 80,
    alignment: 90,
  });
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState("personal");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setW = (k, v) => setWeights((w) => ({ ...w, [k]: v }));

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const tabs = ["personal", "diagnosis", "priorities", "account"];
  const tabLabels = {
    personal: "Personal details",
    diagnosis: "Diagnosis",
    priorities: "Priorities",
    account: "Account & security",
  };

  const handleNav = (link) => {
    const routes = { Dashboard: "/dashboard", Trials: "/trials", Watchlist: "/watchlist", Profile: "/profile" };
    if (routes[link]) navigate(routes[link]);
  };

  return (
    <>
      <style>{FONTS}</style>
      <Navbar active="Profile" onNav={handleNav} />

      <div style={{ maxWidth: 780, margin: "0 auto", padding: "36px 24px 72px" }}>
        <div style={{ marginBottom: 28 }}>
          <span
            style={{
              fontFamily: "'Lora', serif",
              fontSize: 24,
              color: C.soil,
              display: "block",
              marginBottom: 4,
            }}
          >
            Profile settings
          </span>
          <p style={{ fontSize: 14, color: C.bark }}>
            Manage your personal details, diagnosis, and matching preferences
          </p>
        </div>

        {saved && (
          <div
            style={{
              background: C.sageLight,
              border: `1px solid ${C.sageBorder}`,
              borderRadius: 8,
              padding: "10px 14px",
              marginBottom: 16,
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <span>✅</span>
            <p
              style={{
                fontSize: 13,
                color: C.sage,
                fontWeight: 500,
              }}
            >
              Changes saved successfully
            </p>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 20 }}>
          {/* Sidebar nav */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {/* Avatar */}
            <div style={{ textAlign: "center", padding: "20px 0 16px", marginBottom: 8 }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  background: C.clay,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 22,
                  color: "#fff",
                  margin: "0 auto 8px",
                }}
              >
                JD
              </div>
              <p style={{ fontSize: 13, fontWeight: 500, color: C.soil }}>Jane Doe</p>
              <p style={{ fontSize: 11, color: C.slate }}>Member since 2026</p>
            </div>
            {tabs.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: "9px 14px",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  textAlign: "left",
                  cursor: "pointer",
                  border: "none",
                  background: tab === t ? C.soil : "transparent",
                  color: tab === t ? "#fff" : C.bark,
                }}
              >
                {tabLabels[t]}
              </button>
            ))}
            <Divider />
            <button
              style={{
                padding: "9px 14px",
                borderRadius: 8,
                fontSize: 13,
                textAlign: "left",
                cursor: "pointer",
                border: "none",
                background: "transparent",
                color: "#B5563A",
              }}
            >
              Sign out
            </button>
          </div>

          {/* Content */}
          <Card pad="26px 28px">
            {tab === "personal" && (
              <>
                <SectionLabel>Personal details</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
                  {[
                    { label: "Full name", k: "name", placeholder: "Jane Doe" },
                    { label: "Email address", k: "email", placeholder: "you@example.com" },
                  ].map((f) => (
                    <div key={f.k} style={{ marginBottom: 14 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: 12,
                          fontWeight: 500,
                          color: C.bark,
                          marginBottom: 5,
                        }}
                      >
                        {f.label}
                      </label>
                      <input
                        value={form[f.k]}
                        onChange={(e) => set(f.k, e.target.value)}
                        placeholder={f.placeholder}
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          border: `1px solid ${C.linen}`,
                          borderRadius: 7,
                          fontSize: 13,
                          color: C.soil,
                          outline: "none",
                        }}
                      />
                    </div>
                  ))}
                </div>
                <Divider />
                <SectionLabel>Location</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
                  {[
                    { label: "City / Town", k: "city", placeholder: "Dublin" },
                    { label: "Country", k: "country", placeholder: "Ireland" },
                  ].map((f) => (
                    <div key={f.k} style={{ marginBottom: 14 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: 12,
                          fontWeight: 500,
                          color: C.bark,
                          marginBottom: 5,
                        }}
                      >
                        {f.label}
                      </label>
                      <input
                        value={form[f.k]}
                        onChange={(e) => set(f.k, e.target.value)}
                        placeholder={f.placeholder}
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          border: `1px solid ${C.linen}`,
                          borderRadius: 7,
                          fontSize: 13,
                          color: C.soil,
                          outline: "none",
                        }}
                      />
                    </div>
                  ))}
                </div>
                <Divider />
                <SectionLabel>Biometrics</SectionLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 18px" }}>
                  {[
                    { label: "Height (cm)", k: "height", placeholder: "168" },
                    { label: "Weight (kg)", k: "weight", placeholder: "62" },
                  ].map((f) => (
                    <div key={f.k} style={{ marginBottom: 14 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: 12,
                          fontWeight: 500,
                          color: C.bark,
                          marginBottom: 5,
                        }}
                      >
                        {f.label}
                      </label>
                      <input
                        type="number"
                        value={form[f.k]}
                        onChange={(e) => set(f.k, e.target.value)}
                        placeholder={f.placeholder}
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          border: `1px solid ${C.linen}`,
                          borderRadius: 7,
                          fontSize: 13,
                          color: C.soil,
                          outline: "none",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === "diagnosis" && (
              <>
                <SectionLabel>Current diagnosis</SectionLabel>
                <div
                  style={{
                    background: C.sageLight,
                    border: `1px solid ${C.sageBorder}`,
                    borderRadius: 10,
                    padding: "14px 16px",
                    marginBottom: 18,
                  }}
                >
                  <p style={{ fontSize: 14, fontWeight: 500, color: C.sage }}>
                    Gaucher disease type 1
                  </p>
                  <p style={{ fontSize: 11, color: C.sageMid, marginTop: 2 }}>
                    ORPHA:2570 · Rare inborn error of metabolism
                  </p>
                </div>
                <Btn variant="outline" size="sm" style={{ marginBottom: 22 }}>
                  Change diagnosis
                </Btn>
                <Divider />
                <SectionLabel>Notes</SectionLabel>
                <textarea
                  rows={4}
                  defaultValue="Confirmed by genetic testing in 2021. Currently on enzyme replacement therapy."
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: `1px solid ${C.linen}`,
                    borderRadius: 8,
                    fontSize: 13,
                    color: C.soil,
                    resize: "vertical",
                    lineHeight: 1.65,
                    outline: "none",
                  }}
                />
              </>
            )}

            {tab === "priorities" && (
              <>
                <SectionLabel>Matching weights</SectionLabel>
                {[
                  { key: "alignment", label: "Symptom alignment", icon: "🎯" },
                  { key: "status", label: "Recruitment status", icon: "✅" },
                  { key: "distance", label: "Distance to site", icon: "📍" },
                  { key: "phase", label: "Trial phase", icon: "🔬" },
                ].map((w, i, arr) => (
                  <div
                    key={w.key}
                    style={{ marginBottom: i < arr.length - 1 ? 18 : 0 }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 6,
                      }}
                    >
                      <span style={{ fontSize: 13, color: C.soil }}>
                        {w.icon} {w.label}
                      </span>
                      <span
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color:
                            weights[w.key] >= 70
                              ? C.sage
                              : C.clay,
                        }}
                      >
                        {weights[w.key]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={weights[w.key]}
                      onChange={(e) =>
                        setW(w.key, +e.target.value)
                      }
                      style={{
                        width: "100%",
                        accentColor:
                          weights[w.key] >= 70
                            ? C.sage
                            : C.clay,
                      }}
                    />
                    {i < arr.length - 1 && <Divider />}
                  </div>
                ))}
              </>
            )}

            {tab === "account" && (
              <>
                <SectionLabel>Change password</SectionLabel>
                {["Current password", "New password", "Confirm new password"].map(
                  (l) => (
                    <div key={l} style={{ marginBottom: 14 }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: 12,
                          fontWeight: 500,
                          color: C.bark,
                          marginBottom: 5,
                        }}
                      >
                        {l}
                      </label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          border: `1px solid ${C.linen}`,
                          borderRadius: 7,
                          fontSize: 13,
                          color: C.soil,
                          outline: "none",
                        }}
                      />
                    </div>
                  )
                )}
                <Divider />
                <SectionLabel>Notifications</SectionLabel>
                {[
                  "Trial status changes",
                  "New matches for my profile",
                  "Deadline reminders",
                ].map((n) => (
                  <div
                    key={n}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <span style={{ fontSize: 13, color: C.bark }}>{n}</span>
                    <div
                      style={{
                        width: 36,
                        height: 20,
                        borderRadius: 10,
                        background: C.sage,
                        display: "flex",
                        alignItems: "center",
                        padding: "2px",
                        cursor: "pointer",
                      }}
                    >
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: "50%",
                          background: "#fff",
                          marginLeft: "auto",
                        }}
                      />
                    </div>
                  </div>
                ))}
                <Divider />
                <SectionLabel style={{ color: "#B5563A" }}>
                  Danger zone
                </SectionLabel>
                <Btn variant="ghost" size="sm" style={{ color: "#B5563A" }}>
                  Delete account
                </Btn>
              </>
            )}

            <Divider margin="22px 0 18px" />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <Btn variant="ghost" size="sm">
                Cancel
              </Btn>
              <Btn variant="primary" size="sm" onClick={handleSave}>
                Save changes
              </Btn>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
