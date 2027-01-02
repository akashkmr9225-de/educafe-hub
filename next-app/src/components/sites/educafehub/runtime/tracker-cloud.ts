// Student Photo Tracker account storage (Sir, 2 Jan 2027): signed-in users'
// sessions + photos sync to Supabase private bucket "tracker-photos" and
// table "tracker_sessions" (RLS: own rows/files only). Kept 30 days, then
// auto-deleted. Device (IndexedDB) copy always remains as fallback.
import { getGoogleSession } from "./supabase-auth";

const SUPABASE_URL = ((process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim() || "https://onvrzukyqpqvbuuwpvpe.supabase.co").replace(/\/+$/, "");
const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim() || "sb_publishable_FysWGl_z2-pdYQVS8W5g3A_QRvIVP-_";
export const TRACKER_KEEP_DAYS = 30;
const DAY = 86400000;
export const trackerExpiry = (s: { created: number; expires?: number }) => s.expires || s.created + TRACKER_KEEP_DAYS * DAY;
export const daysLeft = (s: { created: number; expires?: number }) => Math.ceil((trackerExpiry(s) - Date.now()) / DAY);

type AnySession = { id: string; name: string; created: number; updated: number; expires?: number; lastSynced?: number; students: { done: boolean; photo?: string; sync?: "synced" | "pending" | "failed"; photoSize?: number; [k: string]: unknown }[]; [k: string]: unknown };
export type TrackerSyncResult = { ok: boolean; photoOk: boolean[]; syncedAt: number; error?: string };

async function freshToken(): Promise<{ id: string; token: string } | null> {
  const s = getGoogleSession();
  if (!s?.id || !s.access_token) return null;
  if (s.expires_at && s.expires_at < Date.now() + 60000 && s.refresh_token) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, { method: "POST", headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
      if (res.ok) {
        const d = await res.json();
        const next = { ...s, access_token: d.access_token, refresh_token: d.refresh_token || s.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000 };
        window.localStorage.setItem("educafe_google_session", JSON.stringify(next));
        return { id: s.id, token: d.access_token };
      }
    } catch { /* fall through with old token */ }
  }
  return { id: s.id, token: s.access_token };
}
const H = (token: string) => ({ apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` });

export async function syncTrackerSessionDetailed(session: AnySession, blobOf: (dataUrl: string) => Blob): Promise<TrackerSyncResult> {
  const none = session.students.map(() => false);
  const auth = await freshToken(); if (!auth) return { ok: false, photoOk: none, syncedAt: 0, error: "Sign-in expired — sign in again, your lists stay safe on this device." };
  const expires = trackerExpiry(session);
  if (expires < Date.now()) return { ok: false, photoOk: none, syncedAt: 0, error: "This list passed its 30-day time." };
  // Upload each done photo to the private bucket under own folder.
  // Per-photo results drive the Synced / Pending / Failed badge per student.
  const blobs = session.students.map(st => st.done && st.photo ? blobOf(st.photo) : null);
  let uploadError = "";
  const uploads = await Promise.all(session.students.map(async (st, i) => {
    if (!st.done || !st.photo || !blobs[i]) return true;
    const path = `${auth.id}/${session.id}/${i}.jpg`;
    try { const r = await fetch(`${SUPABASE_URL}/storage/v1/object/tracker-photos/${path}`, { method: "POST", headers: { ...H(auth.token), "Content-Type": "image/jpeg", "x-upsert": "true" }, body: blobs[i] });
      if (!r.ok && !uploadError) uploadError = `Photo upload failed (${r.status}): ${(await r.text()).slice(0, 160)}`;
      return r.ok; } catch (e) { if (!uploadError) uploadError = `Photo upload failed: ${e instanceof Error ? e.message : "network error"}`; return false; }
  }));
  if (uploads.some(ok => !ok)) return { ok: false, photoOk: uploads, syncedAt: 0, error: uploadError };
  const syncedAt = Date.now();
  const data = { ...session, expires, lastSynced: syncedAt, students: session.students.map((st, i) => ({ ...st, photo: undefined, sync: st.done && st.photo ? "synced" : st.sync, photoSize: blobs[i]?.size ?? st.photoSize, photoPath: st.done && st.photo ? `${auth.id}/${session.id}/${i}.jpg` : undefined })) };
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tracker_sessions?on_conflict=id`, {
      method: "POST",
      headers: { ...H(auth.token), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify({ id: session.id, user_id: auth.id, name: session.name, data, created_at: new Date(session.created).toISOString(), updated_at: new Date(session.updated).toISOString(), expires_at: new Date(expires).toISOString() }),
    });
    return { ok: res.ok, photoOk: uploads, syncedAt: res.ok ? syncedAt : 0, error: res.ok ? undefined : `List save failed (${res.status}): ${(await res.text()).slice(0, 160)}` };
  } catch (e) { return { ok: false, photoOk: uploads, syncedAt: 0, error: `List save failed: ${e instanceof Error ? e.message : "network error"}` }; }
}
export async function syncTrackerSession(session: AnySession, blobOf: (dataUrl: string) => Blob): Promise<boolean> {
  return (await syncTrackerSessionDetailed(session, blobOf)).ok;
}

