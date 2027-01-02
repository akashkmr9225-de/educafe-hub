"use client";
import { useEffect, useRef, useState } from "react";
import { isGoogleAuthConfigured, getGoogleSession, startGoogleSignIn, completeGoogleSignInFromHash, clearGoogleSession } from "./runtime/supabase-auth";

type Student = { serial: string; name: string; father: string; cls: string; section: string; done: boolean; uploaded: boolean; photo?: string };
// Old saved sessions have no father field — restore them with father blank, never crash or lose data.
const normSession = (s: Session): Session => ({ ...s, students: (s.students || []).map(st => ({ ...st, father: st.father || "" })) });
type Session = { id: string; name: string; created: number; updated: number; autoDownload: boolean; students: Student[] };
const DB = "educafe-photo-tracker";
function idb(): Promise<IDBDatabase> { return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore("sessions", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function dbAll(): Promise<Session[]> { const db = await idb(); return new Promise((res, rej) => { const q = db.transaction("sessions").objectStore("sessions").getAll(); q.onsuccess = () => res((q.result as Session[]).map(normSession).sort((a, b) => b.updated - a.updated)); q.onerror = () => rej(q.error); }); }
async function dbPut(s: Session) { const db = await idb(); return new Promise<void>((res, rej) => { const q = db.transaction("sessions", "readwrite").objectStore("sessions").put(s); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); }
async function dbDel(id: string) { const db = await idb(); return new Promise<void>((res, rej) => { const q = db.transaction("sessions", "readwrite").objectStore("sessions").delete(id); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); }
const clean = (s: string) => s.trim().replace(/[^\w\- ]+/g, "").replace(/\s+/g, "_") || "Student";
// Keep Serial_Name.jpg; only when another student would get the same file name, add father's name (safely cleaned) so same-name students never overwrite each other.
const fileName = (st: Student, all?: Student[]) => { const base = `${clean(st.serial)}_${clean(st.name)}`; const clash = !!all?.some(o => o !== st && `${clean(o.serial)}_${clean(o.name)}` === base); return clash ? `${base}_${st.father ? clean(st.father) : clean(`${st.cls} ${st.section}`)}.jpg` : `${base}.jpg`; };
function download(blob: Blob, name: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function dataUrlBlob(u: string) { const [h, b] = u.split(","); const mime = /:(.*?);/.exec(h)?.[1] || "image/jpeg"; const bin = atob(b); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return new Blob([arr], { type: mime }); }
// Minimal ZIP (store, no compression) — no new dependency
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf: Uint8Array) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
async function makeZip(files: { name: string; blob: Blob }[]) {
  const enc = new TextEncoder(); const chunks: BlobPart[] = []; const central: BlobPart[] = []; let offset = 0;
  for (const f of files) { const data = new Uint8Array(await f.blob.arrayBuffer()); const name = enc.encode(f.name); const crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0x800, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true);
    chunks.push(h.buffer, name, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(10, 0x800, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
    central.push(c.buffer, name); offset += 30 + name.length + data.length; }
  const cdSize = central.reduce((a, c) => a + (c as ArrayBuffer).byteLength || (c as Uint8Array).length, 0);
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, end.buffer], { type: "application/zip" });
}
async function sheetDownload(rows: Record<string, string>[], name: string) {
  try { const XLSX = await import("xlsx"); const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Students"); XLSX.writeFile(wb, name); }
  catch { const keys = Object.keys(rows[0] || {}); const csv = [keys.join(","), ...rows.map(r => keys.map(k => `"${String(r[k] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n"); download(new Blob([csv], { type: "text/csv" }), name.replace(/\.xlsx$/, ".csv")); }
}

export function StudentPhotoTrackerTool() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [cur, setCur] = useState<Session | null>(null);
  const [q, setQ] = useState(""); const [filter, setFilter] = useState<"all" | "missing" | "done">("all");
  const [sel, setSel] = useState<number | null>(null); const [pending, setPending] = useState("");
  const [msg, setMsg] = useState(""); const [google, setGoogle] = useState<{ name: string; email: string } | null>(null);
  const [webcam, setWebcam] = useState(false);
  const [ratio, setRatio] = useState<"passport" | "square" | "full">("passport");
  const [zoom, setZoom] = useState(1);
  const camRef = useRef<HTMLInputElement>(null); const galRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null); const streamRef = useRef<MediaStream | null>(null);
  const googleReady = isGoogleAuthConfigured();
  useEffect(() => { dbAll().then(setSessions).catch(() => setMsg("Storage not available in this browser.")); setGoogle(getGoogleSession()); completeGoogleSignInFromHash().then(s => { if (s) setGoogle(s); }); }, []);
  const save = async (s: Session) => { s.updated = Date.now(); setCur({ ...s }); await dbPut(s); setSessions(await dbAll()); };
  const done = cur?.students.filter(s => s.done).length || 0; const total = cur?.students.length || 0;

  async function template() { await sheetDownload([{ "Serial Number": "1", "Student Name": "Example Student", "Father's Name": "Example Father", Class: "10", Section: "A" }, { "Serial Number": "2", "Student Name": "", "Father's Name": "", Class: "", Section: "" }], "Student-Photo-Template.xlsx"); }
  async function uploadList(f: File) {
    const XLSX = await import("xlsx"); const wb = XLSX.read(await f.arrayBuffer()); const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]], { defval: "" });
    const pick = (r: Record<string, unknown>, keys: string[], idx: number) => { for (const x of keys) { const k = Object.keys(r).find(k => k.toLowerCase().includes(x)); if (k) return String(r[k] ?? "").trim(); } return String(Object.values(r)[idx] ?? "").trim(); };
    const students = rows.map((r, i) => ({ serial: pick(r, ["serial"], 0) || String(i + 1), name: pick(r, ["student name", "student", "name"], 1), father: pick(r, ["father"], -1), cls: pick(r, ["class"], 3), section: pick(r, ["section", "sec"], 4), done: false, uploaded: false })).filter(s => s.name);
    if (!students.length) { setMsg("No students found. Use the template: Serial Number, Student Name, Father's Name, Class, Section."); return; }
    const name = `${students[0].cls ? "Class " + students[0].cls : "Students"}${students[0].section ? " " + students[0].section : ""} — ${new Date().toLocaleDateString("en-IN")}`;
    const s: Session = { id: crypto.randomUUID(), name, created: Date.now(), updated: Date.now(), autoDownload: true, students };
    await save(s); setMsg(`${students.length} students loaded and saved on this device. Absent students stay Missing — reopen any day and Continue.`);
  }
  function onPhoto(f?: File) { if (!f) return; const img = new Image(); img.onload = () => { const c = document.createElement("canvas"); const scale = Math.min(1, 1200 / Math.max(img.width, img.height)); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale); c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height); setPending(c.toDataURL("image/jpeg", 0.88)); URL.revokeObjectURL(img.src); }; img.src = URL.createObjectURL(f); }
  function cropPhoto(u: string): Promise<string> { return new Promise(res => { if (ratio === "full" && zoom === 1) return res(u); const img = new Image(); img.onload = () => { const target = ratio === "passport" ? 35 / 45 : 1; let w = img.width / zoom, h = w / target; if (h > img.height / zoom) { h = img.height / zoom; w = h * target; } const c = document.createElement("canvas"); c.width = 700; c.height = Math.round(700 / target); c.getContext("2d")!.drawImage(img, (img.width - w) / 2, Math.max(0, img.height * 0.02), w, h, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.9)); }; img.src = u; }); }
  async function approve() { if (!cur || sel === null || !pending) return; const cropped = await cropPhoto(pending); const s = { ...cur, students: cur.students.map((st, i) => i === sel ? { ...st, done: true, photo: cropped } : st) }; await save(s); if (s.autoDownload) download(dataUrlBlob(cropped), fileName(s.students[sel], s.students)); setPending(""); setMsg(`Saved: ${fileName(s.students[sel], s.students)} — Photo Done.`); const next = s.students.findIndex((st, i) => i > sel && !st.done); setSel(next >= 0 ? next : null); }
  async function startWebcam() { try { streamRef.current = await navigator.mediaDevices.getUserMedia({ video: true }); setWebcam(true); setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = streamRef.current; }, 50); } catch { setMsg("Webcam not available — use Camera or Choose from Gallery."); } }
  function snapWebcam() { const v = videoRef.current; if (!v) return; const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d")!.drawImage(v, 0, 0); setPending(c.toDataURL("image/jpeg", 0.88)); streamRef.current?.getTracks().forEach(t => t.stop()); setWebcam(false); }
  const rows = (list: Student[]) => list.map(st => ({ "Serial Number": st.serial, "Student Name": st.name, "Father's Name": st.father || "", Class: st.cls, Section: st.section, "Photo Done": st.done ? "Yes" : "Missing", "CBSE Uploaded": st.uploaded ? "Yes" : "No", "File Name": st.done ? fileName(st, cur?.students) : "" }));
  const btn: React.CSSProperties = { minHeight: 52, padding: "12px 18px", borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: "pointer" };

  return (<section className="card" id="student-photo-tracker" style={{ padding: 20 }}>
    <h2 style={{ marginTop: 0 }}>📷 Tool 16 — Student Photo Tracker <span className="hi-only">/ छात्र फ़ोटो ट्रैकर</span></h2>
    <p style={{ fontSize: 16 }}>Excel list → tap student → Camera or Gallery → Approve. Photo auto-saves and renames <b>Serial_Name.jpg</b>. Absent today? Reopen tomorrow and <b>Continue</b> — nothing is lost.</p>
    <div style={{ border: "1px solid var(--line)", borderRadius: 14, padding: 14, margin: "12px 0", background: "var(--surface2)" }}>
      {google ? <p style={{ margin: 0 }}>✅ Signed in with Google as <b>{google.name}</b> ({google.email}) <button className="btn ghost small" onClick={() => { clearGoogleSession(); setGoogle(null); }}>Sign out</button><br /><small>Records are saved on this device. Cloud sync will activate with the school account backend.</small></p>
      : googleReady ? <><button className="btn" style={btn} onClick={() => startGoogleSignIn()}>Continue with Google</button><p style={{ margin: "8px 0 0" }}><small>Official Google sign-in. Tools stay free without login.</small></p></>
      : <p style={{ margin: 0 }}><b>Official Google / email / phone login:</b> setup pending — school account backend (Supabase) not yet activated, so no fake login is shown. <b>Saved on this phone/laptop</b> until cloud login is activated. Use Export Backup to move to another device.</p>}
    </div>
    {msg && <p className="msg" role="status" style={{ fontSize: 16 }}>{msg}</p>}
    {!cur && <>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn" style={{ ...btn, background: "var(--saffron-deep)", color: "var(--saffron-deep-ink)" }} onClick={template}>⬇ Download Excel Template</button>
        <label className="btn" style={{ ...btn, display: "inline-flex", alignItems: "center" }}>⬆ Upload Student Excel<input type="file" accept=".xlsx,.xls,.csv" hidden onChange={e => e.target.files?.[0] && uploadList(e.target.files[0])} /></label>
        <label className="btn ghost" style={{ ...btn, display: "inline-flex", alignItems: "center" }}>Import Backup<input type="file" accept=".json" hidden onChange={async e => { const f = e.target.files?.[0]; if (!f) return; const s = normSession(JSON.parse(await f.text()) as Session); s.id = crypto.randomUUID(); await save(s); }} /></label>
      </div>
      <p><small>Template columns only: Serial Number, Student Name, Father's Name, Class, Section (Section optional). Father's Name helps tell same-name students apart.</small></p>
      {sessions.length > 0 && <><h3>Saved on this device — Continue any day</h3>{sessions.map(s => <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", border: "1px solid var(--line)", borderRadius: 14, padding: 14, marginBottom: 10 }}>
        <div><b>{s.name}</b><br /><small>{s.students.filter(x => x.done).length}/{s.students.length} done · {s.students.filter(x => !x.done).length} missing · {new Date(s.updated).toLocaleString("en-IN")}</small></div>
        <div style={{ display: "flex", gap: 8 }}><button className="btn" style={btn} onClick={() => setCur(s)}>▶ Continue</button>
        <button className="btn ghost" style={btn} onClick={async () => { if (confirm("Delete this saved list and its photos from this device?")) { await dbDel(s.id); setSessions(await dbAll()); } }}>Delete</button></div></div>)}</>}
    </>}
    {cur && <>
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}><h3 style={{ margin: 0 }}>{cur.name}</h3><button className="btn ghost" style={btn} onClick={() => { setCur(null); setSel(null); }}>← All saved lists</button></div>
      <p style={{ fontSize: 20, fontWeight: 800 }}>{done}/{total} done · {total - done} missing</p>
      <div style={{ height: 14, background: "var(--surface2)", borderRadius: 99, overflow: "hidden" }}><div style={{ height: "100%", width: `${total ? done * 100 / total : 0}%`, background: "var(--good)" }} /></div>
      <label style={{ display: "flex", gap: 10, alignItems: "center", margin: "14px 0", fontSize: 16 }}><input type="checkbox" checked={cur.autoDownload} onChange={e => save({ ...cur, autoDownload: e.target.checked })} /> Auto-download renamed photo to Downloads</label>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <button className="btn" style={btn} onClick={async () => download(await makeZip(cur.students.filter(s => s.done && s.photo).map(s => ({ name: fileName(s, cur.students), blob: dataUrlBlob(s.photo!) }))), "Student-Photos-Renamed.zip")}>⬇ Renamed Photos ZIP</button>
        <button className="btn ghost" style={btn} onClick={() => sheetDownload(rows(cur.students), "Photo-Tracker.xlsx")}>Tracker Excel</button>
        <button className="btn ghost" style={btn} onClick={() => sheetDownload(rows(cur.students.filter(s => !s.done)), "Missing-Students.xlsx")}>Missing List</button>
        <button className="btn ghost" style={btn} onClick={() => download(new Blob([JSON.stringify(cur)], { type: "application/json" }), "Photo-Tracker-Backup.json")}>Export Backup</button>
      </div>
      <input aria-label="Search student" placeholder="Search name, father name, serial, class…" value={q} onChange={e => setQ(e.target.value)} style={{ width: "100%", minHeight: 52, fontSize: 16, padding: "12px 14px", borderRadius: 14, marginBottom: 10 }} />
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>{(["all", "missing", "done"] as const).map(f => <button key={f} className={`chip ${filter === f ? "active" : ""}`} style={{ minHeight: 48, padding: "10px 18px", fontSize: 16 }} onClick={() => setFilter(f)}>{f === "all" ? "All" : f === "missing" ? "🔴 Missing" : "✅ Done"}</button>)}</div>
      {cur.students.map((st, i) => ({ st, i })).filter(({ st }) => (filter === "all" || (filter === "done") === st.done) && `${st.serial} ${st.name} ${st.father || ""} ${st.cls} ${st.section}`.toLowerCase().includes(q.toLowerCase())).map(({ st, i }) =>
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", border: "1px solid var(--line)", borderRadius: 16, padding: 12, marginBottom: 10, background: sel === i ? "var(--surface2)" : undefined }}>
          {st.photo ? <img src={st.photo} alt="" width={56} height={56} style={{ objectFit: "cover", borderRadius: 12 }} /> : <span style={{ fontSize: 34 }}>{st.done ? "✅" : "🔴"}</span>}
          <button onClick={() => { setSel(i); setPending(""); }} style={{ flex: "1 1 140px", minWidth: 0, overflowWrap: "anywhere", textAlign: "left", background: "none", border: 0, cursor: "pointer", color: "inherit", minHeight: 52 }}>
            <b style={{ fontSize: 17 }}>{st.serial}. {st.name}</b><br /><small>{st.father ? `Father: ${st.father} · ` : ""}{st.cls && `Class ${st.cls}`}{st.section && `-${st.section}`} · {st.done ? `Done · ${fileName(st, cur.students)}` : "Missing"}</small></button>
          <label style={{ fontSize: 14, flex: "none" }}><input type="checkbox" checked={st.uploaded} onChange={e => save({ ...cur, students: cur.students.map((x, j) => j === i ? { ...x, uploaded: e.target.checked } : x) })} /> CBSE Uploaded</label>
          <button aria-label={`Photo for ${st.name}`} className="btn" style={{ ...btn, minWidth: 62, fontSize: 24 }} onClick={() => { setSel(i); setPending(""); }}>📷</button>
        </div>)}
      {sel !== null && cur.students[sel] && <div style={{ border: "2px solid var(--accent)", borderRadius: 18, padding: 16, marginTop: 16 }}>
        <h3 style={{ marginTop: 0 }}>{cur.students[sel].serial}. {cur.students[sel].name}</h3>
        <p style={{ marginTop: -8 }}><small>{cur.students[sel].father ? `Father's Name: ${cur.students[sel].father}` : "Father's Name: —"}{cur.students[sel].cls ? ` · Class ${cur.students[sel].cls}` : ""}{cur.students[sel].section ? `-${cur.students[sel].section}` : ""}</small></p>
        <input ref={camRef} type="file" accept="image/*" capture="environment" hidden onChange={e => onPhoto(e.target.files?.[0])} />
        <input ref={galRef} type="file" accept="image/*" hidden onChange={e => onPhoto(e.target.files?.[0])} />
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn" style={btn} onClick={() => camRef.current?.click()}>📷 Camera</button>
          <button className="btn" style={btn} onClick={() => galRef.current?.click()}>🖼 Choose from Gallery</button>
          <button className="btn ghost" style={btn} onClick={startWebcam}>💻 Laptop Webcam</button>
        </div>
        {webcam && <div style={{ marginTop: 12 }}><video ref={videoRef} autoPlay playsInline style={{ width: "100%", maxWidth: 480, borderRadius: 14 }} /><br /><button className="btn" style={btn} onClick={snapWebcam}>Click Photo</button></div>}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14, alignItems: "center" }}><b>Photo frame:</b>{(["passport", "square", "full"] as const).map(r => <button key={r} className={`chip ${ratio === r ? "active" : ""}`} style={{ minHeight: 48, padding: "10px 16px", fontSize: 16 }} onClick={() => setRatio(r)}>{r === "passport" ? "Passport 35×45 (above chest)" : r === "square" ? "Square" : "Full"}</button>)}<label>Zoom <input type="range" min={1} max={2} step={0.1} value={zoom} onChange={e => setZoom(Number(e.target.value))} /></label></div>
        <p><small>Guide: face in top half, shoulders at bottom line — below chest is cropped out automatically on Approve.</small></p>
        {(pending || cur.students[sel].photo) && <div style={{ marginTop: 14 }}><div style={{ position: "relative", width: 220, maxWidth: "100%", aspectRatio: ratio === "passport" ? "35/45" : ratio === "square" ? "1/1" : "auto", overflow: "hidden", borderRadius: 16, border: "3px solid var(--accent)" }}><img src={pending || cur.students[sel].photo} alt="Student preview" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", transform: `scale(${zoom})` }} /><div aria-hidden style={{ position: "absolute", inset: "8% 18% 38% 18%", border: "2px dashed #fff", borderRadius: "50%", pointerEvents: "none" }} /><div aria-hidden style={{ position: "absolute", left: "8%", right: "8%", bottom: "12%", borderTop: "2px dashed #fff", pointerEvents: "none" }} /></div>
          <p>{pending ? "Check photo, then Approve." : `Saved as ${fileName(cur.students[sel], cur.students)}`}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {pending && <button className="btn" style={{ ...btn, background: "var(--good)", color: "var(--good-ink)" }} onClick={approve}>✅ Approve / Save</button>}
            {cur.students[sel].done && <button className="btn ghost" style={btn} onClick={async () => { if (confirm("Remove this photo? Student will become Missing.")) await save({ ...cur, students: cur.students.map((x, j) => j === sel ? { ...x, done: false, photo: undefined } : x) }); }}>Remove Photo</button>}
          </div></div>}
      </div>}
    </>}
    <p><small>🔒 Photos stay in this browser on this device — nothing is uploaded to a server. Clearing browser data can delete saved lists, so keep the ZIP / Backup safe.</small></p>
  </section>);
}
