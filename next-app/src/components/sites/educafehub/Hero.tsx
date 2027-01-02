"use client";

import { Wordmark } from "./Brand";
import { useState, useEffect, useSyncExternalStore, createContext, useContext, Fragment } from "react";
import { MotionConfig, motion } from "motion/react";
import { AuthModal } from "./AuthModal";
import { getAuthState, watchAuthState } from "./runtime/auth-helpers";
import { getGoogleSession } from "./runtime/supabase-auth";
import { getLang, onLangChange } from "./runtime/state";
import { TOOLS } from "@/data/tool-registry";
import { useHydratedReducedMotion } from "./HomeMotion";

// Load-triggered staggered reveal for hero elements (Wordmark + trust badges).
// Same class pattern as ScrollReveal, but the hero is above the fold, so the
// reveal fires on load instead of on scroll. Double rAF guarantees the hidden
// state paints first, so the CSS transition runs instead of snapping.
function useHeroReveal() {
  const [armed, setArmed] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setArmed(true);
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setRevealed(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

  return { armed, revealed };
}

const AuthContext = createContext<{ openAuth: () => void } | null>(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [showAuth, setShowAuth] = useState(false);
  // OAuth return must never look blank: open the card immediately so
  // "Processing login…" / success / error is visible on screen.
  useEffect(() => { if (/access_token|error|type=recovery/.test(window.location.hash)) setShowAuth(true); }, []);
  const openAuth = () => setShowAuth(true);
  const closeAuth = () => setShowAuth(false);
  return (
    <AuthContext.Provider value={{ openAuth }}>
      {children}
      <AuthModal open={showAuth} onClose={closeAuth} />
    </AuthContext.Provider>
  );
}

export function LanguageBar() {
  const auth = useAuth();
  const prefersReduced = useHydratedReducedMotion();
  const activeLang = useSyncExternalStore(onLangChange, getLang, () => "en" as const);
  const [who, setWho] = useState(() => { try { return getGoogleSession()?.name || getAuthState().profile?.name || ""; } catch { return ""; } }); const [avatar, setAvatar] = useState(() => { try { return getGoogleSession()?.avatar || ""; } catch { return ""; } });
  useEffect(() => {
    const sync = (s?: { profile: { name: string } | null }) => {
      let g: ReturnType<typeof getGoogleSession> = null;
      try { g = getGoogleSession(); } catch {}
      setWho(g?.name || s?.profile?.name || getAuthState().profile?.name || (g?.email ? String(g.email).split("@")[0] : ""));
      setAvatar(g?.avatar || "");
    };
    sync();
    const off = watchAuthState(sync);
    const onA = () => sync();
    window.addEventListener("educafe-auth", onA);
    window.addEventListener("focus", onA);
    window.addEventListener("pageshow", onA);
    document.addEventListener("visibilitychange", onA);
    const iv = setInterval(sync, 1500);
    return () => { off(); window.removeEventListener("educafe-auth", onA); window.removeEventListener("focus", onA); window.removeEventListener("pageshow", onA); document.removeEventListener("visibilitychange", onA); clearInterval(iv); };
  }, []);
  // Compact profile pill: first name only (full name stays in the profile menu),
  // so language + profile fit one neat row on a phone, profile right-aligned.
  const firstName = who.trim().split(/\s+/)[0] || "";
  const profileIcon = avatar ? (<img src={avatar} alt="" width={26} height={26} referrerPolicy="no-referrer" style={{ width: 26, height: 26, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />) : who ? (<span aria-hidden style={{width:26,height:26,borderRadius:"50%",display:"grid",placeItems:"center",background:"var(--teal,#0F766E)",color:"#FFFDF8",fontSize:11,fontWeight:800,flexShrink:0}}>{who.trim().split(/\s+/).map(x=>x[0]).slice(0,2).join("").toUpperCase()}</span>) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" /></svg>
  );
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#main"><span className="en-only">Skip to main content</span><span className="hi-only">मुख्य सामग्री पर जाएँ</span></a>
      <div className="langbar" role="group" data-i18n-aria="ariaLangGroup" aria-label="Language">
        <span className="langbar-right"><span className="grp lang-squash-grp">
          <button type="button" className="langbtn lang-squash-btn" id="langEn" aria-pressed={activeLang === "en"}>
            {activeLang === "en" && !prefersReduced ? (
              <motion.span
                layoutId="lang-toggle-indicator"
                className="lang-squash-plate"
                style={{ borderRadius: 4 }}
                transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
                aria-hidden="true"
              />
            ) : null}
            <motion.span
              key={activeLang === "en" ? "en-on" : "en-off"}
              className="lang-squash-lbl"
              initial={activeLang === "en" && !prefersReduced ? { transform: "scale(1.1, 0.88)" } : false}
              animate={{ transform: "scale(1, 1)" }}
              transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.45 }}
            >
              English
            </motion.span>
          </button>
          <button type="button" className="langbtn lang-squash-btn" id="langHi" aria-pressed={activeLang === "hi"}>
            {activeLang === "hi" && !prefersReduced ? (
              <motion.span
                layoutId="lang-toggle-indicator"
                className="lang-squash-plate"
                style={{ borderRadius: 4 }}
                transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
                aria-hidden="true"
              />
            ) : null}
            <motion.span
              key={activeLang === "hi" ? "hi-on" : "hi-off"}
              className="lang-squash-lbl"
              initial={activeLang === "hi" && !prefersReduced ? { transform: "scale(1.1, 0.88)" } : false}
              animate={{ transform: "scale(1, 1)" }}
              transition={{ type: "spring", stiffness: 520, damping: 22, mass: 0.45 }}
            >
              हिंदी
            </motion.span>
          </button>
        </span><span className="grp topbar-actions" style={{marginLeft:"auto"}}>{who ? <button type="button" className="langbtn signedin" data-profile-pill="compact" data-signin-topright="box" style={{display:"inline-flex",alignItems:"center",gap:7,minHeight:44,padding:"9px 18px",borderRadius:999,border:"1.5px solid var(--teal,#0F766E)",background:"var(--surface,#FFFDF8)",color:"var(--teal-dark,#0B4F4A)",fontWeight:700,fontSize:15,boxShadow:"0 2px 10px rgba(11,79,74,.14)",cursor:"pointer",maxWidth:"min(52vw,240px)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}} title={who} aria-haspopup="dialog" aria-label={`Profile: ${who}`} onClick={auth?.openAuth}>{profileIcon}<span style={{overflow:"hidden",textOverflow:"ellipsis"}}>{who}</span><span aria-hidden style={{fontSize:11,opacity:.65}}>▾</span></button> : <button type="button" className="langbtn" data-profile-pill="compact" data-signin-topright="box" style={{display:"inline-flex",alignItems:"center",gap:7,minHeight:44,padding:"9px 18px",borderRadius:999,border:"1.5px solid var(--teal,#0F766E)",background:"var(--surface,#FFFDF8)",color:"var(--teal-dark,#0B4F4A)",fontWeight:700,fontSize:15,boxShadow:"0 2px 10px rgba(11,79,74,.14)",cursor:"pointer",maxWidth:"min(52vw,240px)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}} aria-haspopup="dialog" onClick={auth?.openAuth}>{profileIcon}<span data-i18n="navSignin">Sign in</span></button>}</span></span>
      </div>
    </MotionConfig>
  );
}

export function Intro() {
  const { armed, revealed } = useHeroReveal();

  return (
    <div className="intro">
      <div className={armed ? (revealed ? "rv in" : "rv") : undefined} style={{ transitionDelay: "0ms" }}>
        <Wordmark />
      </div>
      <div className="trustrow">
        <span className={armed ? (revealed ? "trust rv in" : "trust rv") : "trust"} style={{ transitionDelay: "120ms" }}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6l7-3z" />
            <path d="M9 12l2 2 4-4" />
          </svg>{" "}
          <span data-i18n="heroTrust.trust1">
            Photos never leave this computer — everything runs in the browser
          </span>
        </span>
        <span className={armed ? (revealed ? "trust rv in" : "trust rv") : "trust"} style={{ transitionDelay: "200ms" }}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
          </svg>{" "}
          <span data-i18n="heroTrust.trust2">
            Zero server load — fast even on old PCs
          </span>
        </span>
        <span className={armed ? (revealed ? "trust rv in" : "trust rv") : "trust"} style={{ transitionDelay: "280ms" }}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 3" />
          </svg>{" "}
          <span data-i18n="heroTrust.trust3">
            100% free — no limits, no watermark
          </span>
        </span>
      </div>
    </div>
  );
}

export function ToolTicker() {
  const runEn = (
    <span className="tick-run en-only" aria-hidden="true">
      {TOOLS.map((t) => (
        <Fragment key={t.slug}>
          {t.nameEn}
          <span className="tick-sep">·</span>
        </Fragment>
      ))}
    </span>
  );
  const runHi = (
    <span className="tick-run hi-only" aria-hidden="true">
      {TOOLS.map((t) => (
        <Fragment key={t.slug}>
          {t.nameHi}
          <span className="tick-sep">·</span>
        </Fragment>
      ))}
    </span>
  );
  return (
    <div className="tick" aria-hidden="true">
      <div className="tick-track">
        {runEn}
        {runEn}
        {runHi}
        {runHi}
      </div>
    </div>
  );
}