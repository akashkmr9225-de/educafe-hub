"use client";

import { Wordmark } from "./Brand";
import { useState, useEffect, useSyncExternalStore, createContext, useContext, Fragment } from "react";
import { MotionConfig, motion } from "motion/react";
import { AuthModal } from "./AuthModal";
import { watchAuthState } from "./runtime/auth-helpers";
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
  const [who, setWho] = useState("");
  useEffect(
    () =>
      watchAuthState((s) => {
        setWho(s.profile ? s.profile.name : "");
      }),
    [],
  );

  // Mobile breakpoint: on ≤767px show compact profile button, on desktop show full name
  const isMobile = typeof window !== "undefined" && window.innerWidth <= 767;

  return (
    <MotionConfig reducedMotion="user">
      <div className="langbar" role="group" data-i18n-aria="ariaLangGroup" aria-label="Language">
        <span className="langbar-left"><span className="grp lang-squash-grp">
          <button type="button" className="langbtn lang-squash-btn" id="langEn" aria-pressed={activeLang === "en"}>
            {activeLang === "en" && !prefersReduced && (
              <motion.span
                layoutId="lang-toggle-indicator"
                className="lang-squash-plate"
                style={{ borderRadius: 4 }}
                transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
                aria-hidden="true"
              />
            )}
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
            {activeLang === "hi" && !prefersReduced && (
              <motion.span
                layoutId="lang-toggle-indicator"
                className="lang-squash-plate"
                style={{ borderRadius: 4 }}
                transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
                aria-hidden="true"
              />
            )}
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
        </span></span>
        {/* Compact profile/sign-in on the right - mobile wraps to new line, desktop stays inline */}
        <span className="langbar-profile">
          {isMobile ? (
            // Mobile: compact right-aligned profile button with initials
            <button
              type="button"
              className="langbtn lang-profile-btn"
              aria-pressed={!!who}
              onClick={auth?.openAuth}
              style={{
                minHeight: 44,
                padding: "0 12px",
                borderRadius: 12,
                background: who ? "var(--surface)" : "var(--accent)",
                color: who ? "var(--ink)" : "var(--accent-ink)",
                font: "inherit",
                fontWeight: 700,
                fontSize: 15,
                cursor: "pointer",
                whiteSpace: "nowrap",
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexShrink: 0,
              }}
            >
              {who ? (
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ fontWeight: 700, color: "var(--accent)" }}>
                    {who[0]}
                  </span>
                  {who.length > 1 && (
                    <span style={{ color: "var(--ink2)", fontSize: 12, whiteSpace: "nowrap" }}>
                      {who.slice(-1)}
                    </span>
                  )}
                </div>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
                </svg>
              )}
              {who?.length > 12 && (
                <span style={{
                  marginLeft: 4,
                  fontSize: 10,
                  color: "var(--ink2)",
                  background: "var(--surface)",
                  borderRadius: 8,
                  padding: "1px 4px",
                  whiteSpace: "nowrap",
                }} data-i18n="navTruncated">
                  …
                </span>
              )}
            </button>
          ) : (
            // Desktop: full name + sign-in button inline
            who ? (
              <button type="button" className="langbtn signedin" onClick={auth?.openAuth}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
                </svg>
                <span>{who}</span>
              </button>
            ) : (
              <button type="button" className="langbtn" onClick={auth?.openAuth}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
                </svg>
                <span data-i18n="navSignin">Sign in</span>
              </button>
            )
          )}
        </span>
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