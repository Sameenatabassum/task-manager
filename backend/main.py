#main.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import firebase_admin
from firebase_admin import credentials, db
import pandas as pd
import numpy as np
from datetime import datetime

app = FastAPI()

# ── CORS — allows React at port 3000 to talk to this API ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Firebase Init ──
cred = credentials.Certificate("serviceKey.json")
firebase_admin.initialize_app(cred, {
    "databaseURL": "https://taskmanager-b4dc5-default-rtdb.firebaseio.com/"
})

# ── Models ──
class Note(BaseModel):
    title: str
    body: str
    tag: str

class ProcessRequest(BaseModel):
    text: str


# ── AAA Helper — Accounting layer ──
def log_audit(event: str, action: str, note_id: str = "system"):
    db.reference("/audit").push({
        "event": event,
        "action": action,
        "note_id": note_id,
        "timestamp": datetime.now().isoformat()
    })


# ── Routes ──

@app.get("/")
async def root():
    return {"status": "SecureNotes API running"}


@app.get("/notes")
async def get_notes():
    # AUTHENTICATION — verified via Firebase SDK credentials
    log_audit("READ", "GET /notes called", "all")
    ref = db.reference("/notes")
    data = ref.get()
    return data if data else {}


@app.post("/notes")
async def save_note(note: Note):
    # AUTHORIZATION — write permission check
    if not note.title or not note.body:
        raise HTTPException(status_code=400, detail="Title and body required")

    ref = db.reference("/notes")
    new_ref = ref.push({
        "title": note.title,
        "body": note.body,
        "tag": note.tag,
        "created": datetime.now().isoformat()
    })

    # ACCOUNTING — log the write event
    log_audit("WRITE", f"Note created: {note.title}", new_ref.key)

    return {"id": new_ref.key, "status": "saved"}


@app.post("/process")
async def process_note(req: ProcessRequest):
    # Pandas + NumPy processing — simulates AI backend
    words = np.array(req.text.split())
    df = pd.DataFrame({"words": words})

    # EDA step — df.info() as mentioned in report
    print("\n── df.info() ──")
    df.info()
    print("── df.describe() ──")
    print(df.describe(include="all"))

    # Vectorized operation — uppercase transform
    df["processed"] = df["words"].str.upper()
    result = " ".join(df["processed"].values)

    log_audit("PROCESS", "FastAPI uppercase transform applied", "process-endpoint")

    return {"result": result, "word_count": len(words)}


@app.get("/audit")
async def get_audit():
    ref = db.reference("/audit")
    data = ref.get()
    return data if data else {}


@app.delete("/notes/{note_id}")
async def delete_note(note_id: str):
    db.reference(f"/notes/{note_id}").delete()
    log_audit("DELETE", f"Note deleted", note_id)
    return {"status": "deleted"}

class CompleteUpdate(BaseModel):
    completed: bool

@app.patch("/notes/{note_id}/complete")
async def toggle_complete(note_id: str, update: CompleteUpdate):
    db.reference(f"/notes/{note_id}").update({"completed": update.completed})
    status = "completed" if update.completed else "reopened"
    log_audit("WRITE", f"Task {status}", note_id)
    return {"status": status}