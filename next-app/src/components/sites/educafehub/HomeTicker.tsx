"use client";

import Link from "next/link";
import site from "@/content/site.json";
import { TOOLS } from "@/data/tool-registry";
import { useHydratedReducedMotion, usePauseOffscreen } from "./HomeMotion";

export function HomeTicker() {
  const prefersReduced = useHydratedReducedMotion();
  const { ref, visible } = usePauseOffscreen<HTMLDivElement>();
  const isRunning = visible && !prefersReduced;

  const renderRun = (copyKey: string, ariaHidden?: boolean) => (
    <div className="home-ticker-run" aria-hidden={ariaHidden}>
      {TOOLS.map((tool) => (
        <Link
          key={`${copyKey}-${tool.slug}`}
          href={`/tools/${tool.slug}/`}
          prefetch={false}
          className="home-ticker-item"
          tabIndex={ariaHidden ? -1 : undefined}
        >
          <span className="home-ticker-dot" aria-hidden="true" />
          <span className="en-only">{tool.nameEn}</span>
          <span className="hi-only">{tool.nameHi}</span>
        </Link>
      ))}
    </div>
  );

  return (
    <div
      ref={ref}
      className={`home-ticker${isRunning ? " is-running" : ""}`}
      role="region"
      aria-label={site.home.tickerAria.en}
      data-i18n-aria="home.tickerAria"
    >
      <div className="home-ticker-viewport">
        <div className="home-ticker-track">
          {renderRun("a")}
          {renderRun("b", true)}
        </div>
      </div>
    </div>
  );
}
