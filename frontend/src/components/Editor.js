export default function Editor({ selected, processing, onProcess }) {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      borderRight: "1px solid #2a2f45",
      overflow: "hidden"
    }}>
      <div style={{
        padding: "12px 20px",
        borderBottom: "1px solid #2a2f45",
        display: "flex",
        alignItems: "center",
        gap: 10
      }}>
        <button onClick={onProcess} disabled={processing} style={{
          padding: "6px 14px",
          background: processing ? "#2a2f45" : "#1c2030",
          border: "1px solid #2a2f45",
          borderRadius: 5,
          color: processing ? "#6b7280" : "#e8eaf0",
          cursor: processing ? "not-allowed" : "pointer",
          fontSize: 12,
          fontFamily: "monospace"
        }}>
          {processing ? "⏳ Processing..." : "⚙ Process via FastAPI"}
        </button>
        {processing && (
          <span style={{ fontSize: 11, color: "#6b7280", fontFamily: "monospace" }}>
            calling POST /process...
          </span>
        )}
      </div>

      {selected ? (
        <div style={{ padding: "24px 28px", flex: 1, overflowY: "auto" }}>
          <div style={{
            fontSize: 11, fontFamily: "monospace",
            color: "#4f8ef7", marginBottom: 8
          }}>
            {selected.tag?.toUpperCase()}
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 16 }}>
            {selected.title}
          </div>
          <pre style={{
            fontSize: 13, lineHeight: 1.8,
            whiteSpace: "pre-wrap",
            color: "#c9d1e0",
            fontFamily: "monospace"
          }}>
            {selected.body}
          </pre>
        </div>
      ) : (
        <div style={{
          flex: 1, display: "flex",
          alignItems: "center", justifyContent: "center",
          color: "#6b7280", fontSize: 13, fontFamily: "monospace"
        }}>
          ← select a note or create one
        </div>
      )}
    </div>
  );
}