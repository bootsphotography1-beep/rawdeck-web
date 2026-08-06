interface Props {
  onImport: () => void;
  visible: boolean;
}

/**
 * Drop zone — mirrors DropZoneView.swift. Empty state with a large
 * drop target and a button.
 */
export function DropZone({ onImport, visible }: Props) {
  if (!visible) return null;
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        // The real app would recurse-import here. Browser security blocks
        // the raw FileSystemDirectoryEntry path API from being useful here.
        onImport();
      }}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 5,
        background: "var(--rd-surface-overlay)",
        backdropFilter: "blur(8px)",
        display: "grid",
        placeItems: "center",
      }}
    >
      <div
        style={{
          width: "min(560px, 80%)",
          padding: "var(--rd-s-12) var(--rd-s-8)",
          border: "2px dashed var(--rd-hairline-strong)",
          borderRadius: "var(--rd-radius-lg)",
          background: "var(--rd-surface-raised)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            margin: "0 auto var(--rd-s-5)",
            borderRadius: "50%",
            background: "var(--rd-accent-primary-dim)",
            display: "grid",
            placeItems: "center",
            color: "var(--rd-accent-primary)",
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5-5 5 5M12 5v12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2
          style={{
            margin: 0,
            fontSize: 18,
            fontWeight: 600,
            color: "var(--rd-text-primary)",
            letterSpacing: "-0.01em",
          }}
        >
          Drop a folder of RAW photos
        </h2>
        <p
          style={{
            margin: "var(--rd-s-2) auto var(--rd-s-5)",
            maxWidth: 380,
            color: "var(--rd-text-secondary)",
            fontSize: 13,
            lineHeight: 1.5,
          }}
        >
          Or click below to browse. Supported on macOS: CR3, CR2, ARW, SR2, NEF, NRW, RAF, DNG, ORF, RW2, PEF, 3FR.
        </p>
        <button
          onClick={onImport}
          style={{
            background: "var(--rd-accent-primary)",
            color: "var(--rd-surface-base)",
            border: "1px solid var(--rd-accent-primary)",
            borderRadius: "var(--rd-radius-md)",
            padding: "8px 18px",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Choose folder
        </button>
        <p
          style={{
            margin: "var(--rd-s-5) 0 0",
            color: "var(--rd-text-tertiary)",
            fontSize: 11,
            fontFamily: "var(--rd-font-mono)",
            letterSpacing: "0.04em",
          }}
        >
          Web demo uses 25 bundled samples · Mac version reads the actual folder
        </p>
      </div>
    </div>
  );
}