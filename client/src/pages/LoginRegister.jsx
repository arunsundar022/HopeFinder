import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const C = {
  soil: "#0F172A", bark: "#334155", clay: "#0369A1",
  linen: "#E2E8F0", cream: "#EFF6FF", bg: "#F8FAFC", white: "#FFFFFF",
  sage: "#065F46", sageMid: "#10B981", sageLight: "#ECFDF5", sageBorder: "#A7F3D0",
  slate: "#64748B", terra: "#991B1B", terraLight: "#FEF2F2", terraBorder: "#FECACA",
};

const FONTS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:ital,wght@0,500;1,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; }
  body { font-family: 'Inter', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, select, button { font-family: inherit; background: #fff; color: ${C.soil}; }
  input::placeholder { color: #94A3B8; }
`;

const Btn = ({ variant = "primary", full, onClick, disabled, children }) => {
  const [hov, setHov] = useState(false);
  const map = {
    primary: { bg: C.soil,  color: "#fff", border: C.soil },
    ghost:   { bg: "transparent", color: C.clay, border: C.linen },
  };
  const v = map[variant];
  return (
    <button onClick={onClick} disabled={disabled}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
        width: full ? "100%" : undefined, padding: "11px 20px", fontSize: 13, fontWeight: 500,
        borderRadius: 8, background: v.bg, color: v.color, border: `1px solid ${v.border}`,
        cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : hov ? 0.85 : 1,
        transition: "opacity 0.15s" }}>
      {children}
    </button>
  );
};

const Field = ({ label, type = "text", placeholder, value, onChange, hint }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: C.bark, marginBottom: 5 }}>{label}</label>
    <input type={type} placeholder={placeholder} value={value} onChange={onChange}
      style={{ width: "100%", padding: "10px 13px", border: `1px solid ${C.linen}`, borderRadius: 8,
        fontSize: 13, color: C.soil, background: C.white, outline: "none" }} />
    {hint && <p style={{ fontSize: 11, color: C.slate, marginTop: 4 }}>{hint}</p>}
  </div>
);

export default function LoginRegister() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, register, loading, error: authError } = useAuth();
  const [tab, setTab] = useState(() => {
    const urlTab = searchParams.get("tab");
    return urlTab === "register" ? "register" : "login";
  });
  const [email, setEmail]     = useState("");
  const [password, setPass]   = useState("");
  const [name, setName]       = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError]     = useState("");

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    const result = await login({ email, password });
    if (result.success) {
      navigate("/dashboard");
    } else {
      setError(result.message || "Unable to sign in. Please try again.");
    }
  };

  const handleRegister = async () => {
    if (!name || !email || !password || !confirm) {
      setError("Please fill in all fields.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    const result = await register({ name, email, password });
    if (result.success) {
      navigate("/onboarding1");
    } else {
      setError(result.message || "Unable to register. Please try again.");
    }
  };

  return (
    <>
      <style>{FONTS}</style>

      {/* Nav */}
      <header style={{ background: C.white, borderBottom: `1px solid ${C.linen}`, padding: "0 48px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: "'Lora', serif", fontSize: 20, color: C.soil }}>
          Hope<span style={{ color: C.sage }}>Finder</span>
        </span>
        <a href="/"><span style={{ fontSize: 13, color: C.slate }}>← Back to home</span></a>
      </header>

      {/* Page */}
      <div style={{ minHeight: "calc(100vh - 60px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px", background: C.bg }}>
        <div style={{ width: "100%", maxWidth: 420 }}>

          {/* Title */}
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <span style={{ fontFamily: "'Lora', serif", fontSize: 26, color: C.soil, display: "block", marginBottom: 6 }}>
              {tab === "login" ? "Welcome back" : "Create an account"}
            </span>
            <p style={{ fontSize: 13, color: C.slate }}>
              {tab === "login" ? "Sign in to view your trial matches." : "Get started — it only takes a few minutes."}
            </p>
          </div>

          {/* Card */}
          <div style={{ background: C.white, border: `1px solid ${C.linen}`, borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 4px rgba(59,46,30,0.07)" }}>

            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: `1px solid ${C.linen}`, background: C.cream }}>
              {["login", "register"].map(t => (
                <button key={t} onClick={() => { setTab(t); setError(""); }}
                  style={{ flex: 1, padding: "13px 0", fontSize: 13, fontWeight: 500, background: "none", border: "none",
                    borderBottom: tab === t ? `2px solid ${C.soil}` : "2px solid transparent",
                    color: tab === t ? C.soil : C.slate, cursor: "pointer" }}>
                  {t === "login" ? "Sign in" : "Register"}
                </button>
              ))}
            </div>

            <div style={{ padding: "28px 28px 24px" }}>
              {/* Error */}
              {(error || authError) && (
                <div style={{ background: C.terraLight, border: `1px solid ${C.terraBorder}`, borderRadius: 8, padding: "10px 14px", marginBottom: 16 }}>
                  <p style={{ fontSize: 13, color: C.terra }}>{error || authError}</p>
                </div>
              )}

              {tab === "login" ? (
                <>
                  <Field label="Email address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
                  <Field label="Password" type="password" placeholder="••••••••" value={password} onChange={e => setPass(e.target.value)} />
                  <div style={{ textAlign: "right", marginBottom: 20, marginTop: -6 }}>
                    <span style={{ fontSize: 12, color: C.clay, cursor: "pointer" }}>Forgot password?</span>
                  </div>
                  <Btn full disabled={loading} onClick={handleLogin}>{loading ? "Signing in…" : "Sign in →"}</Btn>
                  <div style={{ height: "0.5px", background: C.linen, margin: "20px 0" }} />
                  <p style={{ textAlign: "center", fontSize: 13, color: C.slate }}>
                    No account?{" "}
                    <span onClick={() => setTab("register")} style={{ color: C.clay, cursor: "pointer", fontWeight: 500 }}>Create one free</span>
                  </p>
                </>
              ) : (
                <>
                  <Field label="Full name" placeholder="Jane Doe" value={name} onChange={e => setName(e.target.value)} />
                  <Field label="Email address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
                  <Field label="Password" type="password" placeholder="At least 8 characters" value={password} onChange={e => setPass(e.target.value)} />
                  <Field label="Confirm password" type="password" placeholder="••••••••" value={confirm} onChange={e => setConfirm(e.target.value)} />
                  <p style={{ fontSize: 11, color: C.slate, lineHeight: 1.65, marginBottom: 18 }}>
                    By registering you agree to our{" "}
                    <span style={{ color: C.clay }}>Terms of Service</span> and{" "}
                    <span style={{ color: C.clay }}>Privacy Policy</span>.
                  </p>
                  <Btn full disabled={loading} onClick={handleRegister}>{loading ? "Creating account…" : "Create account →"}</Btn>
                  <div style={{ height: "0.5px", background: C.linen, margin: "20px 0" }} />
                  <p style={{ textAlign: "center", fontSize: 13, color: C.slate }}>
                    Already have an account?{" "}
                    <span onClick={() => setTab("login")} style={{ color: C.clay, cursor: "pointer", fontWeight: 500 }}>Sign in</span>
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Trust row */}
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 22 }}>
            {["🔒 Secure & private", "🆓 Free for patients", "🏥 GDPR compliant"].map(t => (
              <span key={t} style={{ fontSize: 11, color: C.slate }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
