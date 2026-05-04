const C = {
  linen: "#EDE5D8",
  cream: "#F5F0E8",
  bg: "#FAFAF8",
};

export function SkeletonText({ width = "100%", height = 16, style = {} }) {
  return (
    <div
      style={{
        width,
        height,
        background: `linear-gradient(90deg, ${C.cream} 25%, ${C.linen} 50%, ${C.cream} 75%)`,
        backgroundSize: "200% 100%",
        borderRadius: 4,
        animation: "skeleton-shimmer 1.5s infinite",
        ...style,
      }}
    />
  );
}

export function SkeletonCard({ height = 120, style = {} }) {
  return (
    <div
      style={{
        height,
        background: `linear-gradient(90deg, ${C.cream} 25%, ${C.linen} 50%, ${C.cream} 75%)`,
        backgroundSize: "200% 100%",
        borderRadius: 12,
        border: `1px solid ${C.linen}`,
        animation: "skeleton-shimmer 1.5s infinite",
        ...style,
      }}
    />
  );
}

export function SkeletonCircle({ size = 52, style = {} }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `linear-gradient(90deg, ${C.cream} 25%, ${C.linen} 50%, ${C.cream} 75%)`,
        backgroundSize: "200% 100%",
        animation: "skeleton-shimmer 1.5s infinite",
        ...style,
      }}
    />
  );
}

export function SkeletonRow({ height = 80, style = {} }) {
  return (
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "center",
        padding: "16px 20px",
        borderBottom: `1px solid ${C.linen}`,
        ...style,
      }}
    >
      <SkeletonCircle size={48} />
      <div style={{ flex: 1 }}>
        <SkeletonText width="60%" height={16} style={{ marginBottom: 8 }} />
        <SkeletonText width="40%" height={12} />
      </div>
    </div>
  );
}

export function SkeletonStyles() {
  return (
    <style>{`
      @keyframes skeleton-shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
  );
}
