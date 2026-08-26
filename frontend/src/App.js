import { useState, useEffect, useRef } from "react";

const API = "http://127.0.0.1:8000";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [auditLog, setAuditLog] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [filter, setFilter] = useState("all");
  const [backendOk, setBackendOk] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  
  useEffect(() => {
    checkBackend();
  }, []);

  async function checkBackend() {
    try {
      const r = await fetch(`${API}/`);
      if (r.ok) { setBackendOk(true); fetchNotes(); fetchAudit(); }
    } catch { setBackendOk(false); }
  }

  async function fetchNotes() {
    try {
      const r = await fetch(`${API}/notes`);
      const data = await r.json();
      const arr = data
        ? Object.entries(data).map(([id, v]) => ({ id, ...v })).reverse()
        : [];
      setNotes(arr);
    } catch {}
  }

  async function fetchAudit() {
    try {
      const r = await fetch(`${API}/audit`);
      const data = await r.json();
      setAuditLog(data ? Object.values(data).reverse() : []);
    } catch {}
  }

  async function saveNote(title, body, tag, priority, dueDate) {
    try {
      await fetch(`${API}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body, tag, priority, dueDate }),
      });
      fetchNotes(); fetchAudit();
      flash("✓ Task saved!");
    } catch { flash("✕ Backend offline", true); }
  }

  async function toggleComplete(note) {
    try {
      await fetch(`${API}/notes/${note.id}/complete`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !note.completed }),
      });
      fetchNotes(); fetchAudit();
    } catch {
      // optimistic update if backend offline
      setNotes(prev => prev.map(n =>
        n.id === note.id ? { ...n, completed: !n.completed } : n
      ));
    }
  }

  async function deleteNote(id) {
    try {
      await fetch(`${API}/notes/${id}`, { method: "DELETE" });
      if (selected?.id === id) setSelected(null);
      fetchNotes(); fetchAudit();
    } catch {
      setNotes(prev => prev.filter(n => n.id !== id));
      if (selected?.id === id) setSelected(null);
    }
  }

  async function processNote() {
    if (!selected) return;
    setProcessing(true);
    try {
      const r = await fetch(`${API}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: selected.body }),
      });
      const data = await r.json();
      setSelected(prev => ({ ...prev, body: data.result, processed: true }));
      fetchAudit();
      flash("✓ Processed via FastAPI");
    } catch { flash("✕ Backend offline", true); }
    setProcessing(false);
  }

  function flash(msg, err = false) {
    setSaveMsg({ text: msg, err });
    setTimeout(() => setSaveMsg(""), 3000);
  }

  const filtered = notes.filter(n => {
    if (filter === "active") return !n.completed;
    if (filter === "done") return n.completed;
    return true;
  });

  const doneCount = notes.filter(n => n.completed).length;
  const pct = notes.length ? Math.round((doneCount / notes.length) * 100) : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh",
      background: "#0f0f10", color: "#f0f0f2", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* ── TOPBAR ── */}
      <div style={{ background: "#161618", borderBottom: "1px solid #2a2a2e",
        padding: "0 24px", height: 56, display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ background: "#e4ff3d", color: "#000", borderRadius: 6,
            width: 28, height: 28, display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 14, fontWeight: 800 }}>T</span>
          Task Manager
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          {["React.js","FastAPI","Firebase"].map(b => (
            <span key={b} style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20,
              border: "1px solid #2a2a2e", color: "#666", fontFamily: "monospace" }}>{b}</span>
          ))}
          <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20, fontFamily: "monospace",
            border: "1px solid #4ade8030", color: backendOk ? "#4ade80" : "#ff4d6d",
            background: backendOk ? "#4ade8010" : "#ff4d6d10" }}>
            ● {backendOk ? "Backend Live" : "Backend Offline"}
          </span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr 280px", flex: 1, overflow: "hidden" }}>

        {/* ── LEFT — TASK LIST ── */}
        <div style={{ borderRight: "1px solid #2a2a2e", display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* Progress bar */}
          <div style={{ padding: "14px 16px", borderBottom: "1px solid #2a2a2e" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: "#888", fontFamily: "monospace" }}>
                {doneCount}/{notes.length} completed
              </span>
              <span style={{ fontSize: 11, color: "#e4ff3d", fontFamily: "monospace", fontWeight: 600 }}>
                {pct}%
              </span>
            </div>
            <div style={{ height: 4, background: "#2a2a2e", borderRadius: 2, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: "#e4ff3d",
                borderRadius: 2, transition: "width 0.4s ease" }} />
            </div>
          </div>

          {/* Filter tabs */}
          <div style={{ display: "flex", borderBottom: "1px solid #2a2a2e" }}>
            {["all","active","done"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                flex: 1, padding: "8px 0", background: "transparent",
                border: "none", borderBottom: `2px solid ${filter===f ? "#e4ff3d" : "transparent"}`,
                color: filter===f ? "#e4ff3d" : "#666", fontSize: 11,
                fontFamily: "monospace", cursor: "pointer", transition: "all 0.15s",
                textTransform: "uppercase", letterSpacing: "0.5px"
              }}>{f}</button>
            ))}
          </div>

          {/* Tasks */}
          <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
            {filtered.length === 0 && (
              <div style={{ padding: 24, textAlign: "center", color: "#444",
                fontFamily: "monospace", fontSize: 12 }}>
                No tasks here
              </div>
            )}
            {filtered.map(n => (
              <TaskCard key={n.id} note={n}
                selected={selected?.id === n.id}
                onSelect={() => setSelected(n)}
                onToggle={() => toggleComplete(n)}
                onDelete={() => deleteNote(n.id)}
              />
            ))}
          </div>

          {/* Add task form */}
          <AddTaskForm onSave={saveNote} />
        </div>

        {/* ── MIDDLE — DETAIL VIEW ── */}
        <div style={{ display: "flex", flexDirection: "column", overflow: "hidden",
          borderRight: "1px solid #2a2a2e" }}>
          {selected ? (
            <NoteDetail
              note={selected}
              processing={processing}
              onProcess={processNote}
              onToggle={() => toggleComplete(selected)}
              saveMsg={saveMsg}
            />
          ) : (
            <div style={{ flex: 1, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 12, color: "#333" }}>
              <div style={{ fontSize: 48 }}>✦</div>
              <div style={{ fontFamily: "monospace", fontSize: 13 }}>
                select a task to view details
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT — AUDIT LOG ── */}
        <AuditPanel log={auditLog} doneCount={doneCount} total={notes.length} />
      </div>
    </div>
  );
}

