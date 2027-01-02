"use client";
import { useEffect, useRef, useState } from "react";
import { getGoogleSession } from "./runtime/supabase-auth";
import { AuthModal } from "./AuthModal";
import { syncTrackerSessionDetailed, fetchTrackerCloudSessionsDetailed, deleteTrackerCloudSession, trackerExpiry, daysLeft, TRACKER_KEEP_DAYS } from "./runtime/tracker-cloud";

type PhotoSync = "synced" | "pending" | "failed";
type Student = { serial: string; name: string; father: string; cls: string; section: string; done: boolean; uploaded: boolean; photo?: string; sync?: PhotoSync; photoSize?: number };
// Old saved sessions have no father field — restore them with father blank, never crash or lose data.
const normSession = (s: Session): Session => ({ ...s, students: (s.students || []).map(st => ({ ...st, father: st.father || "", sync: st.done && st.photo ? (st.sync || "pending") : st.sync })) });
type Session = { id: string; name: string; created: number; updated: number; expires?: number; lastSynced?: number; autoDownload: boolean; students: Student[] };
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
// Full internet sync helpers (Sir, 2 Jan 2027): retry queue + last-synced
// time survive page close in localStorage; local lists stay rescuable.
const QUEUE_KEY = "educafe-tracker-sync-queue"; const LAST_SYNC_KEY = "educafe-tracker-last-synced";
const loadQueue = (): string[] => { try { const q = JSON.parse(window.localStorage.getItem(QUEUE_KEY) || "[]") as unknown; return Array.isArray(q) ? [...new Set(q.filter(x => typeof x === "string"))] : []; } catch { return []; } };
const fmtDateTime = (ts?: number) => ts ? new Date(ts).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }) : "Not synced yet";
const fmtSize = (bytes: number) => bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
const sessionBytes = (s: Session) => s.students.reduce((a, st) => a + (st.photoSize || (st.photo ? Math.round(((st.photo.split(",")[1]?.length || 0) * 3) / 4) : 0)), 0);
const photoSyncLabel = (st: Student) => !st.done || !st.photo ? "No photo yet" : st.sync === "synced" ? "☁ Synced" : st.sync === "failed" ? "⚠ Sync failed — will retry" : "⏳ Pending sync";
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
  const [clsSel, setClsSel] = useState("all"); const [secSel, setSecSel] = useState("all");
  const [sel, setSel] = useState<number | null>(null); const [pending, setPending] = useState("");
  const [msg, setMsg] = useState(""); const [cloudMsg, setCloudMsg] = useState(""); const [signedIn, setSignedIn] = useState(false); const [busy, setBusy] = useState(false);
  const [syncState, setSyncState] = useState<"out"|"syncing"|"synced"|"error"|"rescue">("out"); const [showAuth, setShowAuth] = useState(false);
  const [accountIds, setAccountIds] = useState<string[]>([]); const [accountChecked, setAccountChecked] = useState(false); const [lastSyncedAt, setLastSyncedAt] = useState(0); const [queueIds, setQueueIds] = useState<string[]>([]); const [uploadingId, setUploadingId] = useState(""); const [syncError, setSyncError] = useState("");
  const needSignIn = () => { setSyncState("out"); setCloudMsg("⚠ Sign in first — tracker work must save on the internet in your account, not only in this browser."); setShowAuth(true); };
  useEffect(() => { const sync = () => { try { setSignedIn(!!getGoogleSession()?.access_token); } catch { setSignedIn(false); } }; sync(); window.addEventListener("educafe-auth", sync); window.addEventListener("focus", sync); const iv = setInterval(sync, 1500); return () => { window.removeEventListener("educafe-auth", sync); window.removeEventListener("focus", sync); clearInterval(iv); }; }, []);
  const [webcam, setWebcam] = useState(false);
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => { const mq = window.matchMedia("(pointer: coarse)"); const sync = () => setIsPhone(mq.matches || window.innerWidth < 768); sync(); mq.addEventListener?.("change", sync); window.addEventListener("resize", sync); return () => { mq.removeEventListener?.("change", sync); window.removeEventListener("resize", sync); }; }, []);
  const camRef = useRef<HTMLInputElement>(null); const galRef = useRef<HTMLInputElement>(null); const bulkRef = useRef<HTMLInputElement>(null);
  const [bulk, setBulk] = useState<{ url: string; name: string; assign: number }[]>([]); const [drag, setDrag] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null); const previewRef = useRef<HTMLDivElement>(null); const streamRef = useRef<MediaStream | null>(null);
  const syncingRef = useRef(false); const rerunRef = useRef(false); const syncAllRef = useRef<() => Promise<void>>(async () => {});
  useEffect(() => { try { setLastSyncedAt(Number(window.localStorage.getItem(LAST_SYNC_KEY) || 0)); setQueueIds(loadQueue()); } catch { /* storage unavailable */ } }, []);
  // Cross-device sync (Sir, 2 Jan 2027): account lists load on any signed-in
  // device; newer account lists and queued failed saves push automatically
  // (online event + focus + every 30 seconds, de-duplicated, sequential).
  // Local-only lists are NOT silently pushed or deleted: they are offered
  // for rescue with a prominent "Upload to account" button after sign-in.
  const setQueueBoth = (q: string[]) => { const cleanQ = [...new Set(q)]; try { window.localStorage.setItem(QUEUE_KEY, JSON.stringify(cleanQ)); } catch { /* ignore */ } setQueueIds(cleanQ); return cleanQ; };
  const enqueue = (id: string) => setQueueBoth([...loadQueue(), id]);
  const dequeue = (id: string) => setQueueBoth(loadQueue().filter(x => x !== id));
  const applySession = async (s: Session) => { await dbPut(s); const all = await dbAll(); setSessions(all); setCur(prev => prev && prev.id === s.id ? { ...(all.find(x => x.id === s.id) || s) } : prev); return all; };
  const pushSession = async (input: Session): Promise<boolean> => {
    const pendingS: Session = { ...input, students: input.students.map(st => st.done && st.photo ? { ...st, sync: "pending" as PhotoSync } : st) };
    await applySession(pendingS);
    const result = await syncTrackerSessionDetailed(pendingS as never, dataUrlBlob).catch((e: unknown) => ({ ok: false, photoOk: pendingS.students.map(() => false), syncedAt: 0, error: e instanceof Error ? e.message : "network error" }));
    setSyncError(result.ok ? "" : result.error || "Internet save failed.");
    const doneS: Session = { ...pendingS, lastSynced: result.ok ? result.syncedAt : pendingS.lastSynced, students: pendingS.students.map((st, i) => st.done && st.photo ? { ...st, sync: result.photoOk[i] && result.ok ? "synced" as PhotoSync : "failed" as PhotoSync } : st) };
    await applySession(doneS);
    if (result.ok) { dequeue(doneS.id); setAccountIds(prev => [...new Set([...prev, doneS.id])]); setLastSyncedAt(result.syncedAt); try { window.localStorage.setItem(LAST_SYNC_KEY, String(result.syncedAt)); } catch { /* ignore */ } }
    else enqueue(doneS.id);
    return result.ok;
  };
  const syncAll = async () => { if (syncingRef.current) { rerunRef.current = true; return; } syncingRef.current = true;
    try { let local = await dbAll(); setSessions(local); setQueueIds(loadQueue());
      if (!getGoogleSession()?.access_token) { setSyncState("out"); setAccountIds([]); setAccountChecked(false); return; }
      setSyncState("syncing");
      const cloudResult = await fetchTrackerCloudSessionsDetailed(); const cloud = cloudResult.sessions as Session[]; if (cloudResult.error) setSyncError(cloudResult.error);
      setAccountIds(cloud.map(x => x.id)); setAccountChecked(true);
      for (const cs of cloud) { const ls = local.find(x => x.id === cs.id); if (!ls) await dbPut(normSession(cs)); else if (cs.updated > ls.updated) { const merged = normSession(cs); merged.students = merged.students.map((st, i) => ls.students[i]?.done && ls.students[i]?.photo && !st.photo ? { ...st, done: true, photo: ls.students[i].photo, sync: "pending" as PhotoSync } : st); await dbPut(merged); } }
      local = await dbAll(); setSessions(local);
      setCur(prev => prev ? (local.find(x => x.id === prev.id) || prev) : prev);
      const queued = loadQueue(); let pushed = 0; let failed = 0;
      for (const ls of local) { const cs = cloud.find(x => x.id === ls.id); if ((cs && ls.updated > cs.updated) || queued.includes(ls.id)) { if (await pushSession(ls)) pushed++; else failed++; } }
      local = await dbAll(); setSessions(local);
      const latest = Math.max(0, ...local.map(x => x.lastSynced || 0), ...cloud.map(x => x.lastSynced || 0));
      if (latest) { setLastSyncedAt(latest); try { window.localStorage.setItem(LAST_SYNC_KEY, String(latest)); } catch { /* ignore */ } }
      const rescue = local.filter(x => !cloud.some(c => c.id === x.id) && !loadQueue().includes(x.id));
      setSyncState(failed ? "error" : rescue.length ? "rescue" : "synced");
      setCloudMsg(failed ? `⚠ ${failed} list(s) could not sync — auto-retry is on (internet back / every 30 seconds). Do not clear this browser.` : rescue.length ? `⚠ ${rescue.length} list(s) on this device are not in your account yet. Tap Upload to account below to rescue them.` : `☁ Account sync done: ${cloud.length} list(s) loaded${pushed ? `, ${pushed} list(s) saved to your account` : ""}. Continue on any phone or computer with the same sign-in.`);
    } catch { setSyncState(getGoogleSession()?.access_token ? "error" : "out"); } finally { syncingRef.current = false; if (rerunRef.current) { rerunRef.current = false; void syncAll(); } } };
  useEffect(() => { syncAllRef.current = syncAll; });
  useEffect(() => { void syncAllRef.current();
    const again = () => { void syncAllRef.current(); };
    window.addEventListener("educafe-auth", again); window.addEventListener("focus", again); window.addEventListener("online", again);
    const iv = setInterval(again, 30000);
    return () => { window.removeEventListener("educafe-auth", again); window.removeEventListener("focus", again); window.removeEventListener("online", again); clearInterval(iv); }; }, []);
  const uploadToAccount = async (s: Session) => { if (!getGoogleSession()?.access_token) { needSignIn(); return false; }
    setUploadingId(s.id); setSyncState("syncing"); setCloudMsg(`☁ Uploading "${s.name}" to your account…`);
    try { const ok = await pushSession(s); setSyncState(ok ? "synced" : "error");
      setCloudMsg(ok ? `☁ "${s.name}" is now in your account. Open it on any phone/computer with the same sign-in. Last synced: ${fmtDateTime(Date.now())}.` : `⚠ "${s.name}" could not upload yet — auto-retry is on. Do not clear this browser.`);
      if (ok) void syncAllRef.current(); return ok;
    } finally { setUploadingId(""); } };
  const save = async (s: Session) => { s.updated = Date.now(); if (!s.expires) s.expires = Date.now() + TRACKER_KEEP_DAYS * 86400000;
    s.students = s.students.map(st => st.done && st.photo ? { ...st, sync: "pending" as PhotoSync } : st);
    await dbPut(s); const all = await dbAll(); setSessions(all); setCur({ ...(all.find(x => x.id === s.id) || s) });
    if (!getGoogleSession()?.access_token) { enqueue(s.id); setSyncState("out"); setCloudMsg("⚠ NOT saved on the internet — sign in now so this work syncs to your account. This browser copy is only a temporary cache."); return false; }
    setSyncState("syncing"); setCloudMsg("☁ Saving to your account on the internet…");
    const ok = await pushSession(s); const dl = daysLeft(s); const exp = new Date(trackerExpiry(s)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    setSyncState(ok ? "synced" : "error");
    setCloudMsg(ok ? `☁ Saved on the internet in your account. Last synced: ${fmtDateTime(Date.now())}. Auto-delete: ${exp} (${dl} day${dl === 1 ? "" : "s"} left).${dl <= 7 ? " ⚠ Download Renamed Photos ZIP soon." : " Open on any phone/computer with the same sign-in."}` : "⚠ Internet save did not finish — auto-retry is on (internet back / every 30 seconds). Do not clear this browser yet.");
    return ok; };
  // Class / Section selectors built from the Excel data itself.
  const norm = (v: string) => (v || "").trim();
  const keyOf = (v: string) => norm(v).toLowerCase() || "__none";
  const uniq = (vals: string[]) => [...new Map(vals.map(v => [keyOf(v), norm(v)])).values()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const classes = cur ? uniq(cur.students.map(st => st.cls)) : [];
  const inClass = (st: Student) => clsSel === "all" || keyOf(st.cls) === clsSel;
  const sections = cur ? uniq(cur.students.filter(inClass).map(st => st.section)) : [];
  const inScope = (st: Student) => inClass(st) && (secSel === "all" || keyOf(st.section) === secSel);
  const scoped = cur ? cur.students.map((st, i) => ({ st, i })).filter(({ st }) => inScope(st)) : [];
  const scopedStudents = scoped.map(x => x.st);
  const done = scopedStudents.filter(st => st.done).length; const total = scopedStudents.length;
  const allTotal = cur?.students.length || 0;
  const scopeLabel = [clsSel !== "all" ? `Class ${classes.find(c => keyOf(c) === clsSel) || clsSel}` : "", secSel !== "all" ? (secSel === "__none" ? "No section" : `Section ${sections.find(x => keyOf(x) === secSel) || secSel}`) : ""].filter(Boolean).join(" · ");
  const scopeFile = scopeLabel ? "-" + scopeLabel.replace(/[^\w]+/g, "-") : "";
  const counts = (list: Student[]) => `${list.filter(st => st.done).length}/${list.length}`;
  const openSession = (s: Session) => { setClsSel("all"); setSecSel("all"); setFilter("all"); setQ(""); setSel(null); setCur(s); };

  async function template() { await sheetDownload([{ "Serial Number": "1", "Student Name": "Example Student", "Father's Name": "Example Father", Class: "10", Section: "A" }, { "Serial Number": "2", "Student Name": "", "Father's Name": "", Class: "", Section: "" }], "Student-Photo-Template.xlsx"); }
  async function uploadList(f: File) { if (!getGoogleSession()?.access_token) { needSignIn(); return; }
    const XLSX = await import("xlsx"); const wb = XLSX.read(await f.arrayBuffer()); const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[wb.SheetNames[0]], { defval: "" });
    const pick = (r: Record<string, unknown>, keys: string[], idx: number) => { for (const x of keys) { const k = Object.keys(r).find(k => k.toLowerCase().includes(x)); if (k) return String(r[k] ?? "").trim(); } return String(Object.values(r)[idx] ?? "").trim(); };
    const students = rows.map((r, i) => ({ serial: pick(r, ["serial"], 0) || String(i + 1), name: pick(r, ["student name", "student", "name"], 1), father: pick(r, ["father"], -1), cls: pick(r, ["class"], 3), section: pick(r, ["section", "sec"], 4), done: false, uploaded: false })).filter(s => s.name);
    if (!students.length) { setMsg("No students found. Use the template: Serial Number, Student Name, Father's Name, Class, Section."); return; }
    const name = `${students[0].cls ? "Class " + students[0].cls : "Students"}${students[0].section ? " " + students[0].section : ""} — ${new Date().toLocaleDateString("en-IN")}`;
    const s: Session = { id: crypto.randomUUID(), name, created: Date.now(), updated: Date.now(), autoDownload: false, students };
    setClsSel("all"); setSecSel("all"); setFilter("all"); setQ(""); await save(s); setMsg(`${students.length} students loaded. Absent students stay Missing — Continue any day.`);
  }
  function fileToUrl(f: File): Promise<string> { return new Promise((res, rej) => { if (f.size > 25 * 1024 * 1024) return rej(new Error(`${f.name} is too large (over 25 MB).`)); const img = new Image(); const url = URL.createObjectURL(f); const fail = () => { URL.revokeObjectURL(url); rej(new Error(`${f.name} could not be opened. Use JPG/PNG photo (HEIC: convert to JPG first).`)); }; img.onerror = fail; img.onload = () => { try { if (!img.width || !img.height) return fail(); const c = document.createElement("canvas"); const scale = Math.min(1, 1200 / Math.max(img.width, img.height)); c.width = Math.max(1, Math.round(img.width * scale)); c.height = Math.max(1, Math.round(img.height * scale)); const ctx = c.getContext("2d"); if (!ctx) return fail(); ctx.drawImage(img, 0, 0, c.width, c.height); const out = c.toDataURL("image/jpeg", 0.88); URL.revokeObjectURL(url); if (!out.startsWith("data:image/jpeg")) return rej(new Error(`${f.name} could not be saved as JPG.`)); res(out); } catch { fail(); } }; img.src = url; }); }
  async function onPhoto(f?: File) { if (!f) return; setBusy(true); setMsg(`Loading photo ${f.name}…`); try { const url = await fileToUrl(f); setPending(url); setTimeout(() => previewRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 80); setMsg("Photo ready — check preview, then Approve / Save."); } catch (e) { setPending(""); setMsg(e instanceof Error ? e.message : "Photo could not be opened. Use JPG/PNG."); } finally { setBusy(false); } }
  async function onBulk(files: FileList | File[]) { if (!cur) return; const all = [...files]; const imgs = all.filter(f => f.type.startsWith("image/") || /\.(jpe?g|png|webp|heic|heif|bmp|gif)$/i.test(f.name)); if (!imgs.length) { setMsg("No photos found — choose JPG/PNG image files."); return; } setBusy(true); setMsg(`Loading ${imgs.length} photo(s)…`); const missing = cur.students.map((st, i) => st.done || !inScope(st) ? -1 : i).filter(i => i >= 0); const settled = await Promise.allSettled(imgs.map(async f => ({ url: await fileToUrl(f), name: f.name }))); const items = settled.flatMap((r, k) => r.status === "fulfilled" ? [{ ...r.value, assign: missing[k] ?? sel ?? 0 }] : []); const failed = settled.filter(r => r.status === "rejected").length; if (items.length) setBulk(b => [...b, ...items]); setMsg(items.length ? `${items.length} photo(s) ready below — check each student, then Approve All.${failed ? ` ${failed} photo(s) could not open (use JPG/PNG).` : ""}` : "Photos could not open — use JPG/PNG photos."); setBusy(false); }
  async function approveBulk() { if (!getGoogleSession()?.access_token) { needSignIn(); return; } if (!cur || !bulk.length || busy) return; setBusy(true); try { let students = [...cur.students]; for (const b of bulk) { const cropped = await cropPhoto(b.url); students = students.map((st, i) => i === b.assign ? { ...st, done: true, photo: cropped } : st); } await save({ ...cur, students }); setBulk([]); setMsg(`${bulk.length} photo(s) approved and Done — sync status is shown per student.`); } catch { setMsg("Approve did not finish — photos are still below, tap Approve All again."); } finally { setBusy(false); } }
  async function cropPhoto(u: string): Promise<string> { return u; } // Original photo saved as-is; Sir crops later.
  async function approve() { if (!getGoogleSession()?.access_token) { needSignIn(); return; } if (!cur || sel === null || !pending || busy) return; setBusy(true); try { const cropped = await cropPhoto(pending); const s = { ...cur, students: cur.students.map((st, i) => i === sel ? { ...st, done: true, photo: cropped } : st) }; await save(s); setPending(""); setMsg(`✓ Saved renamed copy: ${fileName(s.students[sel], s.students)} — Done. Download all renamed photos anytime with Renamed Photos ZIP.`); const next = s.students.findIndex((st, i) => i > sel && !st.done && inScope(st)); setSel(next >= 0 ? next : null); } catch { setMsg("Save did not finish — photo preview is still here, tap Approve / Save again."); } finally { setBusy(false); } }
  async function startWebcam() { try { streamRef.current = await navigator.mediaDevices.getUserMedia({ video: true }); setWebcam(true); setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = streamRef.current; }, 50); } catch { setMsg("Webcam not available — use Camera or Choose from Gallery."); } }
  function snapWebcam() { const v = videoRef.current; if (!v) return; const c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d")!.drawImage(v, 0, 0); setPending(c.toDataURL("image/jpeg", 0.88)); streamRef.current?.getTracks().forEach(t => t.stop()); setWebcam(false); }
  // Camera flow (Sir, 2 Jan 2027): Camera opens the phone's own camera app
  // (capture="environment"), so a clicked photo normally also stays in the
  // phone gallery. A website cannot force-save into the gallery on every
  // browser, so this is the browser-allowed route: share sheet (Save image)
  // or Downloads. Tracker separately keeps renamed Serial_Name.jpg copy.
  async function saveToPhone() { if (!cur || sel === null) return; const url = pending || cur.students[sel].photo; if (!url) return; const name = fileName(cur.students[sel], cur.students); const file = new File([dataUrlBlob(url)], name, { type: "image/jpeg" });
    try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: name }); setMsg("Choose Save image / Gallery in the share sheet to keep it in your phone gallery."); return; } } catch { return; }
    download(dataUrlBlob(url), name); setMsg(`Saved ${name} to Downloads — it will also show in your gallery/Downloads.`); }
  const rescueLists = (!signedIn || accountChecked) ? sessions.filter(x => !accountIds.includes(x.id)) : [];
  const rows = (list: Student[]) => list.map(st => ({ "Serial Number": st.serial, "Student Name": st.name, "Father's Name": st.father || "", Class: st.cls, Section: st.section, "Photo Done": st.done ? "Yes" : "Missing", "CBSE Uploaded": st.uploaded ? "Yes" : "No", "File Name": st.done ? fileName(st, cur?.students) : "" }));
  const btn: React.CSSProperties = { minHeight: 52, padding: "12px 16px", borderRadius: 14, fontSize: 15.5, fontWeight: 700, cursor: "pointer", lineHeight: 1.25 };

  return (<section className="card" id="student-photo-tracker" style={{ padding: "clamp(16px,4vw,24px)" }}>
    <h2 style={{ margin: "0 0 6px", fontSize: "clamp(22px,5vw,28px)", lineHeight: 1.2, letterSpacing: "-0.01em" }}>🎓 Student Photo Tracker <span className="hi-only" style={{ fontSize: "0.72em", fontWeight: 600, opacity: 0.75 }}>/ छात्र फ़ोटो ट्रैकर</span></h2>
    <p style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.55, opacity: 0.82 }}>Excel list → tap 📷 beside student → click photo → Approve. Camera opens your phone camera, so the clicked photo normally stays in your phone gallery too. Tracker separately keeps a renamed <b>Serial_Name.jpg</b> copy — download all renamed photos together as one ZIP and extract anywhere. Absent today? Continue tomorrow.</p>
    <div role="status" style={{ border: `2.5px solid ${syncState === "synced" ? "var(--good)" : syncState === "syncing" ? "var(--accent)" : "#C0392B"}`, borderRadius: 16, padding: "16px 18px", margin: "0 0 16px", background: "var(--surface2)" }}>
      <b style={{ fontSize: 19, lineHeight: 1.35 }}>{syncState === "synced" ? "☁ Saved on the internet — synced to your account" : syncState === "syncing" ? "☁ Syncing to your account…" : syncState === "error" ? "⚠ Not synced — internet save pending" : syncState === "rescue" ? "⚠ Lists on this device are not in your account yet" : "🔒 Sign in first — work saves on the internet"}</b>
      <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.55 }}>{syncState === "synced" ? "Open this tracker on any phone or computer with the same sign-in and Continue your work. This browser keeps only a temporary cache." : syncState === "syncing" ? "Please wait a few seconds — do not close this page." : syncState === "error" ? "Your latest work is not in your account yet. Auto-retry is on when internet returns and every 30 seconds. Do not clear this browser." : syncState === "rescue" ? "Work done on this device before sign-in is still only here. Upload it to your account below so it appears on your phone and every computer." : "Without sign-in, work stays only in this browser and will NOT appear on your phone or another computer. Sign in before uploading a list or clicking photos."}</p>
      <p style={{ margin: "8px 0 0", fontSize: 14.5, lineHeight: 1.5 }}><b>Last synced:</b> {fmtDateTime(lastSyncedAt)}{queueIds.length ? ` · ⏳ ${queueIds.length} list(s) pending sync — auto-retry on` : ""}{syncError ? <><br />⚠ {syncError}</> : ""}{rescueLists.length && signedIn ? ` · ⚠ ${rescueLists.length} list(s) only on this device` : ""}</p>
      {syncState === "out" && <button className="btn" style={{ ...btn, marginTop: 12, fontSize: 16 }} onClick={() => setShowAuth(true)}>🔒 Sign in now</button>}
      {syncState === "error" && <button className="btn" style={{ ...btn, marginTop: 12, fontSize: 16 }} onClick={() => void syncAll()}>↻ Retry Sync</button>}
    </div>
    {rescueLists.length > 0 && <div role="alert" style={{ border: "2.5px solid #C0392B", borderRadius: 16, padding: "16px 18px", margin: "0 0 16px", background: "var(--surface2)" }}>
      <b style={{ fontSize: 18, lineHeight: 1.35 }}>🛟 Rescue {rescueLists.length} list(s) from this device</b>
      <p style={{ margin: "6px 0 0", fontSize: 15, lineHeight: 1.55 }}>{rescueLists.map(x => x.name).join(" · ")} — {signedIn ? "these are only on this device, not in your account yet. Upload now so they continue on any phone/computer." : "sign in first, then tap Upload to account. Do not clear this browser — this is the only copy."}</p>
      {signedIn ? <button className="btn" style={{ ...btn, marginTop: 12, fontSize: 16, background: "var(--saffron-deep)", color: "var(--saffron-deep-ink)" }} disabled={!!uploadingId} onClick={async () => { for (const x of rescueLists) await uploadToAccount(x); }}>☁ Upload to account ({rescueLists.length})</button>
        : <button className="btn" style={{ ...btn, marginTop: 12, fontSize: 16 }} onClick={() => setShowAuth(true)}>🔒 Sign in to upload to account</button>}
    </div>}
    <AuthModal open={showAuth} onClose={() => setShowAuth(false)} />
    {cloudMsg && <p className="msg" role="status" style={{ fontSize: 15, lineHeight: 1.5 }}>{cloudMsg}</p>}
    {msg && <p className="msg" role="status" style={{ fontSize: 15, lineHeight: 1.5 }}>{msg}</p>}
    {!cur && <>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn" style={{ ...btn, background: "var(--saffron-deep)", color: "var(--saffron-deep-ink)" }} onClick={template}>⬇ Download Excel Template</button>
        <label className="btn" style={{ ...btn, display: "inline-flex", alignItems: "center", opacity: signedIn ? 1 : 0.55 }} onClick={e => { if (!signedIn) { e.preventDefault(); needSignIn(); } }}>⬆ Upload Student Excel<input type="file" accept=".xlsx,.xls,.csv" hidden onChange={e => e.target.files?.[0] && uploadList(e.target.files[0])} /></label>
        <label className="btn ghost" style={{ ...btn, display: "inline-flex", alignItems: "center", opacity: signedIn ? 1 : 0.55 }} onClick={e => { if (!signedIn) { e.preventDefault(); needSignIn(); } }}>Import Backup<input type="file" accept=".json" hidden onChange={async e => { const f = e.target.files?.[0]; if (!f) return; const s = normSession(JSON.parse(await f.text()) as Session); s.id = crypto.randomUUID(); await save(s); }} /></label>
      </div>
      <p style={{ margin: "12px 0 0", fontSize: 13.5, lineHeight: 1.5, opacity: 0.75 }}>Columns: Serial · Student · Father's Name · Class · Section (optional)</p>
      {sessions.length > 0 && <><h3 style={{ margin: "22px 0 6px", fontSize: 18, lineHeight: 1.3 }}>{signedIn ? "Your account saved lists" : "Saved lists on this device"}</h3>
      <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.5, opacity: 0.8 }}>{sessions.length} list(s) · {sessions.reduce((a, x) => a + x.students.filter(st => st.done && st.photo).length, 0)} photo(s) · about {fmtSize(sessions.reduce((a, x) => a + sessionBytes(x), 0))} photo storage · kept {TRACKER_KEEP_DAYS} days in your account, then auto-delete</p>
      {sessions.map(s => { const inAccount = accountIds.includes(s.id); const queued = queueIds.includes(s.id); const photos = s.students.filter(x => x.done && x.photo).length; const dl = daysLeft(s); return <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", border: `1.5px solid ${inAccount ? "var(--line)" : "#C0392B"}`, borderRadius: 14, padding: 14, marginBottom: 10 }}>
        <div style={{ flex: "1 1 260px", minWidth: 0 }}><b>{s.name}</b> <span style={{ fontSize: 13, fontWeight: 700, color: inAccount ? "var(--good)" : "#C0392B" }}>{inAccount ? "☁ In your account" : signedIn && !accountChecked ? "☁ Checking your account…" : queued ? "⏳ Pending sync — auto-retry on" : "⚠ Only on this device — not in account yet"}</span><br />
        <small style={{ lineHeight: 1.6 }}>{s.students.filter(x => x.done).length}/{s.students.length} done · {s.students.filter(x => !x.done).length} missing · {photos} photo(s) · about {fmtSize(sessionBytes(s))}<br />
        Created {new Date(s.created).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · Updated {fmtDateTime(s.updated)} · Last synced: {fmtDateTime(s.lastSynced)}<br />
        {dl > 0 ? <>☁ Auto-delete {new Date(trackerExpiry(s)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} ({dl} days left){dl <= 7 ? " ⚠ download ZIP soon" : ""}</> : <>⚠ {TRACKER_KEEP_DAYS}-day time is over — download the ZIP now</>}</small></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-start" }}><button className="btn" style={btn} onClick={() => openSession(s)}>▶ Continue</button>
        {!inAccount && (!signedIn || accountChecked) && <button className="btn" style={{ ...btn, background: "var(--saffron-deep)", color: "var(--saffron-deep-ink)" }} disabled={uploadingId === s.id} onClick={() => void uploadToAccount(s)}>{uploadingId === s.id ? "Uploading…" : "☁ Upload to account"}</button>}
        <button className="btn ghost" style={btn} onClick={async () => { if (confirm("Delete this saved list and its photos from this device and your account?")) { await deleteTrackerCloudSession(s as never).catch(() => {}); await dbDel(s.id); dequeue(s.id); setAccountIds(prev => prev.filter(x => x !== s.id)); setSessions(await dbAll()); } }}>Delete</button></div></div>; })}</>}
    </>}
    {cur && <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}><h3 style={{ margin: 0, fontSize: 20, lineHeight: 1.3 }}>{cur.name}</h3><button className="btn ghost" style={btn} onClick={() => { setCur(null); setSel(null); }}>← All saved lists</button></div>
      {classes.length > 1 && <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 16 }}><b style={{ fontSize: 14.5 }}>Class</b>
        <button className={`chip ${clsSel === "all" ? "active" : ""}`} style={{ minHeight: 48, padding: "10px 16px", fontSize: 15.5 }} onClick={() => { setClsSel("all"); setSecSel("all"); setSel(null); }}>All · {counts(cur.students)}</button>
        {classes.map(c => <button key={c || "__none"} className={`chip ${clsSel === keyOf(c) ? "active" : ""}`} style={{ minHeight: 48, padding: "10px 16px", fontSize: 15.5 }} onClick={() => { setClsSel(keyOf(c)); setSecSel("all"); setSel(null); }}>{c || "No class"} · {counts(cur.students.filter(st => keyOf(st.cls) === keyOf(c)))}</button>)}</div>}
      {sections.length > 1 && <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 10 }}><b style={{ fontSize: 14.5 }}>Section</b>
        <button className={`chip ${secSel === "all" ? "active" : ""}`} style={{ minHeight: 48, padding: "10px 16px", fontSize: 15.5 }} onClick={() => { setSecSel("all"); setSel(null); }}>All · {counts(cur.students.filter(inClass))}</button>
        {sections.map(x => <button key={x || "__none"} className={`chip ${secSel === keyOf(x) ? "active" : ""}`} style={{ minHeight: 48, padding: "10px 16px", fontSize: 15.5 }} onClick={() => { setSecSel(keyOf(x)); setSel(null); }}>{x || "No section"} · {counts(cur.students.filter(st => inClass(st) && keyOf(st.section) === keyOf(x)))}</button>)}</div>}
      <p style={{ margin: "16px 0 8px", fontSize: 22, fontWeight: 800, lineHeight: 1.25 }}>{scopeLabel ? `${scopeLabel} — ` : ""}{done}/{total} done <span style={{ fontSize: 15, fontWeight: 600, opacity: 0.7 }}>· {total - done} missing{scopeLabel ? ` · of ${allTotal} total` : ""}</span></p>
      <div role="progressbar" aria-label="Photos done" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} style={{ height: 14, background: "var(--surface2)", border: "1px solid var(--line)", borderRadius: 99, overflow: "hidden" }}><div style={{ height: "100%", width: `${total ? done * 100 / total : 0}%`, background: "var(--good)", borderRadius: 99, transition: "width .45s ease" }} /></div>
      <p style={{ margin: "10px 0 12px", fontSize: 13.5, lineHeight: 1.5, opacity: 0.75 }}>Files download only when you tap a button below.</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <button className="btn" style={btn} onClick={async () => download(await makeZip(scopedStudents.filter(s => s.done && s.photo).map(s => ({ name: fileName(s, cur.students), blob: dataUrlBlob(s.photo!) }))), `Student-Photos-Renamed${scopeFile}.zip`)}>⬇ Renamed Photos ZIP</button>
        <button className="btn ghost" style={btn} onClick={() => sheetDownload(rows(scopedStudents), `Photo-Tracker${scopeFile}.xlsx`)}>Tracker Excel</button>
        <button className="btn ghost" style={btn} onClick={() => sheetDownload(rows(scopedStudents.filter(s => !s.done)), `Missing-Students${scopeFile}.xlsx`)}>Missing List</button>
        <button className="btn ghost" style={btn} onClick={() => download(new Blob([JSON.stringify(cur)], { type: "application/json" }), "Photo-Tracker-Backup.json")}>Export Backup</button>
      </div>
      <input aria-label="Search student" placeholder="Search name, father name, serial, class…" value={q} onChange={e => setQ(e.target.value)} style={{ width: "100%", boxSizing: "border-box", minHeight: 52, fontSize: 16, padding: "12px 14px", borderRadius: 14, marginBottom: 10, border: "1.5px solid var(--line)", background: "var(--surface)", color: "inherit" }} />
      <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>{(["all", "missing", "done"] as const).map(f => <button key={f} className={`chip ${filter === f ? "active" : ""}`} style={{ minHeight: 48, padding: "10px 18px", fontSize: 16 }} onClick={() => setFilter(f)}>{f === "all" ? `All · ${total}` : f === "missing" ? `🔴 Missing · ${total - done}` : `✅ Done · ${done}`}</button>)}</div>
      <div onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); void onBulk(e.dataTransfer.files); }} style={{ border: `2px dashed ${drag ? "var(--accent)" : "var(--line)"}`, borderRadius: 16, padding: 16, marginBottom: 14, textAlign: "center", background: drag ? "var(--surface2)" : undefined }}>
        <b style={{ fontSize: 16 }}>📁 Bulk upload</b><p style={{ margin: "6px 0 12px", fontSize: 13.5, lineHeight: 1.5, opacity: 0.78 }}>Drop many photos here, assign each student, then Approve All.</p>
        <input ref={bulkRef} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={e => { const fs = e.target.files; e.target.value = ""; if (fs) void onBulk(fs); }} />
        <button className="btn" style={btn} onClick={() => bulkRef.current?.click()}>🖼 Choose Multiple Photos</button>
        {bulk.length > 0 && <><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", gap: 12, marginTop: 14, textAlign: "left" }}>{bulk.map((b, k) => <div key={k} style={{ border: "1px solid var(--line)", borderRadius: 14, padding: 10 }}>
          <img src={b.url} alt={b.name} style={{ width: "100%", height: 120, objectFit: "cover", objectPosition: "center top", borderRadius: 10 }} />
          <small style={{ display: "block", overflowWrap: "anywhere", margin: "6px 0" }}>{b.name}</small>
          <select aria-label="Assign student" value={b.assign} onChange={e => setBulk(bulk.map((x, j) => j === k ? { ...x, assign: Number(e.target.value) } : x))} style={{ width: "100%", boxSizing: "border-box", minHeight: 48, fontSize: 15, borderRadius: 10, border: "1.5px solid var(--line)", background: "var(--surface)", color: "inherit", padding: "0 10px" }}>
            {scoped.map(({ st, i }) => <option key={i} value={i}>{st.serial}. {st.name}{st.father ? ` (${st.father})` : ""}{st.done ? " — Done" : ""}</option>)}
          </select>
          <button className="btn ghost" style={{ ...btn, width: "100%", marginTop: 8, minHeight: 48 }} onClick={() => setBulk(bulk.filter((_, j) => j !== k))}>Remove</button>
        </div>)}</div>
        <button className="btn" style={{ ...btn, marginTop: 14, background: "var(--good)", color: "var(--good-ink)" }} disabled={busy} onClick={approveBulk}>{busy ? "Saving…" : "✅ Approve All"} ({bulk.length})</button></>}
      </div>
      {scoped.filter(({ st }) => (filter === "all" || (filter === "done") === st.done) && `${st.serial} ${st.name} ${st.father || ""} ${st.cls} ${st.section}`.toLowerCase().includes(q.toLowerCase())).map(({ st, i }) =>
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", border: "1px solid var(--line)", borderRadius: 16, padding: 12, marginBottom: 10, background: sel === i ? "var(--surface2)" : undefined }}>
          {st.photo ? <img src={st.photo} alt="" width={56} height={56} style={{ objectFit: "cover", objectPosition: "center top", borderRadius: 12, border: "1px solid var(--line)", flexShrink: 0 }} /> : <span aria-hidden style={{ width: 56, height: 56, borderRadius: 12, background: "var(--surface2)", border: "1px solid var(--line)", display: "grid", placeItems: "center", fontSize: 26, flexShrink: 0 }}>{st.done ? "✅" : "🔴"}</span>}
          <button onClick={() => { setSel(i); setPending(""); }} style={{ flex: "1 1 140px", minWidth: 0, overflowWrap: "anywhere", textAlign: "left", background: "none", border: 0, cursor: "pointer", color: "inherit", minHeight: 52 }}>
            <b style={{ fontSize: 16.5, lineHeight: 1.35 }}>{st.serial}. {st.name}</b><br /><small style={{ fontSize: 13.5, lineHeight: 1.45, opacity: 0.78 }}>{st.father ? `Father: ${st.father} · ` : ""}{st.cls && `Class ${st.cls}`}{st.section && `-${st.section}`} · {st.done ? `Done · ${fileName(st, cur.students)}` : "Missing"}</small><br /><small style={{ fontSize: 13.5, lineHeight: 1.45, fontWeight: 700, color: st.sync === "synced" ? "var(--good)" : st.sync === "failed" ? "#C0392B" : "var(--accent)" }}>{photoSyncLabel(st)}</small></button>
          <label style={{ fontSize: 13.5, flex: "none", display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, cursor: "pointer" }}><input type="checkbox" checked={st.uploaded} onChange={e => save({ ...cur, students: cur.students.map((x, j) => j === i ? { ...x, uploaded: e.target.checked } : x) })} /> CBSE Uploaded</label>
          <button aria-label={`Click picture for ${st.name}`} className="btn" style={{ ...btn, minWidth: 104, minHeight: 56, fontSize: 16 }} onClick={() => { setSel(i); setPending(""); }}>📷 Click</button>
        </div>)}
      {sel !== null && cur.students[sel] && <div role="dialog" aria-modal="true" aria-label={`Photo for ${cur.students[sel].name}`} onClick={() => { setSel(null); setPending(""); }} style={{ position: "fixed", inset: 0, zIndex: 9000, background: "rgba(0,0,0,.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 12 }}>
      <div onClick={e => e.stopPropagation()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) void onPhoto(f); }} style={{ background: "var(--surface)", color: "inherit", border: "2px solid var(--accent)", borderRadius: 18, padding: 16, width: "min(520px,100%)", maxHeight: "94dvh", overflowY: "auto", boxShadow: "0 18px 50px rgba(0,0,0,.35)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 10 }}>
        <h3 style={{ margin: 0, fontSize: 20, lineHeight: 1.3 }}>{cur.students[sel].serial}. {cur.students[sel].name}</h3>
        <button aria-label="Close" className="btn ghost" style={{ ...btn, minWidth: 52 }} onClick={() => { setSel(null); setPending(""); }}>✕</button></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          <button className="btn ghost" style={btn} disabled={!scoped.some(x => x.i < sel)} onClick={() => { const prev = [...scoped].reverse().find(x => x.i < sel); if (prev) { setSel(prev.i); setPending(""); } }}>⬅ Previous</button>
          <button className="btn ghost" style={btn} disabled={!scoped.some(x => x.i > sel)} onClick={() => { const nx = scoped.find(x => x.i > sel); if (nx) { setSel(nx.i); setPending(""); } }}>Next ➡</button>
          <button className="btn ghost" style={btn} onClick={() => { const n = cur.students.findIndex((st, i) => i > sel && !st.done && inScope(st)); if (n >= 0) { setSel(n); setPending(""); } else setMsg("No more missing students after this one."); }}>Next Missing</button>
        </div>
        <p style={{ margin: "4px 0 14px", fontSize: 14, lineHeight: 1.5, opacity: 0.8 }}>{cur.students[sel].father ? `Father: ${cur.students[sel].father}` : "Father: —"}{cur.students[sel].cls ? ` · Class ${cur.students[sel].cls}` : ""}{cur.students[sel].section ? `-${cur.students[sel].section}` : ""} · <b>{photoSyncLabel(cur.students[sel])}</b></p>
        <input ref={camRef} type="file" accept="image/*,.heic,.heif" capture="environment" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; void onPhoto(f); }} />
        <input ref={galRef} type="file" accept="image/*,.heic,.heif" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; void onPhoto(f); }} />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
          {(isPhone ? ["camera", "gallery", "webcam"] : ["webcam", "gallery", "camera"]).map(kind => kind === "camera" ? <button key={kind} className={isPhone ? "btn" : "btn ghost"} style={{ ...btn, width: "100%" }} onClick={() => camRef.current?.click()}>📷 Camera</button> : kind === "gallery" ? <button key={kind} className="btn" style={{ ...btn, width: "100%" }} onClick={() => galRef.current?.click()}>🖼 Choose from Gallery</button> : <button key={kind} className={isPhone ? "btn ghost" : "btn"} style={{ ...btn, width: "100%" }} onClick={startWebcam}>💻 Laptop Webcam</button>)}
        </div>
        <p style={{ margin: "10px 0 0", fontSize: 13.5, lineHeight: 1.5, opacity: 0.78 }}>📷 Camera = your phone camera; clicked photo normally also stays in your phone gallery. Approve keeps a separate renamed copy here (<b>{fileName(cur.students[sel], cur.students)}</b>) for the Renamed Photos ZIP.</p>
        {webcam && <div style={{ marginTop: 12 }}><video ref={videoRef} autoPlay playsInline style={{ width: "100%", maxWidth: 480, borderRadius: 14 }} /><br /><button className="btn" style={btn} onClick={snapWebcam}>Click Photo</button></div>}
        {(pending || cur.students[sel].photo) && <div ref={previewRef} style={{ marginTop: 16, textAlign: "center" }}><div style={{ margin: "0 auto", width: "fit-content", maxWidth: "100%", overflow: "hidden", borderRadius: 16, border: "2px solid var(--accent)", background: "var(--surface2)", lineHeight: 0 }}><img src={pending || cur.students[sel].photo} alt="Student preview" style={{ display: "block", maxWidth: "100%", maxHeight: "46dvh", width: "auto", height: "auto", objectFit: "contain" }} /></div>
          <p style={{ margin: "12px 0", fontSize: 14.5, lineHeight: 1.5, opacity: 0.85 }}>{pending ? `Check photo, then Approve / Save — tracker keeps renamed copy ${fileName(cur.students[sel], cur.students)}.` : `Saved as ${fileName(cur.students[sel], cur.students)} — get all renamed photos from Renamed Photos ZIP.`}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {pending && <button className="btn" style={{ ...btn, flex: "1 1 220px", background: "var(--good)", color: "var(--good-ink)", fontSize: 16 }} disabled={busy} onClick={approve}>{busy ? "Saving…" : "✅ Approve / Save"}</button>}
            <button className="btn ghost" style={btn} onClick={saveToPhone}>⬇ Save this photo to phone</button>
            {cur.students[sel].done && <button className="btn ghost" style={btn} onClick={async () => { if (confirm("Remove this photo? Student will become Missing.")) await save({ ...cur, students: cur.students.map((x, j) => j === sel ? { ...x, done: false, photo: undefined } : x) }); }}>Remove Photo</button>}
          </div></div>}
      </div></div>}
    </>}
    <p style={{ margin: "18px 0 0", fontSize: 13, lineHeight: 1.55, opacity: 0.72 }}>🔒 {signedIn ? `Saved privately to your account for ${TRACKER_KEEP_DAYS} days, then auto-delete — download the ZIP before that.` : `Sign in first — work must save on the internet in your account for ${TRACKER_KEEP_DAYS} days. This browser is only a temporary cache.`}</p>
  </section>);
}
