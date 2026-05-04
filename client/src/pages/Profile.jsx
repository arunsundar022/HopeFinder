import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, upsertProfile, updateProfileWeights, deleteAccount } from "../api/profileApi";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";
import Navbar from "../components/Navbar";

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
  html, body { height: 100%; }
  body { font-family: 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, textarea, select, button { font-family: 'DM Sans', sans-serif; background: #fff; color: ${C.soil}; }
  input::placeholder, textarea::placeholder { color: #A8A090; }
`;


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
  const { logout, user } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profileData, setProfileData] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    dob: "",
    sex: "Female",
    city: "",
    country: "",
    height: "",
    weight: "",
    units: "metric",
  });
  const [weights, setWeights] = useState({
    distance: 35,
    phase: 30,
    status: 10,
    symptomMatch: 25,
  });
  const [saved, setSaved] = useState(false);
  const [tab, setTab] = useState("personal");
  const [notes, setNotes] = useState("");
  const [notifPrefs, setNotifPrefs] = useState({
    "Trial status changes": true,
    "New matches for my profile": true,
    "Deadline reminders": true,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await getProfile();
        setProfileData(data);
        if (data) {
          setForm({
            name: user?.name || "",
            email: user?.email || "",
            dob: data.biometrics?.dateOfBirth?.split("T")[0] || "",
            sex: data.biometrics?.biologicalSex || "Female",
            city: data.location?.city || "",
            country: data.location?.country || "",
            height: data.biometrics?.heightCm || "",
            weight: data.biometrics?.weightKg || "",
            units: "metric",
          });
          if (data.weights) {
            setWeights({
              distance: Math.round(data.weights.distance * 100),
              phase: Math.round(data.weights.phase * 100),
              status: Math.round(data.weights.status * 100),
              symptomMatch: Math.round(data.weights.symptomMatch * 100),
            });
          }
          if (data.diagnosis?.notes) setNotes(data.diagnosis.notes);
        }
      } catch (err) {
        setError("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setW = (k, v) => setWeights((w) => ({ ...w, [k]: v }));

  const handleSave = async () => {
    try {
      setError("");
      const payload = {
        biometrics: {
          dateOfBirth: form.dob,
          biologicalSex: form.sex,
          weightKg: parseFloat(form.weight),
          heightCm: parseFloat(form.height),
        },
        location: {
          city: form.city,
          country: form.country,
        },
        weights: {
          distance: weights.distance / 100,
          phase: weights.phase / 100,
          status: weights.status / 100,
          symptomMatch: weights.symptomMatch / 100,
        },
        "diagnosis.notes": notes,
      };

      await upsertProfile(payload);
      setSaved(true);
      addToast("Profile saved successfully", "success");
      setTimeout(() => setSaved(false), 2200);
    } catch (err) {
      setError("Failed to save changes");
      addToast("Failed to save changes", "error");
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await deleteAccount();
      addToast("Account deleted successfully", "success");
      logout();
      navigate("/");
    } catch (err) {
      setError("Failed to delete account. Please try again.");
      setShowDeleteConfirm(false);
      addToast("Failed to delete account", "error");
    } finally {
      setDeleting(false);
    }
  };

  const tabs = ["personal", "diagnosis", "priorities", "account"];
  const tabLabels = {
    personal: "Personal details",
    diagnosis: "Diagnosis",
    priorities: "Priorities",
    account: "Account & security",
  };

  return (
    <>
      <style>{FONTS}</style>
      <Navbar active="Profile" />

      <div style={{ display: "flex", flexDirection: "column", minHeight: "calc(100vh - 56px)", background: C.bg }}>
      <div style={{ flex: 1, width: "100%", padding: "36px 48px 72px" }}>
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

        {showDeleteConfirm && (
          <div
            style={{
              background: "#FDF2F2",
              border: "1px solid #F8D7DA",
              borderRadius: 12,
              padding: "20px 24px",
              marginBottom: 20,
            }}
          >
            <p style={{ fontSize: 14, fontWeight: 600, color: "#B5563A", marginBottom: 8 }}>
              Are you sure you want to delete your account?
            </p>
            <p style={{ fontSize: 13, color: C.bark, marginBottom: 16 }}>
              This action cannot be undone. All your data will be permanently removed.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <Btn variant="ghost" size="sm" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </Btn>
              <Btn
                variant="primary"
                size="sm"
                style={{ background: "#B5563A", borderColor: "#B5563A" }}
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Yes, delete my account"}
              </Btn>
            </div>
          </div>
        )}

        {error && (
          <div
            style={{
              background: "#FDF2F2",
              border: "1px solid #F8D7DA",
              borderRadius: 8,
              padding: "10px 14px",
              marginBottom: 16,
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <span>⚠️</span>
            <p style={{ fontSize: 13, color: "#9B1C1C", fontWeight: 500 }}>{error}</p>
          </div>
        )}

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
                {user?.name ? user.name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase() : "??"}
              </div>
              <p style={{ fontSize: 13, fontWeight: 500, color: C.soil }}>{user?.name || ""}</p>
              <p style={{ fontSize: 11, color: C.slate }}>
                {user?.createdAt ? `Member since ${new Date(user.createdAt).getFullYear()}` : "Member"}
              </p>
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
                    { label: "Date of birth", k: "dob", placeholder: "YYYY-MM-DD", type: "date" },
                    { label: "Biological sex", k: "sex", placeholder: "Female" },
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
                        type={f.type || "text"}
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
                    {profileData?.diagnosis?.conditionName || "No diagnosis set"}
                  </p>
                  {profileData?.diagnosis?.orphacode && (
                    <p style={{ fontSize: 11, color: C.sageMid, marginTop: 2 }}>
                      ORPHA:{profileData.diagnosis.orphacode} · Rare inborn error of metabolism
                    </p>
                  )}
                </div>
                <Btn variant="outline" size="sm" style={{ marginBottom: 22 }} onClick={() => navigate("/onboarding2")}>
                  Change diagnosis
                </Btn>
                <Divider />
                <SectionLabel>Notes</SectionLabel>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any notes about your diagnosis..."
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
                  { key: "symptomMatch", label: "Symptom alignment", icon: "🎯" },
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
                {Object.keys(notifPrefs).map((n) => {
                  const on = notifPrefs[n];
                  return (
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
                        onClick={() => setNotifPrefs((p) => ({ ...p, [n]: !p[n] }))}
                        style={{
                          width: 36,
                          height: 20,
                          borderRadius: 10,
                          background: on ? C.sage : C.linen,
                          display: "flex",
                          alignItems: "center",
                          padding: "2px",
                          cursor: "pointer",
                          transition: "background 0.2s",
                        }}
                      >
                        <div
                          style={{
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            background: "#fff",
                            marginLeft: on ? "auto" : 0,
                            transition: "margin 0.2s",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
                <Divider />
                <SectionLabel style={{ color: "#B5563A" }}>
                  Danger zone
                </SectionLabel>
                <Btn
                  variant="ghost"
                  size="sm"
                  style={{ color: "#B5563A" }}
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  Delete account
                </Btn>
              </>
            )}

            <Divider margin="22px 0 18px" />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <Btn variant="ghost" size="sm" onClick={() => navigate(-1)}>
                Cancel
              </Btn>
              <Btn variant="primary" size="sm" onClick={handleSave}>
                Save changes
              </Btn>
            </div>
          </Card>
        </div>
      </div>
      </div>
    </>
  );
}