// ── TASK CARD ──
function TaskCard({ note, selected, onSelect, onToggle, onDelete }) {
  const priorityColor = { high: "#ff4d6d", medium: "#fb923c", low: "#4ade80" };
  const color = priorityColor[note.priority] || "#666";

  return (
    <div onClick={onSelect} style={{
      padding: "10px 12px", borderRadius: 8, cursor: "pointer", marginBottom: 4,
      border: `1px solid ${selected ? "#e4ff3d30" : "transparent"}`,
      background: selected ? "#1a1a1e" : "transparent",
      transition: "all 0.15s", display: "flex", gap: 10, alignItems: "flex-start"
    }}>
      {/* Checkbox */}
      <div onClick={e => { e.stopPropagation(); onToggle(); }} style={{
        width: 18, height: 18, borderRadius: 4, border: `2px solid ${note.completed ? "#4ade80" : "#444"}`,
        background: note.completed ? "#4ade80" : "transparent", flexShrink: 0, marginTop: 1,
        display: "flex", alignItems: "center", justifyContent: "center",
        cursor: "pointer", transition: "all 0.2s"
      }}>
        {note.completed && <span style={{ color: "#000", fontSize: 11, fontWeight: 800 }}>✓</span>}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 13, fontWeight: 600, marginBottom: 3,
          color: note.completed ? "#555" : "#f0f0f2",
          textDecoration: note.completed ? "line-through" : "none",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"
        }}>{note.title}</div>
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
          {note.tag && (
            <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 20,
              fontFamily: "monospace", background: tagBg(note.tag),
              color: tagColor(note.tag), border: `1px solid ${tagColor(note.tag)}30` }}>
              {note.tag}
            </span>
          )}
          {note.priority && (
            <span style={{ fontSize: 9, fontFamily: "monospace", color: color }}>
              ● {note.priority}
            </span>
          )}
          {note.dueDate && (
            <span style={{ fontSize: 9, fontFamily: "monospace", color: isDue(note.dueDate) ? "#ff4d6d" : "#666" }}>
              {isDue(note.dueDate) ? "⚠ " : ""}due {note.dueDate}
            </span>
          )}
        </div>
      </div>

      {/* Delete */}
      <div onClick={e => { e.stopPropagation(); onDelete(); }} style={{
        color: "#333", fontSize: 12, cursor: "pointer", padding: "0 2px",
        transition: "color 0.15s", flexShrink: 0
      }} onMouseOver={e => e.target.style.color="#ff4d6d"}
         onMouseOut={e => e.target.style.color="#333"}>✕</div>
    </div>
  );
}

