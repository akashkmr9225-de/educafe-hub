"use client";
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";

// EduCafe School ERP, inside the website (Sir's order 26 Nov 2026).
// Student records sync with a configured PocketBase back end
// (NEXT_PUBLIC_PB_URL, or http://127.0.0.1:8090 when running locally).
// When deployed on Cloudflare Pages without a remote back end URL (or when the
// back end is unreachable), staff can continue in Local Browser Mode so all
// ERP modules stay usable on this device.

type Rec = Record<string, string>;
type Db = {
  settings: Rec;
  students: Rec[];
  enquiries: Rec[];
  staff: Rec[];
  attendance: Record<string, Record<string, string>>;
  feeHeads: Rec[];
  payments: Rec[];
  exams: Rec[];
  certificates: Rec[];
  periods: Rec[];
  books: Rec[];
  issues: Rec[];
  routes: Rec[];
  ledger: Rec[];
  gate: Rec[];
  stock: Rec[];
  notices: Rec[];
};

const EMPTY: Db = {
  settings: { name: "", udise: "", board: "", session: "2026-27" },
  students: [], enquiries: [], staff: [], attendance: {}, feeHeads: [],
  payments: [], exams: [], certificates: [], periods: [], books: [],
  issues: [], routes: [], ledger: [], gate: [], stock: [], notices: [],
};

const KEY = "educafe-school-erp-v1";
const CLASSES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const MODULES = [
  { id: "dashboard", en: "Dashboard", hi: "डैशबोर्ड" },
  { id: "students", en: "Students", hi: "छात्र" },
  { id: "admissions", en: "Admissions", hi: "प्रवेश" },
  { id: "attendance", en: "Attendance", hi: "उपस्थिति" },
  { id: "fees", en: "Fees", hi: "शुल्क" },
  { id: "staff", en: "Staff and Payroll", hi: "कर्मचारी और वेतन" },
  { id: "exams", en: "Exams and Reports", hi: "परीक्षा और रिपोर्ट" },
  { id: "certificates", en: "Certificates", hi: "प्रमाणपत्र" },
  { id: "timetable", en: "Timetable", hi: "समय सारणी" },
  { id: "library", en: "Library", hi: "पुस्तकालय" },
  { id: "transport", en: "Transport", hi: "परिवहन" },
  { id: "accounts", en: "Accounts", hi: "लेखा" },
  { id: "gate", en: "Gate and Visitors", hi: "गेट और आगंतुक" },
  { id: "inventory", en: "Inventory", hi: "भंडार" },
  { id: "govt", en: "Government Reports", hi: "सरकारी रिपोर्ट" },
  { id: "notices", en: "Notices", hi: "सूचनाएँ" },
  { id: "settings", en: "School Setup", hi: "स्कूल सेटअप" },
] as const;

type ModId = (typeof MODULES)[number]["id"];

const S: Record<string, React.CSSProperties> = {
  shell: { display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" },
  side: { flex: "0 0 210px", display: "flex", flexDirection: "column", gap: 6 },
  navBtn: { textAlign: "left", padding: "10px 14px", borderRadius: 12, border: "1px solid var(--line, #DFD8CD)", background: "var(--surface, #FFFDF8)", color: "var(--ink, #1C1A17)", cursor: "pointer", fontWeight: 600, fontSize: 14.5 },
  navOn: { background: "#0F766E", color: "#FFFDF8", border: "1px solid #0F766E" },
  main: { flex: "1 1 320px", minWidth: 300 },
  hero: { background: "#0B4F4A", color: "#FFFDF8", borderRadius: 20, padding: "22px 24px", marginBottom: 16 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12 },
  stat: { background: "var(--surface, #FFFDF8)", border: "1px solid var(--line, #DFD8CD)", borderTop: "3px solid var(--accent, #0F766E)", borderRadius: 16, padding: "16px 18px" },
  statN: { fontSize: 26, fontWeight: 700, color: "var(--accent-deep, #0B4F4A)" },
  card: { background: "var(--surface, #FFFDF8)", border: "1px solid var(--line, #DFD8CD)", borderRadius: 18, padding: "18px 20px", marginBottom: 14 },
  input: { width: "100%", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--line-strong, #C9BFB0)", fontSize: 15, marginBottom: 10, background: "var(--surface, #FFFDF8)", color: "var(--ink, #1C1A17)" },
  row: { display: "flex", gap: 10, flexWrap: "wrap" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: { textAlign: "left", padding: "8px 10px", borderBottom: "2px solid var(--line, #DFD8CD)" },
  td: { padding: "8px 10px", borderBottom: "1px solid var(--line-soft, #ECE6DC)" },
  del: { border: "none", background: "none", color: "#b3261e", cursor: "pointer", fontWeight: 700 },
  small: { fontSize: 13, opacity: 0.8 },
};

function uid() { return Math.random().toString(36).slice(2, 9); }

// --- PocketBase back end (env-configured; safe on Cloudflare Pages HTTPS) ---
function resolvePbUrl(): string {
  const envUrl = (process.env.NEXT_PUBLIC_PB_URL || "").trim().replace(/\/+$/, "");
  if (envUrl) return envUrl;
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://127.0.0.1:8090";
    }
  }
  return "";
}

const STUDENT_FIELDS = ["name", "adm", "cls", "sec", "pen", "apaar", "rte", "phone", "gender", "dob", "category", "medium", "father", "mother", "address"];

async function pbApi(pbUrl: string, path: string, token: string, init?: RequestInit) {
  if (!pbUrl) throw new Error("No backend URL configured.");
  const res = await fetch(pbUrl + path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: token } : {}), ...(init?.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { message?: string }).message || "HTTP " + res.status);
  return data;
}

// audit_log entry on every student create/edit/delete
async function pbAudit(pbUrl: string, token: string, who: string, action: string, recordId: string, summary: string) {
  try {
    await pbApi(pbUrl, "/api/collections/audit_log/records", token, {
      method: "POST",
      body: JSON.stringify({ who, when: new Date().toISOString(), action, collection: "students", record: recordId, summary }),
    });
  } catch (e) {
    console.warn("audit_log write failed", e);
  }
}

function pbStudentFields(s: Rec): Rec {
  const f: Rec = {};
  STUDENT_FIELDS.forEach((k) => { f[k] = s[k] || ""; });
  return f;
}

async function pbListStudents(pbUrl: string, token: string): Promise<Rec[]> {
  const out: Rec[] = [];
  for (let page = 1; ; page++) {
    const res = await pbApi(pbUrl, "/api/collections/students/records?perPage=200&sort=-created&page=" + page, token);
    const items = (res as { items?: Rec[] }).items || [];
    out.push(...items);
    if (page >= ((res as { totalPages?: number }).totalPages || 1)) break;
  }
  return out;
}

async function pbCreateStudent(pbUrl: string, token: string, fields: Rec, who: string): Promise<Rec> {
  const rec = await pbApi(pbUrl, "/api/collections/students/records", token, { method: "POST", body: JSON.stringify(pbStudentFields(fields)) }) as Rec;
  await pbAudit(pbUrl, token, who, "create", String(rec.id), "created student " + (fields.name || "") + " (adm " + (fields.adm || "") + ")");
  return rec;
}

async function pbUpdateStudent(pbUrl: string, token: string, id: string, fields: Rec, who: string): Promise<Rec> {
  const rec = await pbApi(pbUrl, "/api/collections/students/records/" + id, token, { method: "PATCH", body: JSON.stringify(pbStudentFields(fields)) }) as Rec;
  await pbAudit(pbUrl, token, who, "edit", id, "edited student " + (fields.name || "") + " (adm " + (fields.adm || "") + ")");
  return rec;
}

async function pbDeleteStudentRec(pbUrl: string, token: string, id: string, name: string, who: string) {
  await pbApi(pbUrl, "/api/collections/students/records/" + id, token, { method: "DELETE" });
  await pbAudit(pbUrl, token, who, "delete", id, "deleted student " + name);
}

