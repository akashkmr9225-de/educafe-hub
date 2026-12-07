"use client";

import { Wordmark } from "./Brand";
import { useState, useEffect, createContext, useContext, Fragment } from "react";
import { AuthModal } from "./AuthModal";
import { watchAuthState } from "./runtime/auth-helpers";
import { TOOLS } from "@/data/tool-registry";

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
  const [who, setWho] = useState("");
  useEffect(
    () =>
      watchAuthState((s) => {
        setWho(s.profile ? s.profile.name : "");
      }),
    [],
  );
  return (
    <>
      <div className="langbar" role="group" data-i18n-aria="ariaLangGroup" aria-label="Language">
        <span className="langbar-right"><span className="grp">
          <button type="button" className="langbtn" id="langEn" aria-pressed="true">
            English
          </button>
          <button type="button" className="langbtn" id="langHi" aria-pressed="false">
            हिंदी
          </button>
        </span><span className="grp topbar-actions">{who ? <button type="button" className="langbtn signedin" onClick={auth?.openAuth}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" /></svg><span>{who}</span></button> : <button type="button" className="langbtn" onClick={auth?.openAuth}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" /></svg><span data-i18n="navSignin">Sign in</span></button>}</span></span>
      </div>
    </>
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
          <span data-i18n="heroTrust.trust2">Zero server load — fast even on old PCs</span>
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
          <span data-i18n="heroTrust.trust3">100% free — no limits, no watermark</span>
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

