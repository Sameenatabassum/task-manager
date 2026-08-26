export default function AuditLog({ log }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{
        padding: "12px 16px",
        borderBottom: "1px solid #2a2f45",
        fontSize: 11, fontFamily: "monospace", color: "#6b7280"
      }}>
        SECURITY AUDIT LOG
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 8 }}>
        {log.length === 0 && (
          <div style={{ color: "#6b7280", fontSize: 11, padding: 12,
            fontFamily: "monospace", textAlign: "center" }}>
            No events yet.<br />Save a note to trigger AAA logging.
          </div>
        )}
        {log.map((entry, i) => (
          <div key={i} style={{
            padding: "8px 10px",
            borderLeft: "3px solid #22c55e",
            background: "#1c2030",
            borderRadius: 5,
            marginBottom: 6,
            fontSize: 10,
            fontFamily: "monospace"
          }}>
            <div style={{ color: "#22c55e", fontWeight: 600 }}>{entry.event}</div>
            <div style={{ color: "#9ca3af", marginTop: 2 }}>{entry.action}</div>
            <div style={{ color: "#6b7280", marginTop: 2 }}>id: {entry.note_id}</div>
          </div>
        ))}
      </div>

      {/* AAA counter */}
      <div style={{
        padding: "12px 16px",
        borderTop: "1px solid #2a2f45",
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 6
      }}>
        {[
          { label: "Auth", val: "✓", color: "#4f8ef7" },
          { label: "Authz", val: "✓", color: "#22c55e" },
          { label: "Acctng", val: log.length, color: "#f59e0b" }
        ].map(a => (
          <div key={a.label} style={{
            background: "#1c2030",
            borderRadius: 6, padding: "8px 4px",
            textAlign: "center",
            border: "1px solid #2a2f45"
          }}>
            <div style={{ fontSize: 9, color: "#6b7280", fontFamily: "monospace", marginBottom: 4 }}>
              {a.label}
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: a.color }}>{a.val}</div>
          </div>
        ))}
      </div>
    </div>
  );
}