async function deleteCloud(auth: { id: string; token: string }, id: string, photoPaths: string[]) {
  if (photoPaths.length) await fetch(`${SUPABASE_URL}/storage/v1/object/tracker-photos`, { method: "DELETE", headers: { ...H(auth.token), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: photoPaths }) }).catch(() => {});
  await fetch(`${SUPABASE_URL}/rest/v1/tracker_sessions?id=eq.${id}`, { method: "DELETE", headers: H(auth.token) }).catch(() => {});
}
export async function deleteTrackerCloudSession(session: AnySession): Promise<void> {
  const auth = await freshToken(); if (!auth) return;
  await deleteCloud(auth, session.id, session.students.map((_, i) => `${auth.id}/${session.id}/${i}.jpg`));
}

const blobToDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(b); });

// Load account sessions, auto-delete expired ones (files + row), download photos.
export async function fetchTrackerCloudSessionsDetailed(): Promise<{ sessions: AnySession[]; error?: string }> {
  const auth = await freshToken(); if (!auth) return { sessions: [], error: "Sign-in expired — sign in again." };
  let res: Response;
  try { res = await fetch(`${SUPABASE_URL}/rest/v1/tracker_sessions?select=id,data,expires_at&order=updated_at.desc`, { headers: H(auth.token) }); }
  catch (e) { return { sessions: [], error: `Account lists could not load: ${e instanceof Error ? e.message : "network error"}` }; }
  if (!res.ok) return { sessions: [], error: `Account lists could not load (${res.status}): ${(await res.text()).slice(0, 160)}` };
  const rows = (await res.json()) as { id: string; data: AnySession; expires_at: string }[];
  const out: AnySession[] = [];
  for (const row of rows) {
    const s = row.data; if (!s?.students) continue;
    s.expires = s.expires || Date.parse(row.expires_at) || trackerExpiry(s);
    const paths = s.students.map((st) => (st as { photoPath?: string }).photoPath).filter(Boolean) as string[];
    if (s.expires < Date.now()) { await deleteCloud(auth, row.id, paths); continue; }
    await Promise.all(s.students.map(async (st) => {
      const p = (st as { photoPath?: string }).photoPath;
      if (!p) return;
      try {
        const r = await fetch(`${SUPABASE_URL}/storage/v1/object/tracker-photos/${p}`, { headers: H(auth.token) });
        if (r.ok) { const b = await r.blob(); st.photo = await blobToDataUrl(b); st.photoSize = b.size; st.sync = "synced"; }
        else st.sync = "failed";
      } catch { st.sync = "failed"; /* photo stays missing on this device; list still loads */ }
    }));
    out.push(s);
  }
  return { sessions: out };
}
export async function fetchTrackerCloudSessions(): Promise<AnySession[]> {
  return (await fetchTrackerCloudSessionsDetailed()).sessions;
}