export function SchoolErpApp() {
  const [db, setDb] = useState<Db>(EMPTY);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState<ModId>("dashboard");
  const [form, setForm] = useState<Rec>({});
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attClass, setAttClass] = useState("I");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterClass, setFilterClass] = useState("All");
  const [filterEnqStatus, setFilterEnqStatus] = useState("All");
  const [filterEnqClass, setFilterEnqClass] = useState("All");
  const [importMsg, setImportMsg] = useState("");
  const [staged, setStaged] = useState<null | { recs: Rec[]; emptySkipped: number; dupDb: number; dupFile: number; noName: number; fileName: string }>(null);
  const [lastBatch, setLastBatch] = useState<string[]>([]);
  const [editingStudent, setEditingStudent] = useState<Rec | null>(null);
  const [auth, setAuth] = useState<{ email: string; role: string; mode: "remote" | "local" } | null>(null);
  const [pbUrl, setPbUrl] = useState("");
  const [pbState, setPbState] = useState<"checking" | "up" | "down" | "unconfigured">("checking");
  const [checkNonce, setCheckNonce] = useState(0);
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [login, setLogin] = useState<Rec>({});
  const [banner, setBanner] = useState("");
  const who = auth?.email || "";
  const isLocal = auth?.mode === "local";

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setDb({ ...EMPTY, ...(JSON.parse(raw) as Db) });
    } catch { /* start empty */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(db));
  }, [db, ready]);

  // Back end health check + restore a saved staff session.
  // Never calls http://127.0.0.1:8090 from a public HTTPS origin (Cloudflare Pages).
  useEffect(() => {
    const resolved = resolvePbUrl();
    setPbUrl(resolved);
    if (!resolved) {
      setPbState("unconfigured");
      return;
    }
    let cancelled = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    setPbState("checking");
    (async () => {
      try {
        const h = await fetch(resolved + "/api/health", { signal: ctrl.signal });
        if (!h.ok) throw new Error("health " + h.status);
        if (cancelled) return;
        setPbState("up");
      } catch {
        if (!cancelled) setPbState("down");
        return;
      } finally {
        clearTimeout(timer);
      }
      const token = localStorage.getItem("pb_token");
      if (!token) return;
      try {
        const me = await pbApi(resolved, "/api/collections/users/auth-refresh", token, { method: "POST", body: "{}" });
        if (cancelled) return;
        localStorage.setItem("pb_token", me.token);
        setAuth({ email: me.record.email, role: me.record.role || "office", mode: "remote" });
      } catch {
        if (!cancelled) localStorage.removeItem("pb_token"); // expired session — sign in again
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [checkNonce]);

  // Load students from the back end once signed in; offer a one-time upload
  // of students saved in this browser when the back end is still empty.
  useEffect(() => {
    if (!auth || auth.mode !== "remote" || pbState !== "up" || !pbUrl) return;
    let cancelled = false;
    (async () => {
      const token = localStorage.getItem("pb_token") || "";
      try {
        const list = await pbListStudents(pbUrl, token);
        if (cancelled) return;
        if (list.length === 0) {
          let localStudents: Rec[] = [];
          try {
            const raw = localStorage.getItem(KEY);
            localStudents = (raw ? (JSON.parse(raw) as Db).students : []) || [];
          } catch { /* none saved */ }
          if (localStudents.length > 0
            && confirm("Found " + localStudents.length + " students saved in this browser and none on the back end. Upload them to the back end now?")) {
            const created: Rec[] = [];
            for (let i = 0; i < localStudents.length; i += 25) {
              const done = await Promise.all(localStudents.slice(i, i + 25).map((s) => pbCreateStudent(pbUrl, token, s, auth.email)));
              created.push(...done);
              if (cancelled) return;
            }
            if (!cancelled) setDb((d) => ({ ...d, students: created } as Db));
            return;
          }
        }
        if (!cancelled) setDb((d) => ({ ...d, students: list } as Db));
      } catch (e) {
        if (!cancelled) setBanner("Could not load students from the back end. " + (e instanceof Error ? e.message : ""));
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth, pbState, pbUrl]);

  const set = (patch: Partial<Db>) => setDb((d) => ({ ...d, ...patch }));
  const addTo = (key: keyof Db, rec: Rec) => {
    const list = db[key] as Rec[];
    set({ [key]: [{ id: uid(), ...rec }, ...list] } as Partial<Db>);
    setForm({});
  };
  // Undo an import: delete the created records on the back end (or locally in local mode).
  const undoBatch = (ids: string[]) => {
    if (isLocal) {
      setDb((d) => ({ ...d, students: d.students.filter((s) => !ids.includes(s.id)) } as Db));
      return;
    }
    const token = localStorage.getItem("pb_token") || "";
    Promise.all(ids.map((id) => pbDeleteStudentRec(pbUrl, token, id, "", who).catch(() => { /* already gone */ })))
      .then(() => setDb((d) => ({ ...d, students: d.students.filter((s) => !ids.includes(s.id)) } as Db)))
      .catch(() => setBanner("Could not undo the import — remove leftover students from the Students page."));
  };
  const delFrom = (key: keyof Db, id: string) => {
    const list = db[key] as Rec[];
    set({ [key]: list.filter((r) => r.id !== id) } as Partial<Db>);
  };

  // Student writes go through the back end in remote mode, or localStorage in local browser mode.
  const guard = (fn: () => Promise<void>) => {
    fn().catch((e) => setBanner("Back end error — the change was NOT saved. " + (e instanceof Error ? e.message : String(e))));
  };
  const createStudentOnBackend = async (fields: Rec): Promise<Rec> => {
    if (isLocal) {
      const created: Rec = { id: uid(), ...pbStudentFields(fields) };
      setDb((d) => ({ ...d, students: [created, ...d.students] } as Db));
      return created;
    }
    const token = localStorage.getItem("pb_token") || "";
    const created = await pbCreateStudent(pbUrl, token, fields, who);
    setDb((d) => ({ ...d, students: [created, ...d.students] } as Db));
    return created;
  };
  const addStudent = (fields: Rec) => guard(async () => {
    await createStudentOnBackend(fields);
    setForm({});
  });
  const saveStudent = (id: string, fields: Rec) => guard(async () => {
    if (isLocal) {
      const updated: Rec = { id, ...pbStudentFields(fields) };
      setDb((d) => ({ ...d, students: d.students.map((s) => (s.id === id ? updated : s)) } as Db));
      return;
    }
    const token = localStorage.getItem("pb_token") || "";
    const updated = await pbUpdateStudent(pbUrl, token, id, fields, who);
    setDb((d) => ({ ...d, students: d.students.map((s) => (s.id === id ? updated : s)) } as Db));
  });
  const deleteStudent = (id: string) => guard(async () => {
    if (isLocal) {
      setDb((d) => ({ ...d, students: d.students.filter((x) => x.id !== id) } as Db));
      return;
    }
    const token = localStorage.getItem("pb_token") || "";
    const s = db.students.find((x) => x.id === id);
    await pbDeleteStudentRec(pbUrl, token, id, s?.name || "", who);
    setDb((d) => ({ ...d, students: d.students.filter((x) => x.id !== id) } as Db));
  });
  const importStudents = async (recs: Rec[]) => {
    if (isLocal) {
      const created = recs.map((s) => ({ id: uid(), ...pbStudentFields(s) }));
      setLastBatch((prev) => [...prev, ...created.map((c) => c.id)]);
      setDb((d) => ({ ...d, students: [...d.students, ...created] } as Db));
      return;
    }
    const token = localStorage.getItem("pb_token") || "";
    for (let i = 0; i < recs.length; i += 25) {
      const done = await Promise.all(recs.slice(i, i + 25).map((s) => pbCreateStudent(pbUrl, token, s, who)));
      setLastBatch((prev) => [...prev, ...done.map((c) => c.id)]);
      setDb((d) => ({ ...d, students: [...d.students, ...done] } as Db));
    }
  };
  const F = (name: string, ph: string, type = "text") => (
    <input style={S.input} type={type} placeholder={ph} value={form[name] || ""}
      onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
  );
  const AddBtn = ({ label, onClick }: { label: string; onClick: () => void }) => (
    <button className="btn" type="button" onClick={onClick}>{label}</button>
  );
  const Table = ({ cols, rows, onDel, onConvert, onViewStudent, onEdit }: { cols: (string | [string, string])[]; rows: Rec[]; onDel: (id: string) => void; onConvert?: (r: Rec) => void; onViewStudent?: (studentId: string) => void; onEdit?: (r: Rec) => void }) => (
    rows.length === 0 ? <p style={S.small}>No records yet.</p> : (
      <div style={{ overflowX: "auto" }}>
        <table style={S.table}>
          <thead><tr>{cols.map((c) => {
            if (typeof c === "string" && c === "Actions") return <th key="actions" style={S.th}>Actions</th>;
            const [k, label] = Array.isArray(c) ? c : [c, c];
            return <th key={k} style={S.th}>{label}</th>;
          })}<th style={S.th}></th></tr></thead>
          <tbody>{rows.map((r) => {
                      const hasActions = cols.some((c) => typeof c === "string" && c === "Actions");
                      return (
                        <tr key={r.id}>
                          {cols.map((c) => {
                            if (typeof c === "string" && c === "Actions") return null;
                            const [k, label] = Array.isArray(c) ? c : [c, c];
                            return <td key={k} style={S.td}>{r[k] || ""}</td>;
                          })}
                          {hasActions ? (
                                              <td style={S.td}>
                                                {r.convertedStudentId ? (
                                                  <button style={S.del} onClick={() => onViewStudent?.(r.convertedStudentId)} aria-label="View Student">
                                                    <span className="en-only">View Student</span>
                                                    <span className="hi-only">देखें छात्र</span>
                                                  </button>
                                                ) : (
                                                  <button style={S.del} onClick={() => onConvert?.(r)} aria-label="Convert">
                                                    <span className="en-only">Convert</span>
                                                    <span className="hi-only">कन्वर्ट</span>
                                                  </button>
                                                )}
                                                <button style={S.del} onClick={() => onDel(r.id)} aria-label="Delete">✕</button>
                                              </td>
) : (
                            <td style={S.td}>{onEdit && <button style={S.del} onClick={() => onEdit(r)} aria-label="Edit">Edit</button>}<button style={S.del} onClick={() => onDel(r.id)} aria-label="Delete">✕</button></td>
                          )}
                        </tr>
                      );
                    })}
          </tbody>
        </table>
      </div>
    )
  );

  const todayAtt = db.attendance[attDate] || {};
  const attTodayCount = Object.values(db.attendance[new Date().toISOString().slice(0, 10)] || {}).filter((v) => v === "P").length;

const filteredStudents = useMemo(() =>
  db.students.filter((s) => {
    const q = searchQuery.trim().toLowerCase();
    const fields = [s.name, s.adm, s.cls, s.sec, s.pen, s.apaar, s.phone, s.gender, s.dob, s.category, s.medium, s.father, s.mother, s.address];
    const matchesSearch = !q || fields.some((v) => v && v.toLowerCase().includes(q));
    const matchesClass = filterClass === "All" || s.cls === filterClass;
    return matchesSearch && matchesClass;
  }),
  [db, searchQuery, filterClass],
);


  const filteredEnquiries = useMemo(() =>
    db.enquiries.filter((e) => {
      const matchesStatus = filterEnqStatus === "All" || e.status === filterEnqStatus;
      const matchesClass = filterEnqClass === "All" || e.cls === filterEnqClass;
      return matchesStatus && matchesClass;
    }),

  [db, filterEnqStatus, filterEnqClass],
);

  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7); // YYYY-MM

  const filteredEnquiriesThisMonth = db.enquiries.filter((e) => {
    const ed = e.enquiryDate;
    return ed && ed.slice(0, 7) === currentMonth;
  }).length;

  const filteredAdmissionsThisMonth = db.enquiries.filter((e) => {
    const cd = e.convertedDate;
    return cd && cd.slice(0, 7) === currentMonth;
  }).length;

  const filteredFollowUps = db.enquiries.filter((e) => e.status === "Follow-up").length;

  const feesCollected = db.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const ledgerBal = db.ledger.reduce((sum, e) => sum + (e.kind === "Expense" ? -1 : 1) * (Number(e.amount) || 0), 0);

  const stats = useMemo(() => [
    { en: "Total students", hi: "कुल छात्र", n: String(db.students.length) },
    { en: "Staff", hi: "कर्मचारी", n: String(db.staff.length) },
    { en: "Present today", hi: "आज उपस्थित", n: String(attTodayCount) },
    { en: "Fees collected", hi: "शुल्क वसूली", n: "₹" + feesCollected.toLocaleString("en-IN") },
    { en: "Ledger balance", hi: "खाता शेष", n: "₹" + ledgerBal.toLocaleString("en-IN") },
    { en: "Books issued", hi: "जारी पुस्तकें", n: String(db.issues.length) },
    { en: "Enquiries this month", hi: "इस माह enquiries", n: String(filteredEnquiriesThisMonth) },
    { en: "Admissions this month", hi: "इस माह admissions", n: String(filteredAdmissionsThisMonth) },
    { en: "Follow-ups pending", hi: "लंबित अनुवर्ती", n: String(filteredFollowUps) },
  ], [db, attTodayCount, feesCollected, ledgerBal, now]);
  const mod = MODULES.find((m) => m.id === view)!;

  const handleBackup = () => {
    const blob = new Blob([JSON.stringify(db)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "educafe-erp-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const handleRestore = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (r) => {
        try {
          const result = r.target!.result ? JSON.parse(r.target!.result as string) : {};
          if (confirm("Replace all ERP data with this backup?")) {
            setDb(result as Db);
          }
        } catch {
          alert("Invalid backup file");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const suggestAdmissionNumber = () => {
    const existingNumbers = db.students
      .map((s) => s.adm)
      .filter((a) => a && /^BWS\d+$/.test(a))
      .map((a) => Number(a.replace("BWS", "")));
    if (existingNumbers.length === 0) return "BWS1001";
    const max = Math.max(...existingNumbers);
    return `BWS${max + 1}`;
  };


  const FIELD_NAMES = ["name", "adm", "cls", "sec", "pen", "apaar", "rte", "phone", "gender", "dob", "category", "medium", "father", "mother", "address"] as const;

  const buildColMap = (headers: string[]): Record<string, number> => {
    const map: Record<string, number> = {};
    headers.forEach((h, idx) => {
      const key = h.trim().toLowerCase();
      if (FIELD_NAMES.includes(key as (typeof FIELD_NAMES)[number])) {
        map[key] = idx;
      }
    });
    return map;
  };

  const excelDateToYmd = (val: unknown): string => {
    if (typeof val === "number" && !isNaN(val)) {
      const utcDays = Math.floor(val - 25569);
      const date = new Date(utcDays * 86400 * 1000);
      return date.toISOString().slice(0, 10);
    }
    return String(val || "").trim();
  };

  const isRowEmpty = (row: unknown[], colMap: Record<string, number>): boolean => {
    return FIELD_NAMES.every((f) => {
      const idx = colMap[f];
      const v = idx !== undefined ? row[idx] : "";
      return v === undefined || v === null || String(v).trim() === "";
    });
  };

  const handleConvertToStudent = (enq: Rec) => {
    if (enq.convertedStudentId) return;
    const existingAdm = db.students.find((s) => s.name === enq.name && s.cls === enq.cls);
    if (existingAdm) return;

    const admNo = suggestAdmissionNumber();
    guard(async () => {
      const created = await createStudentOnBackend({
        name: enq.name,
        adm: admNo,
        cls: enq.cls || "I",
        phone: enq.phone || "",
      });
      set({
        enquiries: db.enquiries.map((e) =>
          e.id === enq.id ? { ...e, status: "Admitted", convertedStudentId: created.id, convertedDate: new Date().toISOString().slice(0, 10) } : e
        ),
      });
    });
  };

  const doLogin = async () => {
    if (isLoggingIn) return;
    setLoginError("");
    setIsLoggingIn(true);
    try {
      const res = await pbApi(pbUrl, "/api/collections/users/auth-with-password", "", {
        method: "POST",
        body: JSON.stringify({ identity: login.email || "", password: login.password || "" }),
      }) as { token: string; record: Rec & { email?: string; role?: string } };
      localStorage.setItem("pb_token", res.token);
      setLogin({});
      setBanner("");
      setAuth({ email: res.record.email || "", role: res.record.role || "office", mode: "remote" });
    } catch (e) {
      setLoginError("Login failed — check the email and password. " + (e instanceof Error ? e.message : ""));
    } finally {
      setIsLoggingIn(false);
    }
  };
  const enterLocalMode = () => {
    setBanner("");
    setLoginError("");
    setAuth({ email: "local-browser", role: "device", mode: "local" });
  };
  const doLogout = () => {
    if (!isLocal) localStorage.removeItem("pb_token");
    setAuth(null);
    setLogin({});
    setBanner("");
    setLoginError("");
  };

  if (!auth) {
    return (
      <div style={{ maxWidth: 440, margin: "48px auto", padding: 24, border: "1.5px solid var(--line, #DFD8CD)", borderRadius: 18, background: "var(--surface, #FFFDF8)" }}>
        <h2 style={{ textAlign: "center", marginBottom: 12 }}>
          <span className="en-only">EduCafe School ERP — Access</span>
          <span className="hi-only">EduCafe स्कूल ERP — प्रवेश</span>
        </h2>
        {pbState === "unconfigured" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "var(--ink2, #50625a)", fontSize: 15, margin: "0 0 14px" }}>
              <span className="en-only">
                No remote PocketBase server URL is configured for this Cloudflare Pages build (NEXT_PUBLIC_PB_URL). You can open the full ERP in Local Browser Mode right now — all records stay saved on this device.
              </span>
              <span className="hi-only">
                इस Cloudflare Pages बिल्ड के लिए कोई रिमोट PocketBase सर्वर URL (NEXT_PUBLIC_PB_URL) सेट नहीं है। आप अभी लोकल ब्राउज़र मोड में पूरा ERP खोल सकते हैं — सभी रिकॉर्ड इसी डिवाइस पर सहेजे जाएँगे।
              </span>
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button className="btn" type="button" style={{ width: "100%" }} onClick={enterLocalMode}>
                <span className="en-only">Continue in Local Browser Mode</span>
                <span className="hi-only">लोकल ब्राउज़र मोड में जारी रखें</span>
              </button>
              <button className="btn ghost" type="button" style={{ width: "100%" }} onClick={() => setCheckNonce((n) => n + 1)}>
                <span className="en-only">Retry backend check</span>
                <span className="hi-only">बैकएंड दोबारा जाँचें</span>
              </button>
            </div>
          </div>
        )}
        {pbState === "down" && (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "#b3261e", margin: "0 0 14px", fontSize: 15 }}>
              <span className="en-only">
                Back end server ({pbUrl}) is not reachable right now. Start the server and retry, or continue in Local Browser Mode on this device.
              </span>
              <span className="hi-only">
                बैकएंड सर्वर ({pbUrl}) अभी उपलब्ध नहीं है। सर्वर चालू करके दोबारा जाँचें, या इसी डिवाइस पर लोकल ब्राउज़र मोड में जारी रखें।
              </span>
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button className="btn" type="button" style={{ width: "100%" }} onClick={enterLocalMode}>
                <span className="en-only">Continue in Local Browser Mode</span>
                <span className="hi-only">लोकल ब्राउज़र मोड में जारी रखें</span>
              </button>
              <button className="btn ghost" type="button" style={{ width: "100%" }} onClick={() => setCheckNonce((n) => n + 1)}>
                <span className="en-only">Retry connection</span>
                <span className="hi-only">कनेक्शन दोबारा जाँचें</span>
              </button>
            </div>
          </div>
        )}
        {pbState === "checking" && (
          <div className="erp-skel" aria-live="polite" aria-busy="true">
            <span className="erp-skel-bar" />
            <span className="erp-skel-bar is-short" />
            <p style={{ textAlign: "center", margin: "10px 0 0", fontSize: 14, opacity: 0.8 }}>
              <span className="en-only">Checking backend…</span>
              <span className="hi-only">बैकएंड की जाँच हो रही है…</span>
            </p>
          </div>
        )}
        {pbState === "up" && (
          <form onSubmit={(e) => { e.preventDefault(); void doLogin(); }}>
            {loginError && <p style={{ color: "#b3261e", textAlign: "center" }}>{loginError}</p>}
            <input style={S.input} type="email" placeholder="Staff email" value={login.email || ""}
              onChange={(e) => setLogin({ ...login, email: e.target.value })} />
            <input style={S.input} type="password" placeholder="Password" value={login.password || ""}
              onChange={(e) => setLogin({ ...login, password: e.target.value })} />
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button className={`btn erp-btn-prog${isLoggingIn ? " is-busy" : ""}`} type="submit" disabled={isLoggingIn} style={{ width: "100%" }}>
                {isLoggingIn ? <span className="erp-btn-prog-bar" aria-hidden="true" /> : null}
                <span className="en-only">{isLoggingIn ? "Signing in…" : "Sign in"}</span>
                <span className="hi-only">{isLoggingIn ? "साइन इन हो रहा है…" : "साइन इन"}</span>
              </button>
              <button className="btn ghost" type="button" style={{ width: "100%" }} onClick={enterLocalMode}>
                <span className="en-only">Use Local Browser Mode</span>
                <span className="hi-only">लोकल ब्राउज़र मोड इस्तेमाल करें</span>
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div>
      <div style={S.hero}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: "clamp(22px,3.4vw,30px)" }}>
              {db.settings.name || "EduCafe School ERP"}
            </h2>
            <p style={{ margin: 0, opacity: 0.9 }}>
              {isLocal ? (
                <>
                  <span className="en-only">Session {db.settings.session}{db.settings.board ? " · " + db.settings.board : ""}{db.settings.udise ? " · UDISE " + db.settings.udise : ""}. Local browser mode — records are saved in this browser on this device only.</span>
                  <span className="hi-only">सत्र {db.settings.session}{db.settings.board ? " · " + db.settings.board : ""}{db.settings.udise ? " · UDISE " + db.settings.udise : ""}। लोकल ब्राउज़र मोड — रिकॉर्ड केवल इसी डिवाइस के ब्राउज़र में सहेजे जाते हैं।</span>
                </>
              ) : (
                <>
                  <span className="en-only">Session {db.settings.session}{db.settings.board ? " · " + db.settings.board : ""}{db.settings.udise ? " · UDISE " + db.settings.udise : ""}. Signed in as {auth.email} ({auth.role}). Student records are stored on the school back end.</span>
                  <span className="hi-only">सत्र {db.settings.session}{db.settings.board ? " · " + db.settings.board : ""}{db.settings.udise ? " · UDISE " + db.settings.udise : ""}। {auth.email} ({auth.role}) के रूप में साइन इन। छात्र रिकॉर्ड स्कूल बैकएंड पर सहेजे जाते हैं।</span>
                </>
              )}
            </p>
          </div>
          <button className="btn" type="button" onClick={doLogout}>
            <span className="en-only">{isLocal ? "Exit local mode" : "Logout"}</span>
            <span className="hi-only">{isLocal ? "लोकल मोड बंद करें" : "लॉग आउट"}</span>
          </button>
        </div>
      </div>
      {banner && (
        <div style={{ background: "#fdecea", border: "1px solid #b3261e", color: "#8c1d18", borderRadius: 12, padding: "10px 14px", marginBottom: 14 }}>
          {banner}
        </div>
      )}
      <div style={S.shell}>
        <nav style={S.side} aria-label="ERP modules">
          {MODULES.map((m) => (
            <button key={m.id} style={{ ...S.navBtn, ...(view === m.id ? S.navOn : {}) }}
              onClick={() => { setView(m.id); setForm({}); }}>
              <span className="en-only">{m.en}</span><span className="hi-only">{m.hi}</span>
            </button>
          ))}
        </nav>
        <div style={S.main}>
          <h3 style={{ marginTop: 0 }}>
            <span className="en-only">{mod.en}</span><span className="hi-only">{mod.hi}</span>
          </h3>

          {view === "dashboard" && (
                      <div>
                        {!db.settings.name && (
                          <div style={S.card}><strong>Set up your school first.</strong>
                            <p style={S.small}>Open School Setup, add your school name, UDISE code, board and session, then add students.</p></div>
                        )}
                        <div style={S.grid}>
                          {stats.map((s) => (
                            <div key={s.en} style={S.stat}>
                              <div style={S.statN}>{s.n}</div>
                              <div style={S.small}><span className="en-only">{s.en}</span><span className="hi-only">{s.hi}</span></div>
                            </div>
                          ))}
                          <div style={S.stat}>
                            <div style={S.statN}>{db.enquiries.length}</div>
                            <div style={S.small}><span className="en-only">Enquiries</span><span className="hi-only">Enquiries</span></div>
                          </div>
                        </div>
                        <div style={{...S.card, marginTop: 12}}>
                          <div style={{ ...S.row, gap: 6, flexWrap: "wrap" }}>
                            <div>
                              <div style={S.statN}>{db.enquiries.filter((e) => e.status === "Admitted").length}</div>
                              <div style={S.small}><span className="en-only">Admissions</span><span className="hi-only">Admissions</span></div>
                            </div>
                            <div>
                              <div style={S.statN}>{db.enquiries.filter((e) => e.status === "Follow-up").length}</div>
                              <div style={S.small}><span className="en-only">Follow-ups</span><span className="hi-only">Follow-ups</span></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

          {view === "settings" && (
            <div style={S.card}>
              {F("name", "School name")}{F("udise", "UDISE code")}{F("board", "Board (CBSE / BSEB / other)")}
              {F("session", "Session, e.g. 2026-27")}
              <AddBtn label="Save school setup" onClick={() => set({ settings: { ...db.settings, ...form } })} />
              <p style={S.small}>Current: {db.settings.name || "not set"} · {db.settings.udise || ""} · {db.settings.board || ""} · {db.settings.session}</p>
              <button className="btn" onClick={handleBackup}>Backup</button>
              <button className="btn ghost" onClick={handleRestore} style={{ marginLeft: 8 }}>Restore</button>
            </div>
          )}

          {view === "students" && (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input style={{ ...S.input, width: "calc(100% - 160px)" }} type="text" placeholder="Search by name, admission, class, section, PEN, APAAR, phone, father, mother or address" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                <select style={{ ...S.input, width: 140, marginLeft: 12 }} value={filterClass} onChange={(e) => setFilterClass(e.target.value)}>
                  <option value="All">All</option>
                  {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {editingStudent && (
                <div style={S.card}>
{F("name", "Student name")}{F("adm", "Admission number")}{F("cls", "Class (I to XII)")}{F("sec", "Section")}
                {F("pen", "PEN number")}{F("apaar", "APAAR ID")}{F("rte", "RTE: Yes / No")}{F("phone", "Guardian phone")}
<div style={{display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10}}>
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Gender</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>लिंग</span>
  <input style={S.input} type="text" placeholder="Gender" value={form.gender || ""} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>DOB</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>जन्म तिथि</span>
  <input style={S.input} type="date" value={form.dob || ""} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Category</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>जाति / वर्ग</span>
  <select style={S.input} value={form.category || ""} onChange={(e) => setForm({ ...form, category: e.target.value })}>
    <option value="General">General</option><option value="OBC">OBC</option><option value="SC">SC</option><option value="ST">ST</option><option value="EWS">EWS</option>
  </select>
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Medium</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>अध्ययन माध्यम</span>
  <select style={S.input} value={form.medium || ""} onChange={(e) => setForm({ ...form, medium: e.target.value })}>
    <option value="Hindi">Hindi</option><option value="English">English</option>
  </select>
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Father</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>पिता का नाम</span>
  <input style={S.input} type="text" placeholder="Father" value={form.father || ""} onChange={(e) => setForm({ ...form, father: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Mother</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>माँ का नाम</span>
  <input style={S.input} type="text" placeholder="Mother" value={form.mother || ""} onChange={(e) => setForm({ ...form, mother: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Address</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>पता</span>
  <input style={S.input} type="text" placeholder="Address" value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} />
</div>
                  <AddBtn label="Save changes" onClick={() => { saveStudent(editingStudent.id, form); setEditingStudent(null); setForm({}); }} />
                  <AddBtn label="Cancel" onClick={() => { setEditingStudent(null); setForm({}); }} />
                </div>
              )}
              <div style={S.card}>
                <Table cols={[["name", "Name"], ["adm", "Adm No"], ["cls", "Class"], ["sec", "Sec"], ["pen", "PEN"], ["apaar", "APAAR"], ["rte", "RTE"], ["phone", "Phone"], ["gender", "Gender"], ["category", "Category"]]}
                  rows={filteredStudents} onDel={(id) => deleteStudent(id)} onEdit={(r) => { setEditingStudent(r); setForm({ ...r }); }} />
              </div>
              <div style={S.card}>
                <div style={S.row}>
                  <AddBtn label="Export CSV" onClick={() => {
                  const csvRows = db.students.map((s) => [s.name, s.adm, s.cls, s.sec, s.pen, s.apaar, s.rte, s.phone, s.gender, s.dob, s.category, s.medium, s.father, s.mother, s.address].map((c) => `"${c}"`).join(",")).join("\n");
                  const blob = new Blob(["name,adm,cls,sec,pen,apaar,rte,phone,gender,dob,category,medium,father,mother,address\n" + csvRows], { type: "text/csv" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "students.csv";
                  a.click();
                  URL.revokeObjectURL(url);
                }} />
                </div>
              </div>
            </div>
          )}

          {view === "admissions" && (
                      <div>
                        <div style={S.card}>
                          <div style={S.cardHeader}>New Admission</div>
{F("name", "Student name")}{F("adm", "Admission number")}{F("cls", "Class (I to XII)")}{F("sec", "Section")}
                {F("pen", "PEN number")}{F("apaar", "APAAR ID")}{F("rte", "RTE: Yes / No")}{F("phone", "Guardian phone")}
<div style={{display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10}}>
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Gender</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>लिंग</span>
  <input style={S.input} type="text" placeholder="Gender" value={form.gender || ""} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>DOB</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>जन्म तिथि</span>
  <input style={S.input} type="date" value={form.dob || ""} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Category</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>जाति / वर्ग</span>
  <select style={S.input} value={form.category || ""} onChange={(e) => setForm({ ...form, category: e.target.value })}>
    <option value="General">General</option><option value="OBC">OBC</option><option value="SC">SC</option><option value="ST">ST</option><option value="EWS">EWS</option>
  </select>
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Medium</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>अध्ययन माध्यम</span>
  <select style={S.input} value={form.medium || ""} onChange={(e) => setForm({ ...form, medium: e.target.value })}>
    <option value="Hindi">Hindi</option><option value="English">English</option>
  </select>
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Father</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>पिता का नाम</span>
  <input style={S.input} type="text" placeholder="Father" value={form.father || ""} onChange={(e) => setForm({ ...form, father: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Mother</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>माँ का नाम</span>
  <input style={S.input} type="text" placeholder="Mother" value={form.mother || ""} onChange={(e) => setForm({ ...form, mother: e.target.value })} />
  <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Address</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>पता</span>
  <input style={S.input} type="text" placeholder="Address" value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} />
</div>
                          <AddBtn label="Admit student" onClick={() => form.name && addStudent(form)} />
                        </div>
                        <div style={S.card}>
                          <div style={S.cardHeader}>Bulk Admission</div>
                          <div style={S.row}>
                            <AddBtn label="Import Excel or CSV" onClick={() => {
                  setImportMsg("");
                  setStaged(null);
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = ".xlsx, .csv";
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (r) => {
                      const extension = file.name ? file.name.substring(file.name.lastIndexOf(".") + 1).toLowerCase() : "";
                      let imported = 0;
                      let emptySkipped = 0;
                      const newRecs: Rec[] = [];
                      if (extension === "xlsx") {
                        const data = r.target!.result instanceof ArrayBuffer ? r.target!.result : new ArrayBuffer(0);
                        const workbook = XLSX.read(data, { type: "array", cellDates: true });
                        const firstSheetName = workbook.SheetNames[0];
                        const worksheet = workbook.Sheets[firstSheetName];
                        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, dateNF: "yyyy-mm-dd" });
                        if (rows.length > 0) {
                          const headers = (rows[0] as unknown[]).map((h) => String(h || "").trim());
                          const colMap = buildColMap(headers);
                          const get = (row: unknown[], f: string): string => colMap[f] !== undefined ? String(row[colMap[f]] || "").trim() : "";
                          for (let i = 1; i < rows.length; i++) {
                            const row = rows[i] as unknown[];
                            if (isRowEmpty(row, colMap)) { emptySkipped++; continue; }
                            if (get(row, "name") === "Example Student Name") continue;
                            newRecs.push({
                              name: get(row, "name"), adm: get(row, "adm"), cls: get(row, "cls"), sec: get(row, "sec"), pen: get(row, "pen"), apaar: get(row, "apaar"), rte: get(row, "rte"), phone: get(row, "phone"), gender: get(row, "gender"), dob: excelDateToYmd(get(row, "dob")), category: get(row, "category"), medium: get(row, "medium"), father: get(row, "father"), mother: get(row, "mother"), address: get(row, "address"),
                            });
                            imported++;
                          }
                        }
                      } else {
                        const text = r.target!.result as string;
                        const allLines = text.split("\n").filter((l) => l.trim() !== "");
                        if (allLines.length > 0) {
                          const headers = allLines[0].split(",").map((h) => h.replace(/^"|"$/g, "").trim());
                          const colMap = buildColMap(headers);
                          const get = (values: string[], f: string): string => colMap[f] !== undefined ? (values[colMap[f]] || "").trim() : "";
                          allLines.slice(1).forEach((line) => {
                            const values = line.replace(/^"|"$/g, "").split(",").map((v) => v.replace(/^"|"$/g, ""));
                            if (isRowEmpty(values, colMap)) { emptySkipped++; return; }
                            if (get(values, "name") === "Example Student Name") return;
                            newRecs.push({ name: get(values, "name"), adm: get(values, "adm"), cls: get(values, "cls"), sec: get(values, "sec"), pen: get(values, "pen"), apaar: get(values, "apaar"), rte: get(values, "rte"), phone: get(values, "phone"), gender: get(values, "gender"), dob: get(values, "dob"), category: get(values, "category"), medium: get(values, "medium"), father: get(values, "father"), mother: get(values, "mother"), address: get(values, "address") });
                            imported++;
                          });
                        }
                      }
                      const seen = new Set<string>();
                      const existing = new Set<string>();
                      const keyOf = (name: string, adm: string, dob: string, phone: string): string => adm ? "a:" + adm.trim().toLowerCase() : "n:" + name.trim().toLowerCase() + "|" + dob + "|" + phone;
                      db.students.forEach((s) => existing.add(keyOf(s.name || "", s.adm || "", s.dob || "", s.phone || "")));
                      let dupDb = 0;
                      let dupFile = 0;
                      let noName = 0;
                      const clean: Rec[] = [];
                      newRecs.forEach((rec) => {
                        if (!rec.name) { noName++; return; }
                        const k = keyOf(rec.name, rec.adm, rec.dob, rec.phone);
                        if (existing.has(k)) { dupDb++; return; }
                        if (seen.has(k)) { dupFile++; return; }
                        seen.add(k);
                        clean.push(rec);
                      });
                      setStaged({ recs: clean, emptySkipped, dupDb, dupFile, noName, fileName: file.name });
                      setImportMsg("File checked - nothing imported yet. " + clean.length + " new students ready" + (dupDb > 0 ? ", " + dupDb + " already in the ERP (skipped)" : "") + (dupFile > 0 ? ", " + dupFile + " repeated inside the file (skipped)" : "") + (noName > 0 ? ", " + noName + " rows without a name (skipped)" : "") + (emptySkipped > 0 ? ", " + emptySkipped + " empty rows skipped" : "") + ". Review below, then Confirm import.");
                    };
                    if (file.name.toLowerCase().endsWith(".xlsx")) reader.readAsArrayBuffer(file); else reader.readAsText(file);
                  };
                  input.click();
                }} />
                            <AddBtn label="Download Excel Template" onClick={() => {
                const headers = ["name", "adm", "cls", "sec", "pen", "apaar", "rte", "phone", "gender", "dob", "category", "medium", "father", "mother", "address"];
                const example = ["Example Student Name", "BWS1001", "V", "A", "12345678901", "123456789012", "No", "9876543210", "Male", "2010-01-01", "OBC", "Hindi", "Rajesh Kumar", "Sunita Devi", "123 Main Street"];
                const worksheet = XLSX.utils.aoa_to_sheet([headers, example]);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
                XLSX.writeFile(workbook, "Student Import Template.xlsx");
              }} />
                          </div>
                          {importMsg && (<div style={{ ...S.small, color: "#0F766E", marginTop: 8 }}>{importMsg}</div>)}
                          {staged && (
                            <div style={{ marginTop: 10 }}>
                              <div style={S.small}>From {staged.fileName}: {staged.recs.length} new students ready. First names: {staged.recs.slice(0, 5).map((r) => r.name).join(", ")}{staged.recs.length > 5 ? " ..." : ""}</div>
                              <div style={S.row}>
                                <AddBtn label="Confirm import" onClick={() => {
                                  const recs = staged.recs; const fileName = staged.fileName;
                                  setStaged(null);
                                  guard(async () => {
                                    await importStudents(recs);
                                    setImportMsg("Imported " + recs.length + " students from " + fileName + ".");
                                  });
                                }} />
                                <AddBtn label="Cancel" onClick={() => { setStaged(null); setImportMsg("Import cancelled - nothing was added."); }} />
                              </div>
                            </div>
                          )}
                          {lastBatch.length > 0 && (
                            <div style={{ marginTop: 8 }}>
                              <AddBtn label={"Undo last import (" + lastBatch.length + " students)"} onClick={() => { undoBatch(lastBatch); setImportMsg("Last import undone - " + lastBatch.length + " students removed."); setLastBatch([]); }} />
                            </div>
                          )}
                        </div>
                        <div style={S.card}>
                          <div style={S.cardHeader}>Admission Enquiry</div>
                          <div style={{display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10}}>
                            {F("name", "Child name")}<span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Child name</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>बच्चे का नाम</span>
                            {F("cls", "Class sought")}<span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Class sought</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>आवश्यक कक्षा</span>
                            {F("parent", "Parent name")}<span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Parent name</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>माता-पिता का नाम</span>
                            {F("phone", "Phone")}<span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Phone</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>फोन</span>
                          </div>
                          <div style={{display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10}}>
                            <select style={S.input} value={form.source || ""} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                              <option value="">Source</option>
                              <option value="Walk-in">Walk-in</option>
                              <option value="Phone">Phone</option>
                              <option value="Referral">Referral</option>
                              <option value="Website">Website</option>
                            </select>
                            <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Source</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>स्रोत</span>
                            <select style={S.input} value={form.status || ""} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                              <option value="">Status</option>
                              <option value="New">New</option>
                              <option value="Follow-up">Follow-up</option>
                              <option value="Admitted">Admitted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                            <span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Status</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>स्थिति</span>
                          </div>
                          {F("enquiryDate", "Enquiry date", "date")}<span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Enquiry date</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}> enquiry तिथि</span>
                          {F("notes", "Notes")}<span className="en-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>Notes</span><span className="hi-only" style={{fontSize: 12, color: "var(--ink, #1C1A17)"}}>टिप्पणी</span>
                          <AddBtn label="Add enquiry" onClick={() => form.name && addTo("enquiries", form)} />
                        </div>
                        <div style={S.card}>
                          <div style={{ ...S.row, gap: 6, flexWrap: "wrap" }}>
                            <select style={S.input} value={filterEnqStatus || "All"} onChange={(e) => setFilterEnqStatus(e.target.value)}>
                              <option value="All">Status filter: All</option>
                              <option value="New">New</option>
                              <option value="Follow-up">Follow-up</option>
                              <option value="Admitted">Admitted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                            <select style={S.input} value={filterEnqClass || "All"} onChange={(e) => setFilterEnqClass(e.target.value)}>
                              <option value="All">Class filter: All</option>
                              {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                          </div>
                          <Table cols={[["name", "Child"], ["cls", "Class"], ["parent", "Parent"], ["phone", "Phone"], ["source", "Source"], ["status", "Status"], ["enquiryDate", "Date"], ["notes", "Notes"], "Actions"]} rows={filteredEnquiries} onDel={(id) => delFrom("enquiries", id)} onConvert={handleConvertToStudent} onViewStudent={() => setView("students")} />
                        </div>
                        <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                          <AddBtn label="Export CSV" onClick={() => {
                            const csvRows = db.enquiries.map((e) => [e.name, e.cls, e.parent, e.phone, e.source || "", e.status, e.enquiryDate || "", e.notes || ""].map((c) => `"${c}"`).join(",")).join("\n");
                            const blob = new Blob(["name,cls,parent,phone,source,status,enquiryDate,notes\n" + csvRows], { type: "text/csv" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = "enquiries.csv";
                            a.click();
                            URL.revokeObjectURL(url);
                          }} />
                          <AddBtn label="Download Excel Template" onClick={() => {
                            const headers = ["name", "cls", "parent", "phone", "source", "status", "enquiryDate", "notes"];
                            const example = ["Example Student Name", "V", "Rajesh Kumar", "9876543210", "Walk-in", "New", "2024-01-15", "Initial enquiry"];
                            const worksheet = XLSX.utils.aoa_to_sheet([headers, example]);
                            const workbook = XLSX.utils.book_new();
                            XLSX.utils.book_append_sheet(workbook, worksheet, "Enquiries");
                            XLSX.writeFile(workbook, "Enquiry Import Template.xlsx");
                          }} />
                          <AddBtn label="Export Excel" onClick={() => {
                            const headers = ["name", "cls", "parent", "phone", "source", "status", "enquiryDate", "notes"];
                            const rows = db.enquiries.map((e) => [e.name, e.cls, e.parent, e.phone, e.source || "", e.status, e.enquiryDate || "", e.notes || ""]);
                           const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
                            const workbook = XLSX.utils.book_new();
                            XLSX.utils.book_append_sheet(workbook, worksheet, "Enquiries");
                            XLSX.writeFile(workbook, "Enquiries.xlsx");
                          }} />
                        </div>
                      </div>
                    )}

          {view === "attendance" && (
            <div style={S.card}>
              <div style={S.row}>
                <input style={{ ...S.input, maxWidth: 180 }} type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} />
                <select style={{ ...S.input, maxWidth: 140 }} value={attClass} onChange={(e) => setAttClass(e.target.value)}>
                  {CLASSES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {db.students.filter((s) => s.cls === attClass).length === 0 && <p style={S.small}>No students in class {attClass} yet.</p>}
              {db.students.filter((s) => s.cls === attClass).map((s) => (
                <div key={s.id} style={{ ...S.row, justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #e4ece4" }}>
                  <span>{s.name} ({s.adm || ""})</span>
                  <span>
                    {(["P", "A"] as const).map((v) => (
                      <button key={v} className={todayAtt[s.id] === v ? "btn" : "btn ghost"} style={{ marginLeft: 6 }}
                        onClick={() => set({ attendance: { ...db.attendance, [attDate]: { ...todayAtt, [s.id]: v } } })}>
                        {v === "P" ? "Present" : "Absent"}
                      </button>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          )}

          {view === "fees" && (
            <div>
              <div style={S.card}>
                <strong>Fee heads</strong>
                {F("head", "Fee head, e.g. Tuition")}{F("amount", "Amount (₹)", "number")}
                <AddBtn label="Add fee head" onClick={() => form.head && addTo("feeHeads", form)} />
                <Table cols={[["head", "Head"], ["amount", "₹"]]} rows={db.feeHeads} onDel={(id) => delFrom("feeHeads", id)} />
              </div>
              <div style={S.card}>
                <strong>Collect fee</strong>
                {F("student", "Student name")}{F("head", "Fee head")}{F("amount", "Amount (₹)", "number")}{F("date", "Date", "date")}
                <AddBtn label="Record payment" onClick={() => form.student && addTo("payments", form)} />
                <p style={S.small}>Collected so far: ₹{feesCollected.toLocaleString("en-IN")}</p>
                <Table cols={[["student", "Student"], ["head", "Head"], ["amount", "₹"], ["date", "Date"]]} rows={db.payments} onDel={(id) => delFrom("payments", id)} />
                <div style={{ marginTop: 12 }}>
                  {db.payments.map((p) => (
                    <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid #e4ece4" }}>
                      <span style={S.small}>{p.student} - {p.head} - ₹{p.amount}</span>
                      <button className="btn" onClick={() => {
                        const win = window.open("", "_blank");
                        if (!win) return;
                        win.document.write(`
                          <html><body style="font-family:sans-serif;padding:40px;">
                            <h2 style="text-align:center;">${db.settings.name || "School Receipt"}</h2>
                            <hr/>
                            <p><strong>Student:</strong> ${p.student}</p>
                            <p><strong>Fee Head:</strong> ${p.head}</p>
                            <p><strong>Amount:</strong> ₹${p.amount}</p>
                            <p><strong>Date:</strong> ${p.date}</p>
                            <p style="margin-top:40px;text-align:right;">Signature</p>
                          </body></html>
                        `);
                        win.document.close();
                        win.print();
                      }}>Print Receipt</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {view === "staff" && (
            <div>
              <div style={S.card}>
                {F("name", "Staff name")}{F("role", "Role: Teacher / Office / Other")}{F("phone", "Phone")}{F("salary", "Monthly salary (₹)", "number")}
                <AddBtn label="Add staff" onClick={() => form.name && addTo("staff", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["name", "Name"], ["role", "Role"], ["phone", "Phone"], ["salary", "Salary ₹"]]} rows={db.staff} onDel={(id) => delFrom("staff", id)} />
              </div>
            </div>
          )}

          {view === "exams" && (
            <div>
              <div style={S.card}>
                {F("exam", "Exam name")}{F("student", "Student name")}{F("subject", "Subject")}{F("marks", "Marks", "number")}{F("max", "Max marks", "number")}
                <AddBtn label="Add marks" onClick={() => form.student && addTo("exams", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["exam", "Exam"], ["student", "Student"], ["subject", "Subject"], ["marks", "Marks"], ["max", "Max"]]} rows={db.exams} onDel={(id) => delFrom("exams", id)} />
              </div>
              <div style={{ marginTop: 12 }}>
                {db.students.map((student) => {
                  const studentExams = db.exams.filter((e) => e.student === student.name);
                  const total = studentExams.reduce((sum, e) => sum + (Number(e.marks) || 0), 0);
                  const maxTotal = studentExams.reduce((sum, e) => sum + (Number(e.max) || 0), 0);
                  const percentage = maxTotal > 0 ? (total / maxTotal * 100).toFixed(1) : "0.0";
                  return (
                    <div key={student.id} style={{ marginBottom: 16, padding: 12, border: "1px solid #d8e2d8", borderRadius: 12 }}>
                      <h4 style={{ margin: 0, fontSize: 14 }}>{student.name}</h4>
                      <p style={{ margin: "6px 0", fontSize: 13 }}>School: {db.settings.name || "EduCafe School"}</p>
                      <p style={{ margin: "4px 0", fontSize: 13 }}><strong>Subjects:</strong></p>
                      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13 }}>
                        {studentExams.map((e) => (
                          <li key={e.id} style={{ margin: "4px 0" }}>{e.subject}: {e.marks}/{e.max}</li>
                        ))}
                      </ul>
                      <p style={{ margin: "8px 0", fontWeight: 600, fontSize: 14 }}>Total: {total}/{maxTotal} — {percentage}%</p>
                      <button className="btn" onClick={() => {
                        const win = window.open("", "_blank");
                        if (!win) return;
                        win.document.write(String()
                          .concat("<html><body style='font-family:sans-serif;padding:40px;'>")
                          .concat("<h2 style='text-align:center;'>").concat(db.settings.name || "EduCafe School").concat("</h2>")
                          .concat("<p>Report Card - ").concat(student.name).concat("</p>")
                          .concat("<p>School: ").concat(db.settings.name || "EduCafe School").concat("</p>")
                          .concat("<p><strong>Subjects:</strong></p>")
                          .concat("<ul style='margin:0;padding-left:20;font-size:13;'>")
                          .concat(studentExams.map((e) => "<li style='margin:4px 0;'>" + e.subject + ": " + String(e.marks) + "/" + String(e.max) + "</li>").join(""))
                          .concat("</ul>")
                          .concat("<p style='margin:8px 0;font-weight:600;font-size:14;text-align:right;'>Total: ").concat(String(total)).concat("/").concat(String(maxTotal)).concat(" — ").concat(String(percentage)).concat("%</p>")
                          .concat("</body></html>"));
                      win.document.close();
                        win.print();
                      }}>Report Card</button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === "certificates" && (
            <div>
              <div style={S.card}>
                {F("student", "Student name")}{F("type", "Type: TC / Bonafide / Character")}{F("date", "Date", "date")}{F("note", "Note")}
                <AddBtn label="Issue certificate" onClick={() => form.student && addTo("certificates", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["student", "Student"], ["type", "Type"], ["date", "Date"], ["note", "Note"]]} rows={db.certificates} onDel={(id) => delFrom("certificates", id)} />
              </div>
              <div style={{ marginTop: 12 }}>
                {db.certificates.map((cert) => (
                  <div key={cert.id} style={{ marginBottom: 16, padding: 12, border: "1px solid #d8e2d8", borderRadius: 12 }}>
                    <button className="btn" onClick={() => {
                      const printContent = String()
                        .concat("<html><body style='font-family:sans-serif;padding:40px;'>")
                        .concat("<h2 style='text-align:center;'>").concat(db.settings.name || "EduCafe School").concat("</h2>")
                        .concat("<p>").concat(cert.type).concat("</p>")
                        .concat("<p>Student: ").concat(cert.student).concat("</p>")
                        .concat("<p>Date: ").concat(cert.date).concat("</p>")
                        .concat(cert.note ? "<p>Note: ".concat(cert.note).concat("</p>") : "")
                        .concat("</body></html>");
                      const win = window.open("", "_blank");
                      if (!win) return;
                      win.document.write(printContent);
                      win.document.close();
                      win.print();
                    }}>Print Certificate</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === "timetable" && (
            <div>
              <div style={S.card}>
                {F("cls", "Class")}{F("day", "Day")}{F("period", "Period number")}{F("subject", "Subject")}{F("teacher", "Teacher")}
                <AddBtn label="Add period" onClick={() => form.cls && addTo("periods", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["cls", "Class"], ["day", "Day"], ["period", "Period"], ["subject", "Subject"], ["teacher", "Teacher"]]} rows={db.periods} onDel={(id) => delFrom("periods", id)} />
              </div>
            </div>
          )}

          {view === "library" && (
            <div>
              <div style={S.card}>
                <strong>Books</strong>
                {F("title", "Book title")}{F("copies", "Copies", "number")}
                <AddBtn label="Add book" onClick={() => form.title && addTo("books", form)} />
                <Table cols={[["title", "Title"], ["copies", "Copies"]]} rows={db.books} onDel={(id) => delFrom("books", id)} />
              </div>
              <div style={S.card}>
                <strong>Issue book</strong>
                {F("title", "Book title")}{F("student", "Student name")}{F("date", "Issue date", "date")}
                <AddBtn label="Issue" onClick={() => form.title && addTo("issues", form)} />
                <Table cols={[["title", "Book"], ["student", "Student"], ["date", "Date"]]} rows={db.issues} onDel={(id) => delFrom("issues", id)} />
              </div>
            </div>
          )}

          {view === "transport" && (
            <div>
              <div style={S.card}>
                {F("route", "Route name")}{F("stop", "Stop")}{F("student", "Student name")}
                <AddBtn label="Add stop / student" onClick={() => form.route && addTo("routes", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["route", "Route"], ["stop", "Stop"], ["student", "Student"]]} rows={db.routes} onDel={(id) => delFrom("routes", id)} />
              </div>
            </div>
          )}

          {view === "accounts" && (
            <div>
              <div style={S.card}>
                {F("kind", "Kind: Income / Expense")}{F("label", "Label")}{F("amount", "Amount (₹)", "number")}{F("date", "Date", "date")}
                <AddBtn label="Add entry" onClick={() => form.label && addTo("ledger", form)} />
                <p style={S.small}>Balance: ₹{ledgerBal.toLocaleString("en-IN")}</p>
              </div>
              <div style={S.card}>
                <Table cols={[["kind", "Kind"], ["label", "Label"], ["amount", "₹"], ["date", "Date"]]} rows={db.ledger} onDel={(id) => delFrom("ledger", id)} />
              </div>
            </div>
          )}

          {view === "gate" && (
            <div>
              <div style={S.card}>
                {F("name", "Visitor / student name")}{F("purpose", "Purpose")}{F("time", "Time")}
                <AddBtn label="Add entry" onClick={() => form.name && addTo("gate", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["name", "Name"], ["purpose", "Purpose"], ["time", "Time"]]} rows={db.gate} onDel={(id) => delFrom("gate", id)} />
              </div>
            </div>
          )}

          {view === "inventory" && (
            <div>
              <div style={S.card}>
                {F("item", "Item")}{F("qty", "Quantity", "number")}{F("note", "Note")}
                <AddBtn label="Add item" onClick={() => form.item && addTo("stock", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["item", "Item"], ["qty", "Qty"], ["note", "Note"]]} rows={db.stock} onDel={(id) => delFrom("stock", id)} />
              </div>
            </div>
          )}

          {view === "govt" && (
            <div style={S.card}>
              <p><strong>UDISE+ readiness:</strong> {db.students.length} students, {db.students.filter((s) => s.pen).length} with PEN, {db.students.filter((s) => s.adm).length} with admission number.</p>
              <p><strong>APAAR:</strong> {db.students.filter((s) => s.apaar).length} students have an APAAR ID recorded, {db.students.filter((s) => !s.apaar).length} without.</p>
              <p><strong>RTE:</strong> {db.students.filter((s) => (s.rte || "").toLowerCase() === "yes").length} students marked RTE Yes.</p>
              <p style={S.small}>Add PEN, APAAR and RTE on each student record in Students, and these counts stay ready for the government portals.</p>
            </div>
          )}

          {view === "notices" && (
            <div>
              <div style={S.card}>
                {F("title", "Notice title")}{F("date", "Date", "date")}{F("body", "Notice text")}
                <AddBtn label="Add notice" onClick={() => form.title && addTo("notices", form)} />
              </div>
              <div style={S.card}>
                <Table cols={[["title", "Title"], ["date", "Date"], ["body", "Text"]]} rows={db.notices} onDel={(id) => delFrom("notices", id)} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
