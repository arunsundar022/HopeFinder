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

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'DM Sans', sans-serif;
  color: ${C.soil};
  background: ${C.white};
  -webkit-font-smoothing: antialiased;
}

input, button {
  font-family: 'DM Sans', sans-serif;
}
`;

const Badge = ({ variant = "phase", children }) => {
  const map = {
    phase: { bg: C.cream, color: C.bark, border: C.linen },
    match: { bg: C.sageLight, color: C.sage, border: C.sageBorder },
    recruiting: { bg: C.amberLight, color: C.amber, border: C.amberBorder },
  };

  const v = map[variant];

  return (
    <span
      style={{
        display: "inline-block",
        padding: "3px 10px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 500,
        background: v.bg,
        color: v.color,
        border: `0.5px solid ${v.border}`,
      }}
    >
      {children}
    </span>
  );
};

const Btn = ({
  variant = "primary",
  size = "md",
  style,
  children,
  onClick,
}) => {
  const [hov, setHov] = useState(false);

  const map = {
    primary: { bg: C.soil, color: "#fff", border: C.soil },
    sage: { bg: C.sage, color: "#fff", border: C.sage },
    outline: { bg: C.white, color: C.soil, border: C.linen },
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
        padding:
          size === "sm"
            ? "7px 16px"
            : size === "lg"
            ? "13px 28px"
            : "10px 20px",
        fontSize: size === "lg" ? 15 : 13,
        fontWeight: 500,
        borderRadius: 8,
        background: v.bg,
        color: v.color,
        border: `1px solid ${v.border}`,
        cursor: "pointer",
        opacity: hov ? 0.82 : 1,
        transition: "opacity 0.15s",
        ...style,
      }}
    >
      {children}
    </button>
  );
};

const HOW_STEPS = [
  {
    icon: "👤",
    title: "Create your profile",
    desc: "Enter your diagnosis (Orphacode), location, and biometrics.",
  },
  {
    icon: "⚖️",
    title: "Set your priorities",
    desc: "Weight trial phase, distance, and recruitment status.",
  },
  {
    icon: "🎯",
    title: "Get ranked matches",
    desc: "TOPSIS ranks trials and returns your Hope Score.",
  },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <>
      <style>{FONTS}</style>

      {/* Navbar */}
      <header
        style={{
          background: C.white,
          borderBottom: `1px solid ${C.linen}`,
          padding: "0 48px",
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: "'Lora', serif",
            fontSize: 20,
            color: C.soil,
          }}
        >
          Hope<span style={{ color: C.sage }}>Finder</span>
        </span>

        <div style={{ display: "flex", gap: 10 }}>
          <Btn
            variant="ghost"
            size="sm"
            onClick={() => navigate("/auth?tab=login")}
          >
            Log in
          </Btn>

          <Btn
            variant="primary"
            size="sm"
            onClick={() => navigate("/auth?tab=register")}
          >
            Register
          </Btn>
        </div>
      </header>

      {/* Hero */}
      <section
        style={{
          background: C.white,
          padding: "80px 24px 72px",
          textAlign: "center",
          borderBottom: `1px solid ${C.linen}`,
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <h1
            style={{
              fontFamily: "'Lora', serif",
              fontSize: 48,
              fontWeight: 500,
              color: C.soil,
              lineHeight: 1.15,
              marginBottom: 20,
            }}
          >
            Find clinical trials
            <br />
            <em style={{ color: C.sage }}>matched to you</em>
          </h1>

          <p
            style={{
              fontSize: 16,
              color: C.bark,
              lineHeight: 1.75,
              marginBottom: 36,
              maxWidth: 480,
              margin: "0 auto 36px",
            }}
          >
            HopeFinder uses a TOPSIS algorithm to rank clinical trials by your
            diagnosis, location, and personal priorities.
          </p>

          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
            }}
          >
            <Btn
              variant="primary"
              size="lg"
              onClick={() => navigate("/auth?tab=register")}
            >
              Get started free
            </Btn>

            <Btn variant="outline" size="lg">
              Learn more
            </Btn>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        style={{
          padding: "72px 24px",
          background: C.bg,
          borderBottom: `1px solid ${C.linen}`,
        }}
      >
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <p
            style={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: C.clay,
              textAlign: "center",
              marginBottom: 10,
            }}
          >
            How it works
          </p>

          <h2
            style={{
              fontFamily: "'Lora', serif",
              fontSize: 28,
              color: C.soil,
              textAlign: "center",
              marginBottom: 44,
            }}
          >
            Three steps to your match
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 20,
            }}
          >
            {HOW_STEPS.map((s, i) => (
              <div
                key={s.title}
                style={{
                  background: C.white,
                  border: `1px solid ${C.linen}`,
                  borderRadius: 12,
                  padding: "28px 24px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: C.cream,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    margin: "0 auto 14px",
                  }}
                >
                  {s.icon}
                </div>

                <p
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: C.clay,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    marginBottom: 8,
                  }}
                >
                  Step {i + 1}
                </p>

                <h3
                  style={{
                    fontFamily: "'Lora', serif",
                    fontSize: 17,
                    color: C.soil,
                    marginBottom: 8,
                  }}
                >
                  {s.title}
                </h3>

                <p
                  style={{
                    fontSize: 13,
                    color: C.bark,
                    lineHeight: 1.7,
                  }}
                >
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          background: C.soil,
          padding: "28px 48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: "'Lora', serif",
            fontSize: 16,
            color: "rgba(255,255,255,0.5)",
          }}
        >
          HopeFinder
        </span>

        <p
          style={{
            fontSize: 12,
            color: "rgba(255,255,255,0.3)",
          }}
        >
          Clinical Trial Matching Platform · Assignment Project · 2026
        </p>
      </footer>
    </>
  );
}