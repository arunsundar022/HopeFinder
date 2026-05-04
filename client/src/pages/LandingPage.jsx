import { useState } from "react";
import { useNavigate } from "react-router-dom";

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
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Lora:ital,wght@0,500;0,600;1,500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100%; min-height: 100vh; background: ${C.white}; }
  body { font-family: 'Inter', sans-serif; color: ${C.soil}; -webkit-font-smoothing: antialiased; }
  button { font-family: inherit; cursor: pointer; }
`;

const Btn = ({ variant = "primary", size = "md", children, onClick, style }) => {
  const [hov, setHov] = useState(false);
  const variants = {
    primary: { bg: C.clay, color: "#fff", border: C.clay, hovBg: "#025d8f" },
    dark:    { bg: C.soil, color: "#fff", border: C.soil, hovBg: "#1e2d3d" },
    outline: { bg: "transparent", color: C.soil, border: C.linen, hovBg: C.bg },
    white:   { bg: "#fff", color: C.soil, border: "#fff", hovBg: "#f0f4f8" },
  };
  const v = variants[variant];
  const pad = size === "lg" ? "14px 32px" : size === "sm" ? "8px 18px" : "11px 22px";
  const fs = size === "lg" ? 15 : size === "sm" ? 12 : 13;
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "inline-flex", alignItems: "center", gap: 7,
        padding: pad, fontSize: fs, fontWeight: 500, borderRadius: 8,
        background: hov ? v.hovBg : v.bg, color: v.color,
        border: `1px solid ${v.border}`,
        transition: "background 0.15s",
        ...style,
      }}
    >
      {children}
    </button>
  );
};

const HOW_STEPS = [
  { icon: "👤", step: "01", title: "Build your profile", desc: "Enter your rare disease diagnosis, location, biometrics, and medical history through our guided 4-step wizard." },
  { icon: "⚖️", step: "02", title: "Set your priorities", desc: "Use sliders to weight what matters most — trial phase, proximity, symptom alignment, or recruitment status." },
  { icon: "🎯", step: "03", title: "Get your Hope Score", desc: "Our TOPSIS algorithm ranks every active trial by how well it matches your unique profile. No jargon, no Boolean queries." },
];

const STATS = [
  { value: "200+", label: "Trials analysed per search" },
  { value: "4", label: "TOPSIS criteria weighted" },
  { value: "100%", label: "Profile-personalised results" },
];

const FEATURES = [
  { icon: "🔬", title: "TOPSIS Matching", desc: "Multi-attribute decision algorithm ranks trials by your exact profile — not generic keyword matching." },
  { icon: "📍", title: "Distance-aware", desc: "Trials closest to your city are prioritised when distance matters to you." },
  { icon: "🔔", title: "Live notifications", desc: "Get alerted when new trials matching your condition enter recruitment." },
  { icon: "📄", title: "PDF export", desc: "Download a personalised trial report to share with your medical team." },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <>
      <style>{FONTS}</style>
      <div style={{ width: "100%", minHeight: "100vh", background: C.white }}>

        {/* ── Navbar ── */}
        <header style={{
          width: "100%", background: C.soil, height: 60,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "0 48px", position: "sticky", top: 0, zIndex: 100,
        }}>
          <span style={{ fontFamily: "'Lora', serif", fontSize: 20, color: "#fff" }}>
            Hope<span style={{ color: C.sageMid }}>Finder</span>
          </span>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn variant="outline" size="sm"
              style={{ color: "rgba(255,255,255,0.8)", borderColor: "rgba(255,255,255,0.2)", background: "transparent" }}
              onClick={() => navigate("/auth?tab=login")}
            >
              Log in
            </Btn>
            <Btn variant="white" size="sm" onClick={() => navigate("/auth?tab=register")}>
              Register free
            </Btn>
          </div>
        </header>

        {/* ── Hero ── */}
        <section style={{
          width: "100%", background: C.white,
          padding: "96px 48px 80px", borderBottom: `1px solid ${C.linen}`,
        }}>
          <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
            <span style={{
              display: "inline-block", marginBottom: 18,
              background: C.cream, color: C.clay, border: `1px solid #BAE6FD`,
              borderRadius: 999, fontSize: 12, fontWeight: 600,
              padding: "4px 14px", letterSpacing: "0.05em",
            }}>
              Powered by the TOPSIS algorithm
            </span>
            <h1 style={{
              fontFamily: "'Lora', serif", fontSize: 52, fontWeight: 600,
              color: C.soil, lineHeight: 1.12, marginBottom: 22,
            }}>
              Clinical trials,<br />
              <em style={{ color: C.clay, fontStyle: "italic" }}>matched to you</em>
            </h1>
            <p style={{
              fontSize: 17, color: C.bark, lineHeight: 1.75, marginBottom: 40, maxWidth: 520, margin: "0 auto 40px",
            }}>
              HopeFinder helps rare disease patients discover relevant clinical trials — ranked by your diagnosis, location, and personal priorities. No jargon. No Boolean queries.
            </p>
            <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
              <Btn variant="dark" size="lg" onClick={() => navigate("/auth?tab=register")}>
                Get started — it's free →
              </Btn>
              <Btn variant="outline" size="lg" onClick={() => navigate("/auth?tab=login")}>
                Sign in
              </Btn>
            </div>
          </div>
        </section>

        {/* ── Stats strip ── */}
        <section style={{
          width: "100%", background: C.soil,
          padding: "36px 48px", borderBottom: `1px solid rgba(255,255,255,0.08)`,
        }}>
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
            gap: 0, maxWidth: 720, margin: "0 auto",
          }}>
            {STATS.map((s, i) => (
              <div key={s.label} style={{
                textAlign: "center", padding: "0 32px",
                borderRight: i < STATS.length - 1 ? "1px solid rgba(255,255,255,0.1)" : "none",
              }}>
                <p style={{ fontFamily: "'Lora', serif", fontSize: 36, fontWeight: 600, color: "#fff", marginBottom: 4 }}>
                  {s.value}
                </p>
                <p style={{ fontSize: 13, color: "rgba(255,255,255,0.5)", fontWeight: 400 }}>{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it works ── */}
        <section style={{ width: "100%", background: C.bg, padding: "80px 48px", borderBottom: `1px solid ${C.linen}` }}>
          <div style={{ maxWidth: 960, margin: "0 auto" }}>
            <p style={{
              fontSize: 11, fontWeight: 700, letterSpacing: "0.12em",
              textTransform: "uppercase", color: C.clay, textAlign: "center", marginBottom: 10,
            }}>
              How it works
            </p>
            <h2 style={{
              fontFamily: "'Lora', serif", fontSize: 32, color: C.soil,
              textAlign: "center", marginBottom: 52,
            }}>
              Three steps to your match
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
              {HOW_STEPS.map((s) => (
                <div key={s.title} style={{
                  background: C.white, border: `1px solid ${C.linen}`,
                  borderRadius: 14, padding: "32px 28px",
                  boxShadow: "0 1px 4px rgba(15,23,42,0.05)",
                }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12,
                    background: C.cream, display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: 22, marginBottom: 18,
                  }}>
                    {s.icon}
                  </div>
                  <p style={{ fontSize: 10, fontWeight: 700, color: C.clay, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
                    Step {s.step}
                  </p>
                  <h3 style={{ fontFamily: "'Lora', serif", fontSize: 18, color: C.soil, marginBottom: 10 }}>
                    {s.title}
                  </h3>
                  <p style={{ fontSize: 13, color: C.bark, lineHeight: 1.75 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section style={{ width: "100%", background: C.white, padding: "80px 48px", borderBottom: `1px solid ${C.linen}` }}>
          <div style={{ maxWidth: 960, margin: "0 auto" }}>
            <p style={{
              fontSize: 11, fontWeight: 700, letterSpacing: "0.12em",
              textTransform: "uppercase", color: C.clay, textAlign: "center", marginBottom: 10,
            }}>
              Features
            </p>
            <h2 style={{
              fontFamily: "'Lora', serif", fontSize: 32, color: C.soil,
              textAlign: "center", marginBottom: 52,
            }}>
              Built for patients, not researchers
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 20 }}>
              {FEATURES.map((f) => (
                <div key={f.title} style={{
                  display: "flex", gap: 18, padding: "24px 26px",
                  border: `1px solid ${C.linen}`, borderRadius: 12,
                  background: C.bg,
                }}>
                  <div style={{
                    width: 44, height: 44, flexShrink: 0, borderRadius: 10,
                    background: C.cream, display: "flex", alignItems: "center",
                    justifyContent: "center", fontSize: 20,
                  }}>
                    {f.icon}
                  </div>
                  <div>
                    <h4 style={{ fontSize: 14, fontWeight: 600, color: C.soil, marginBottom: 6 }}>{f.title}</h4>
                    <p style={{ fontSize: 13, color: C.bark, lineHeight: 1.7 }}>{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section style={{
          width: "100%", background: C.soil,
          padding: "80px 48px", textAlign: "center",
        }}>
          <h2 style={{
            fontFamily: "'Lora', serif", fontSize: 36, fontWeight: 600,
            color: "#fff", marginBottom: 16,
          }}>
            Ready to find your match?
          </h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.6)", marginBottom: 36, maxWidth: 440, margin: "0 auto 36px" }}>
            Create a free account and see which trials match your profile in under 2 minutes.
          </p>
          <Btn variant="white" size="lg" onClick={() => navigate("/auth?tab=register")}>
            Start for free →
          </Btn>
        </section>

        {/* ── Footer ── */}
        <footer style={{
          width: "100%", background: "#070E1A",
          padding: "24px 48px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <span style={{ fontFamily: "'Lora', serif", fontSize: 16, color: "rgba(255,255,255,0.4)" }}>
            Hope<span style={{ color: C.sageMid }}>Finder</span>
          </span>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.25)" }}>
            Clinical Trial Matching Platform · MSc Project · 2026
          </p>
        </footer>

      </div>
    </>
  );
}
