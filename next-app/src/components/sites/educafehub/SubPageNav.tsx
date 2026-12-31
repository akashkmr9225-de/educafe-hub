"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Grid2x2, User, X } from "lucide-react";
import site from "@/content/site.json";
import { TOOLS } from "@/data/tool-registry";
import { useAuth } from "./Hero";
import { watchAuthState } from "./runtime/auth-helpers";
import { getLang, onLangChange, setLang } from "./runtime/state";
import { MOTION_EASE, MagneticButton, useHydratedReducedMotion } from "./HomeMotion";

export function SubPageNav({ activePath }: { activePath?: string }) {
  const auth = useAuth();
  const prefersReduced = useHydratedReducedMotion();
  const activeLang = useSyncExternalStore(onLangChange, getLang, () => "en" as const);
  const [who, setWho] = useState("");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuId = useId();

  useEffect(
    () =>
      watchAuthState((s) => {
        setWho(s.profile ? s.profile.name : "");
      }),
    [],
  );

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      const items = Array.from(rootRef.current?.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]') ?? []);
      if (!items.length) return;
      const idx = items.indexOf(document.activeElement as HTMLAnchorElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(idx + 1) % items.length]?.focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(idx <= 0 ? items.length : idx) - 1]?.focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        items[0]?.focus();
      } else if (e.key === "End") {
        e.preventDefault();
        items[items.length - 1]?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="im-sub-nav-outer">
      <header className="im-sub-nav">
        <div className="im-sub-nav-left" ref={rootRef}>
          <button
            ref={triggerRef}
            type="button"
            className="im-sub-menu-btn"
            aria-expanded={open}
            aria-controls={menuId}
            aria-haspopup="menu"
            onClick={() => setOpen((v) => !v)}
          >
            <Grid2x2 size={15} strokeWidth={2} aria-hidden="true" />
            <span className="en-only">{site.home.quickMenuLabel.en}</span>
            <span className="hi-only">{site.home.quickMenuLabel.hi}</span>
          </button>
          <AnimatePresence>
            {open ? (
              <motion.div
                key="sub-menu-panel"
                id={menuId}
                role="menu"
                className="im-sub-menu-panel"
                style={{ transformOrigin: "top left" }}
                initial={prefersReduced ? false : { opacity: 0, transform: "scale(0.92) translate3d(0, -6px, 0)" }}
                animate={prefersReduced ? undefined : { opacity: 1, transform: "scale(1) translate3d(0, 0, 0)" }}
                exit={
                  prefersReduced
                    ? undefined
                    : { opacity: 0, transform: "scale(0.94) translate3d(0, -4px, 0)", transition: { duration: 0.12 } }
                }
                transition={{ duration: 0.18, ease: MOTION_EASE }}
              >
                <div className="im-sub-menu-head">
                  <span className="im-sub-menu-title">
                    <span className="en-only">{site.home.quickMenuTitle.en}</span>
                    <span className="hi-only">{site.home.quickMenuTitle.hi}</span>
                  </span>
                  <button
                    type="button"
                    className="im-sub-menu-close"
                    aria-label={site.home.quickMenuClose.en}
                    onClick={() => {
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                  >
                    <X size={16} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
                <ul className="im-sub-menu-list" role="none">
                  {TOOLS.map((tool) => (
                    <li key={tool.slug} role="none">
                      <Link
                        role="menuitem"
                        href={`/tools/${tool.slug}/`}
                        prefetch={false}
                        className={`im-sub-menu-item${activePath === `/tools/${tool.slug}/` ? " is-current" : ""}`}
                        onClick={() => setOpen(false)}
                      >
                        <span>
                          <span className="en-only">{tool.nameEn}</span>
                          <span className="hi-only">{tool.nameHi}</span>
                        </span>
                        <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <Link href="/" prefetch={false} className="im-sub-brand" aria-label={site.home.brandAria.en}>
          <svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#0F766E" />
            <path d="M23.5 15 Q32 6.5 40.5 15" fill="none" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M27.8 18.6 Q32 14.2 36.2 18.6" fill="none" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="32" cy="22" r="2.6" fill="#F59E0B" />
            <path d="M32 46.5 C28.5 43.2 22 41.6 16 42.4 V26.4 C22 25.4 28.5 27 32 30.4 Z" fill="#FFFDF8" />
            <path d="M32 30.4 C35.5 27 42 25.4 48 26.4 V42.4 C42 41.6 35.5 43.2 32 46.5 Z" fill="#FFFDF8" />
            <path d="M32 30.4 V46.5" stroke="#0B4F4A" strokeWidth="2.2" />
          </svg>
          <span className="im-sub-brand-name">EduCafe Hub</span>
        </Link>

        <div className="im-sub-nav-right">
          <div className="im-sub-lang-grp" role="group" aria-label="Language">
            <button
              type="button"
              id="langEn"
              className="im-sub-lang-btn"
              aria-pressed={activeLang === "en"}
              onClick={() => setLang("en")}
            >
              {activeLang === "en" && !prefersReduced ? (
                <motion.span
                  layoutId="sub-lang-indicator"
                  className="im-sub-lang-plate"
                  transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
                  aria-hidden="true"
                />
              ) : null}
              <span className="im-sub-lang-lbl">EN</span>
            </button>
            <button
              type="button"
              id="langHi"
              className="im-sub-lang-btn"
              aria-pressed={activeLang === "hi"}
              onClick={() => setLang("hi")}
            >
              {activeLang === "hi" && !prefersReduced ? (
                <motion.span
                  layoutId="sub-lang-indicator"
                  className="im-sub-lang-plate"
                  transition={{ type: "spring", stiffness: 460, damping: 28, mass: 0.55 }}
                  aria-hidden="true"
                />
              ) : null}
              <span className="im-sub-lang-lbl">हिंदी</span>
            </button>
          </div>

          {auth ? (
            <MagneticButton strength={3}>
              <button
                type="button"
                className={`im-sub-auth-btn${who ? " is-signedin" : ""}`}
                onClick={auth.openAuth}
              >
                <User size={15} strokeWidth={2} aria-hidden="true" />
                {who ? <span>{who}</span> : <span data-i18n="navSignin">Sign in</span>}
              </button>
            </MagneticButton>
          ) : null}
        </div>
      </header>
    </div>
  );
}