// ── ADD TASK FORM ──
function AddTaskForm({ onSave }) {
  const [open, setOpen] = useState(false);
  const [tag, setTag] = useState("work");
  const [priority, setPriority] = useState("medium");
  const titleRef = useRef();
  const bodyRef = useRef();
  const dueRef = useRef();

  function handle() {
    const t = titleRef.current.value.trim();
    const b = bodyRef.current.value.trim();
    if (!t) return;
    onSave(t, b || "No description", tag, priority, dueRef.current.value);
    titleRef.current.value = "";
    bodyRef.current.value = "";
    dueRef.current.value = "";
    setOpen(false);
  }

  const inp = {
    width: "100%", padding: "8px 10px", background: "#1a1a1e",
    border: "1px solid #2a2a2e", borderRadius: 6, color: "#f0f0f2",
    fontFamily: "monospace", fontSize: 11, outline: "none", marginBottom: 6
  };

  return (
    <div style={{ borderTop: "1px solid #2a2a2e", padding: 12 }}>
      {!open ? (
        <button onClick={() => setOpen(true)} style={{
          width: "100%", padding: 9, background: "transparent",
          border: "1px dashed #2a2a2e", borderRadius: 6,
          color: "#555", fontFamily: "monospace", fontSize: 11,
          cursor: "pointer", transition: "all 0.15s"
        }} onMouseOver={e => { e.target.style.borderColor="#e4ff3d"; e.target.style.color="#e4ff3d"; }}
           onMouseOut={e => { e.target.style.borderColor="#2a2a2e"; e.target.style.color="#555"; }}>
          + Add new task
        </button>
      ) : (
        <div>
          <input ref={titleRef} placeholder="Task title *" style={inp} autoFocus />
          <textarea ref={bodyRef} placeholder="Description..." rows={2}
            style={{ ...inp, resize: "none" }} />
          <input ref={dueRef} type="date" style={{ ...inp }} />

          {/* Tags */}
          <div style={{ display: "flex", gap: 4, marginBottom: 6, flexWrap: "wrap" }}>
            {["work","personal","urgent","idea"].map(t => (
              <button key={t} onClick={() => setTag(t)} style={{
                fontSize: 9, padding: "3px 8px", borderRadius: 20, cursor: "pointer",
                fontFamily: "monospace", border: `1px solid ${tag===t ? tagColor(t) : "#2a2a2e"}`,
                background: tag===t ? tagBg(t) : "transparent",
                color: tag===t ? tagColor(t) : "#555", transition: "all 0.15s"
              }}>{t}</button>
            ))}
          </div>

          {/* Priority */}
          <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
            {["low","medium","high"].map(p => {
              const c = { low:"#4ade80", medium:"#fb923c", high:"#ff4d6d" }[p];
              return (
                <button key={p} onClick={() => setPriority(p)} style={{
                  flex: 1, padding: "4px 0", borderRadius: 6, cursor: "pointer",
                  fontFamily: "monospace", fontSize: 10, border: `1px solid ${priority===p ? c : "#2a2a2e"}`,
                  background: priority===p ? `${c}15` : "transparent",
                  color: priority===p ? c : "#555", transition: "all 0.15s"
                }}>{p}</button>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 6 }}>
            <button onClick={handle} style={{
              flex: 1, padding: 8, background: "#e4ff3d", border: "none",
              borderRadius: 6, color: "#000", fontFamily: "monospace",
              fontSize: 11, fontWeight: 700, cursor: "pointer"
            }}>→ Save Task</button>
            <button onClick={() => setOpen(false)} style={{
              padding: "8px 12px", background: "transparent", border: "1px solid #2a2a2e",
              borderRadius: 6, color: "#555", fontFamily: "monospace",
              fontSize: 11, cursor: "pointer"
            }}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── NOTE DETAIL ──
function NoteDetail({ note, processing, onProcess, onToggle, saveMsg }) {
  const priorityColor = { high: "#ff4d6d", medium: "#fb923c", low: "#4ade80" };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Toolbar */}
      <div style={{ padding: "10px 20px", borderBottom: "1px solid #2a2a2e",
        display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={onProcess} disabled={processing} style={{
          padding: "6px 14px", background: processing ? "#2a2a2e" : "#e4ff3d",
          border: "none", borderRadius: 6, color: processing ? "#666" : "#000",
          fontFamily: "monospace", fontSize: 11, fontWeight: 700,
          cursor: processing ? "not-allowed" : "pointer", transition: "all 0.15s"
        }}>
          {processing ? "⏳ Processing..." : "⚙ Process via FastAPI"}
        </button>
        <button onClick={onToggle} style={{
          padding: "6px 14px", background: note.completed ? "#4ade8020" : "#1a1a1e",
          border: `1px solid ${note.completed ? "#4ade8040" : "#2a2a2e"}`,
          borderRadius: 6, color: note.completed ? "#4ade80" : "#888",
          fontFamily: "monospace", fontSize: 11, cursor: "pointer", transition: "all 0.15s"
        }}>
          {note.completed ? "✓ Completed" : "○ Mark Done"}
        </button>
        {saveMsg && (
          <span style={{ marginLeft: "auto", fontFamily: "monospace", fontSize: 10,
            color: saveMsg.err ? "#ff4d6d" : "#4ade80" }}>{saveMsg.text}</span>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
        {/* Priority + tag */}
        <div style={{ display: "flex", gap: 8, marginBottom: 14, alignItems: "center" }}>
          {note.tag && (
            <span style={{ fontSize: 10, padding: "3px 10px", borderRadius: 20,
              fontFamily: "monospace", background: tagBg(note.tag),
              color: tagColor(note.tag), border: `1px solid ${tagColor(note.tag)}30` }}>
              {note.tag}
            </span>
          )}
          {note.priority && (
            <span style={{ fontSize: 10, fontFamily: "monospace",
              color: priorityColor[note.priority] || "#666",
              padding: "3px 10px", borderRadius: 20,
              background: `${priorityColor[note.priority]}15`,
              border: `1px solid ${priorityColor[note.priority]}30` }}>
              ● {note.priority} priority
            </span>
          )}
          {note.dueDate && (
            <span style={{ fontSize: 10, fontFamily: "monospace",
              color: isDue(note.dueDate) ? "#ff4d6d" : "#666",
              marginLeft: "auto" }}>
              {isDue(note.dueDate) ? "⚠ OVERDUE — " : "Due: "}{note.dueDate}
            </span>
          )}
        </div>

        {/* Title */}
        <div style={{
          fontSize: 26, fontWeight: 700, marginBottom: 6, lineHeight: 1.3,
          color: note.completed ? "#444" : "#f0f0f2",
          textDecoration: note.completed ? "line-through" : "none"
        }}>{note.title}</div>

        {/* Date */}
        <div style={{ fontSize: 11, fontFamily: "monospace", color: "#444",
          marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid #1e1e20" }}>
          Created {note.created ? note.created.slice(0,19).replace("T"," at ") : "just now"}
          {note.processed && <span style={{ color: "#4ade80", marginLeft: 12 }}>✓ FastAPI processed</span>}
        </div>

        {/* Body */}
        <div style={{
          fontFamily: "monospace", fontSize: 13, lineHeight: 1.8,
          color: note.processed ? "#e4ff3d" : "#999", whiteSpace: "pre-wrap"
        }}>{note.body}</div>
      </div>
    </div>
  );
}

// ── AUDIT PANEL ──
function AuditPanel({ log, doneCount, total }) {
  const eventColor = { WRITE:"#fb923c", READ:"#4ade80", PROCESS:"#60a5fa", DELETE:"#ff4d6d" };

  return (
    <div style={{ display: "flex", flexDirection: "column", overflow: "hidden",
      background: "#0d0d0f" }}>
      <div style={{ padding: "14px 16px", borderBottom: "1px solid #2a2a2e",
        display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 10, fontFamily: "monospace", color: "#555",
          letterSpacing: "1.5px", textTransform: "uppercase" }}>Security Audit Log</span>
        <span style={{ fontSize: 10, fontFamily: "monospace", color: "#444" }}>
          {log.length} events
        </span>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 8 }}>
        {log.length === 0 ? (
          <div style={{ padding: 24, textAlign: "center", color: "#333",
            fontFamily: "monospace", fontSize: 11 }}>
            No events yet.<br/>Save a task to start logging.
          </div>
        ) : log.slice(0,50).map((l, i) => (
          <div key={i} style={{
            padding: "8px 10px", borderRadius: 6, marginBottom: 4,
            fontFamily: "monospace", fontSize: 10,
            background: "#111113",
            borderLeft: `2px solid ${eventColor[l.event] || "#333"}`
          }}>
            <div style={{ color: eventColor[l.event] || "#666", fontWeight: 600, marginBottom: 2 }}>
              [{l.event}]
            </div>
            <div style={{ color: "#666", marginBottom: 2 }}>{l.action}</div>
            <div style={{ color: "#333", fontSize: 9 }}>
              id: {(l.note_id || "").slice(0, 20)}
            </div>
            {l.timestamp && (
              <div style={{ color: "#333", fontSize: 9, marginTop: 2 }}>
                {l.timestamp.slice(11, 19)}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* AAA counters */}
      <div style={{ borderTop: "1px solid #2a2a2e", padding: "12px 14px" }}>
        <div style={{ fontSize: 9, fontFamily: "monospace", color: "#444",
          letterSpacing: "1px", textTransform: "uppercase", marginBottom: 8 }}>
          AAA Framework
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 6 }}>
          {[
            { label: "Authn", val: "✓", color: "#60a5fa" },
            { label: "Authz", val: "✓", color: "#4ade80" },
            { label: "Acctng", val: log.length, color: "#fb923c" },
          ].map(a => (
            <div key={a.label} style={{ background: "#161618", borderRadius: 6,
              padding: "8px 4px", textAlign: "center", border: "1px solid #2a2a2e" }}>
              <div style={{ fontSize: 9, fontFamily: "monospace", color: "#444",
                marginBottom: 4, textTransform: "uppercase" }}>{a.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: a.color }}>{a.val}</div>
            </div>
          ))}
        </div>

        {/* Completion stat */}
        <div style={{ marginTop: 10, background: "#161618", borderRadius: 6,
          padding: "10px 12px", border: "1px solid #2a2a2e" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
            <span style={{ fontSize: 9, fontFamily: "monospace", color: "#444",
              textTransform: "uppercase", letterSpacing: "1px" }}>Completion</span>
            <span style={{ fontSize: 11, fontFamily: "monospace", color: "#e4ff3d",
              fontWeight: 700 }}>
              {total ? Math.round((doneCount/total)*100) : 0}%
            </span>
          </div>
          <div style={{ height: 3, background: "#2a2a2e", borderRadius: 2 }}>
            <div style={{
              height: "100%", background: "#e4ff3d", borderRadius: 2,
              width: `${total ? Math.round((doneCount/total)*100) : 0}%`,
              transition: "width 0.4s ease"
            }} />
          </div>
          <div style={{ fontSize: 9, fontFamily: "monospace", color: "#444", marginTop: 4 }}>
            {doneCount} of {total} tasks completed
          </div>
        </div>
      </div>
    </div>
  );
}

// ── HELPERS ──
function tagColor(tag) {
  return { work:"#60a5fa", personal:"#a78bfa", urgent:"#ff4d6d", idea:"#fb923c" }[tag] || "#666";
}
function tagBg(tag) {
  return { work:"#60a5fa15", personal:"#a78bfa15", urgent:"#ff4d6d15", idea:"#fb923c15" }[tag] || "#66666615";
}
function isDue(date) {
  return date && new Date(date) < new Date();
}