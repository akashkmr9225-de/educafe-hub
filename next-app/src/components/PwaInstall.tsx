"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator) || window.location.protocol !== "https:") return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, []);
  return null;
}

export function InstallAppButton({ activeLang }: { activeLang: "en" | "hi" }) {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    if (standalone) return;
    const ua = navigator.userAgent;
    setIsIos(/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setPromptEvent(null);
      setIsIos(false);
      setShowIosHelp(false);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!promptEvent && !isIos) return null;
  const hindi = activeLang === "hi";
  return (
    <div className="im-install-wrap">
      <button
        type="button"
        className="im-install-btn"
        onClick={async () => {
          if (promptEvent) {
            await promptEvent.prompt();
            await promptEvent.userChoice;
            setPromptEvent(null);
          } else setShowIosHelp(true);
        }}
      >
        <Download size={17} strokeWidth={2} aria-hidden="true" />
        {hindi ? "ऐप इंस्टॉल करें" : "Install app"}
      </button>
      {showIosHelp ? (
        <div className="im-install-sheet" role="dialog" aria-label={hindi ? "iPhone पर इंस्टॉल करें" : "Install on iPhone"}>
          <button type="button" className="im-install-close" aria-label={hindi ? "बंद करें" : "Close"} onClick={() => setShowIosHelp(false)}>
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
          <strong>{hindi ? "iPhone / iPad पर इंस्टॉल करें" : "Install on iPhone / iPad"}</strong>
          <p>
            <Share size={16} strokeWidth={2} aria-hidden="true" />{" "}
            {hindi ? "Safari में Share दबाएँ, फिर “Add to Home Screen” चुनें।" : "In Safari, tap Share, then choose “Add to Home Screen”."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
