import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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

const NAV_LINKS = ["Dashboard", "Trials", "Watchlist", "Profile"];

function getInitials(name) {
  if (!name) return "??";
  const parts = name.split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Navbar({ active }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNav = (link) => {
    const routes = {
      Dashboard: "/dashboard",
      Trials: "/trials",
      Watchlist: "/watchlist",
      Profile: "/profile",
    };
    if (routes[link]) navigate(routes[link]);
  };

  const handleProfile = () => {
    setDropdownOpen(false);
    navigate("/profile");
  };

  const handleSignOut = () => {
    setDropdownOpen(false);
    logout();
    navigate("/");
  };

  const initials = getInitials(user?.name);

  return (
    <nav
      style={{
        background: C.soil,
        height: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 36px",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <span style={{ fontFamily: "'Lora', serif", fontSize: 19, color: "#fff" }}>
          Hope<span style={{ color: C.sageMid }}>Finder</span>
        </span>
        <div style={{ display: "flex", gap: 24 }}>
          {NAV_LINKS.map((l) => (
            <span
              key={l}
              onClick={() => handleNav(l)}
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

      {/* Avatar with dropdown */}
      <div ref={dropdownRef} style={{ position: "relative" }}>
        <div
          onClick={() => setDropdownOpen(!dropdownOpen)}
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: C.clay,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            color: "#fff",
            fontWeight: 500,
            cursor: "pointer",
            userSelect: "none",
          }}
        >
          {initials}
        </div>

        {/* Dropdown menu */}
        {dropdownOpen && (
          <div
            style={{
              position: "absolute",
              top: 40,
              right: 0,
              background: C.white,
              border: `1px solid ${C.linen}`,
              borderRadius: 8,
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              minWidth: 140,
              padding: "8px 0",
              zIndex: 200,
            }}
          >
            <button
              onClick={handleProfile}
              style={{
                display: "block",
                width: "100%",
                padding: "10px 16px",
                textAlign: "left",
                fontSize: 13,
                color: C.soil,
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.target.style.background = C.bg)}
              onMouseLeave={(e) => (e.target.style.background = "none")}
            >
              Profile
            </button>
            <div
              style={{
                height: "1px",
                background: C.linen,
                margin: "4px 12px",
              }}
            />
            <button
              onClick={handleSignOut}
              style={{
                display: "block",
                width: "100%",
                padding: "10px 16px",
                textAlign: "left",
                fontSize: 13,
                color: "#B5563A",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
              onMouseEnter={(e) => (e.target.style.background = C.bg)}
              onMouseLeave={(e) => (e.target.style.background = "none")}
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
