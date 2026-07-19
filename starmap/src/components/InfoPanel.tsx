import { useSelectionStore } from "../stores/useSelectionStore";
import { useCameraStore } from "../stores/useCameraStore";
import { AnimatePresence, motion } from "framer-motion";

export default function InfoPanel() {
  const selectedStar = useSelectionStore((s) => s.selectedStar);
  const deselect = useSelectionStore((s) => s.deselect);
  const flyTo = useCameraStore((s) => s.flyTo);

  const handleFlyTo = () => {
    if (selectedStar?.position) {
      flyTo(selectedStar.position);
    }
  };

  return (
    <AnimatePresence>
      {selectedStar && (
        <motion.div
          key="info-panel"
          initial={{ x: 360, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 360, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          style={{
            position: "fixed",
            top: "50%",
            right: "24px",
            transform: "translateY(-50%)",
            width: "300px",
            zIndex: 100,
            pointerEvents: "auto",
          }}
        >
          <div style={panelStyles.container}>
            {/* Header */}
            <div style={panelStyles.header}>
              <div style={panelStyles.headerLeft}>
                {/* Star icon dot */}
                <div
                  style={{
                    ...panelStyles.starDot,
                    background: selectedStar.color || "#FFE070",
                    boxShadow: `0 0 12px ${selectedStar.color || "#FFE070"}`,
                  }}
                />
                <h2 style={panelStyles.title}>{selectedStar.name}</h2>
              </div>
              <button
                onClick={deselect}
                style={panelStyles.closeBtn}
                onMouseEnter={(e) => {
                  (e.target as HTMLElement).style.background =
                    "rgba(255,255,255,0.15)";
                }}
                onMouseLeave={(e) => {
                  (e.target as HTMLElement).style.background =
                    "rgba(255,255,255,0.06)";
                }}
              >
                ✕
              </button>
            </div>

            {/* Classification */}
            {(selectedStar.spectralClass || selectedStar.description) && (
              <div style={panelStyles.classRow}>
                {selectedStar.spectralClass && (
                  <span style={panelStyles.badge}>
                    {selectedStar.spectralClass}
                  </span>
                )}
                {selectedStar.description && (
                  <span style={panelStyles.description}>
                    {selectedStar.description}
                  </span>
                )}
              </div>
            )}

            {/* Divider */}
            <div style={panelStyles.divider} />

            {/* Data rows */}
            <div style={panelStyles.dataSection}>
              <DataRow
                label="Distance from Sun"
                value={
                  selectedStar.distanceFromSun !== undefined
                    ? selectedStar.distanceFromSun === 0
                      ? "0 ly"
                      : `${selectedStar.distanceFromSun.toLocaleString()} ly`
                    : "—"
                }
              />
              <DataRow
                label="Galactic Radius"
                value={
                  selectedStar.galacticRadius !== undefined
                    ? `~${selectedStar.galacticRadius.toLocaleString()} ly`
                    : "—"
                }
              />
              <DataRow
                label="Type"
                value={selectedStar.type === "star" ? "Star" : selectedStar.type}
              />
            </div>

            {/* Fly-to button */}
            <button
              onClick={handleFlyTo}
              style={panelStyles.flyBtn}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.background =
                  "rgba(100, 200, 255, 0.2)";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.background =
                  "rgba(100, 200, 255, 0.08)";
              }}
            >
              <span style={{ marginRight: "6px" }}>⟶</span> Fly to{" "}
              {selectedStar.name}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DataRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={panelStyles.dataRow}>
      <span style={panelStyles.dataLabel}>{label}</span>
      <span style={panelStyles.dataValue}>{value}</span>
    </div>
  );
}

const panelStyles: Record<string, React.CSSProperties> = {
  container: {
    background: "rgba(8, 12, 24, 0.82)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    border: "1px solid rgba(100, 200, 255, 0.12)",
    borderRadius: "14px",
    padding: "24px",
    color: "#e0ecf4",
    fontFamily: "'Inter', 'SF Pro Display', system-ui, sans-serif",
    boxShadow:
      "0 8px 40px rgba(0, 0, 0, 0.5), 0 0 60px rgba(100, 200, 255, 0.04), inset 0 1px 0 rgba(255, 255, 255, 0.04)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "12px",
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  starDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  title: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 600,
    letterSpacing: "0.02em",
    color: "#ffffff",
  },
  closeBtn: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "6px",
    color: "rgba(255,255,255,0.5)",
    cursor: "pointer",
    padding: "4px 8px",
    fontSize: "12px",
    lineHeight: 1,
    transition: "all 0.15s ease",
  },
  classRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "8px",
    flexWrap: "wrap" as const,
  },
  badge: {
    background: "rgba(100, 200, 255, 0.1)",
    border: "1px solid rgba(100, 200, 255, 0.25)",
    borderRadius: "4px",
    padding: "2px 8px",
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.06em",
    color: "#64C8FF",
    fontFamily: "'SF Mono', 'Fira Code', monospace",
  },
  description: {
    fontSize: "12px",
    color: "rgba(200, 215, 230, 0.7)",
  },
  divider: {
    height: "1px",
    background:
      "linear-gradient(90deg, transparent, rgba(100,200,255,0.15), transparent)",
    margin: "14px 0",
  },
  dataSection: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "10px",
  },
  dataRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dataLabel: {
    fontSize: "11px",
    color: "rgba(180, 200, 220, 0.55)",
    letterSpacing: "0.04em",
    textTransform: "uppercase" as const,
    fontWeight: 500,
  },
  dataValue: {
    fontSize: "13px",
    color: "#d0e4f0",
    fontWeight: 500,
    fontFamily: "'SF Mono', 'Fira Code', monospace",
  },
  flyBtn: {
    marginTop: "18px",
    width: "100%",
    padding: "10px",
    background: "rgba(100, 200, 255, 0.08)",
    border: "1px solid rgba(100, 200, 255, 0.2)",
    borderRadius: "8px",
    color: "#64C8FF",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.05em",
    textTransform: "uppercase" as const,
    transition: "all 0.2s ease",
    fontFamily: "'Inter', system-ui, sans-serif",
  },
};
