import { useRef } from "react";

export default function NotesList({ notes, selected, onSelect, onSave }) {
  const titleRef = useRef();
  const bodyRef = useRef();
  const tagRef = useRef();

  function handleSave() {
    const title = titleRef.current.value.trim();
    const body = bodyRef.current.value.trim();
    const tag = tagRef.current.value;
    if (!title || !body) return alert("Title and body required");
    onSave(title, body, tag);
    titleRef.current.value = "";
    bodyRef.current.value = "";
  }

  const inputStyle = {
    width: "100%",
    padding: "7px 10px",
    background: "#1c2030",
    border: "1px solid #2a2f45",
    borderRadius: 5,
    color: "#e8eaf0",
    fontSize: 12,
    fontFamily: "monospace",
    marginBottom: 6,
    outline: "none"
  };

  return (
    <div style={{
      borderRight: "1px solid #2a2f45",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden"
    }}>
      <div style={{
        padding: "12px 16px",
        borderBottom: "1px solid #2a2f45",
        fontSize: 11,
        fontFamily: "monospace",
        color: "#6b7280"
      }}>
        NOTES — {notes.length}
      </div>

      {/* Notes list */}
      <div style={{ flex: 1, overflowY: "auto", padding: 8 }}>
        {notes.length === 0 && (
          <div style={{ color: "#6b7280", fontSize: 12, padding: 12, textAlign: "center" }}>
            No notes yet. Create one below.
          </div>
        )}
        {notes.map(n => (
          <div
            key={n.id}
            onClick={() => onSelect(n)}
            style={{
              padding: "10px 12px",
              borderRadius: 6,
              cursor: "pointer",
              marginBottom: 4,
              border: `1px solid ${selected?.id === n.id ? "#4f8ef7" : "transparent"}`,
              background: selected?.id === n.id ? "#1c2030" : "transparent",
              transition: "all 0.15s"
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 3 }}>{n.title}</div>
            <div style={{ fontSize: 10, fontFamily: "monospace", color: "#6b7280" }}>{n.tag}</div>
          </div>
        ))}
      </div>

      {/* New note form */}
      <div style={{ padding: 12, borderTop: "1px solid #2a2f45" }}>
        <input ref={titleRef} placeholder="Title..." style={inputStyle} />
        <textarea ref={bodyRef} placeholder="Body..." rows={3}
          style={{ ...inputStyle, resize: "none" }} />
        <select ref={tagRef} style={{ ...inputStyle, marginBottom: 8 }}>
          <option value="work">work</option>
          <option value="personal">personal</option>
          <option value="urgent">urgent</option>
        </select>
        <button onClick={handleSave} style={{
          width: "100%", padding: 8,
          background: "#4f8ef7", border: "none",
          borderRadius: 5, color: "#fff",
          cursor: "pointer", fontSize: 12,
          fontFamily: "monospace"
        }}>
          → Save to Firebase
        </button>
      </div>
    </div>
  );
}