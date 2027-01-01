// Optional Google Sign-In helper (Supabase Auth REST/OAuth, zero bundled keys).
// Tools are never gated behind sign-in. Until NEXT_PUBLIC_SUPABASE_URL and
// NEXT_PUBLIC_SUPABASE_ANON_KEY are configured in hosting env vars, the UI
// honestly reports setup pending and never simulates a logged-in session.

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

export interface GoogleSession {
  name: string;
  email: string;
  provider: "google";
}

const SESSION_KEY = "educafe_google_session";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export function getGoogleSession(): GoogleSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GoogleSession;
    if (parsed && parsed.email && parsed.provider === "google") return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

export function clearGoogleSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function startGoogleSignIn(): boolean {
  if (!isGoogleAuthConfigured() || typeof window === "undefined") return false;
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const url = `${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
  window.location.assign(url);
  return true;
}

export async function completeGoogleSignInFromHash(): Promise<GoogleSession | null> {
  if (!isGoogleAuthConfigured() || typeof window === "undefined") return null;
  if (!window.location.hash.includes("access_token=")) return null;
  const params = new URLSearchParams(window.location.hash.slice(1));
  const token = params.get("access_token");
  if (!token) return null;

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY,
      },
    });
    if (!res.ok) return null;
    const user = (await res.json()) as {
      email?: string;
      user_metadata?: { full_name?: string; name?: string };
    };
    if (!user.email) return null;
    const session: GoogleSession = {
      name: user.user_metadata?.full_name || user.user_metadata?.name || user.email.split("@")[0],
      email: user.email,
      provider: "google",
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    return session;
  } catch {
    return null;
  }
}
