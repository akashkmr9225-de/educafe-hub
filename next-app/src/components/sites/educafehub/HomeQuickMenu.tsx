"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Grid2x2, X } from "lucide-react";
import site from "@/content/site.json";
import { TOOLS } from "@/data/tool-registry";
import { MOTION_EASE, useHydratedReducedMotion } from "./HomeMotion";

export function HomeQuickMenu() {
  const prefersReduced = useHydratedReducedMotion();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
        return;
      }
      const items = Array.from(
        rootRef.current?.querySelectorAll<HTMLAnchorElement>('[role="menuitem"]') ?? [],
      );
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
    <div ref={rootRef} className="home-quick-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="home-quick-btn"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        aria-label={site.home.quickMenuAria.en}
        data-i18n-aria="home.quickMenuAria"
        onClick={() => setOpen((v) => !v)}
      >
        <Grid2x2 size={16} strokeWidth={2} aria-hidden="true" />
        <span className="en-only">{site.home.quickMenuLabel.en}</span>
        <span className="hi-only">{site.home.quickMenuLabel.hi}</span>
        <ChevronDown
          size={15}
          strokeWidth={2.2}
          className={`home-quick-chevron${open ? " is-open" : ""}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="home-quick-panel"
            id={menuId}
            role="menu"
            className="home-quick-panel"
            style={{ transformOrigin: "top right" }}
            initial={
              prefersReduced
                ? false
                : { opacity: 0, transform: "scale(0.92) translate3d(0, -6px, 0)" }
            }
            animate={
              prefersReduced
                ? undefined
                : { opacity: 1, transform: "scale(1) translate3d(0, 0px, 0)" }
            }
            exit={
              prefersReduced
                ? undefined
                : {
                    opacity: 0,
                    transform: "scale(0.94) translate3d(0, -4px, 0)",
                    transition: { duration: 0.12, ease: MOTION_EASE },
                  }
            }
            transition={{ duration: 0.18, ease: MOTION_EASE }}
          >
            <div className="home-quick-head">
              <span className="home-quick-title">
                <span className="en-only">{site.home.quickMenuTitle.en}</span>
                <span className="hi-only">{site.home.quickMenuTitle.hi}</span>
              </span>
              <button
                type="button"
                className="home-quick-close"
                aria-label={site.home.quickMenuClose.en}
                data-i18n-aria="home.quickMenuClose"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <X size={16} strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>
            <ul className="home-quick-list" role="none">
              {TOOLS.map((tool) => (
                <li key={tool.slug} role="none">
                  <Link
                    role="menuitem"
                    href={`/tools/${tool.slug}/`}
                    prefetch={false}
                    className="home-quick-item"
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
  );
}
