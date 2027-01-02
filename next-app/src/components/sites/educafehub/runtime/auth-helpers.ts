export interface Profile {
  name: string;
  contact: string;
  kind: "school" | "cafe";
}

export interface AuthState {
  profile: Profile | null;
}

const PK = "educafehub_profile";

let listeners: ((state: AuthState) => void)[] = [];

export function getAuthState(): AuthState {
  try {
    const v = localStorage.getItem(PK);
    if (v) {
      const p = JSON.parse(v) as Profile;
      if (p?.name) return { profile: p };
    }
  } catch {}
  // Real sign-in (Google / email / OTP / redirect) stores the Supabase
  // session under this key — the header must read it too, otherwise it
  // keeps showing "Sign in" after a successful login.
  if (typeof window === "undefined") return { profile: null };
  const stores: Storage[] = [];
  try { stores.push(window.localStorage); } catch {}
  try { stores.push(window.sessionStorage); } catch {}
  for (const store of stores) {
    try {
      const raw = store.getItem("educafe_google_session");
      if (!raw) continue;
      const s = JSON.parse(raw);
      if (s?.email) {
        return {
          profile: {
            name: s.name || String(s.email).split("@")[0],
            contact: s.email,
            kind: "school",
          },
        };
      }
    } catch {}
  }
  return { profile: null };
}

export function setAuthState(profile: Profile): void {
  try {
    localStorage.setItem(PK, JSON.stringify(profile));
  } catch {}
  listeners.forEach((l) => l({ profile }));
}

export function clearAuthState(): void {
  try {
    localStorage.removeItem(PK);
  } catch {}
  listeners.forEach((l) => l({ profile: null }));
}

export function getAuthProfile(): Profile | null {
  return getAuthState().profile;
}

export function watchAuthState(fn: (state: AuthState) => void): () => void {
  listeners.push(fn);
  fn(getAuthState());
  // Supabase sign-in/out fires "educafe-auth"; another tab fires "storage".
  // Re-read immediately so every header flips Sign in <-> profile at once.
  const sync = () => fn(getAuthState());
  try {
    window.addEventListener("educafe-auth", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);
  } catch {}
  return () => {
    listeners = listeners.filter((l) => l !== fn);
    try {
      window.removeEventListener("educafe-auth", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    } catch {}
  };
}