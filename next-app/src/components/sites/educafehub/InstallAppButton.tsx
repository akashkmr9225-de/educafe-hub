"use client";

import { useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallAppButton({ activeLang }: { activeLang: "en" | "hi" }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    if (standalone) {
      setInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPad|iPhone|iPod/i.test(ua) ||
      (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1);
    setIsIOS(iosDevice);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setShowGuide(false);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
      setShowGuide(false);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  const handleInstall = async () => {
    if (deferred) {
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      if (outcome === "accepted") {
        setInstalled(true);
        setDeferred(null);
      }
      return;
    }
    setShowGuide((prev) => !prev);
  };

  return (
    <div className="im-install-wrap" data-pwa-install="true">
      <button
        type="button"
        className="v7-btn im-install-btn"
        onClick={handleInstall}
        aria-expanded={showGuide}
      >
        {isIOS && !deferred ? (
          <Share size={16} strokeWidth={2} aria-hidden="true" />
        ) : (
          <Download size={16} strokeWidth={2} aria-hidden="true" />
        )}
        <span>{activeLang === "hi" ? "ऐप इंस्टॉल करें" : "Install App"}</span>
      </button>

      {showGuide ? (
        <div
          className="im-install-guide"
          role="dialog"
          aria-label={activeLang === "hi" ? "होम स्क्रीन पर जोड़ें" : "Add to Home Screen"}
        >
          <div className="im-install-guide-head">
            <strong>
              {isIOS
                ? activeLang === "hi"
                  ? "iPhone/iPad पर इंस्टॉल करें"
                  : "Install on iPhone / iPad"
                : activeLang === "hi"
                  ? "ऐप के रूप में इंस्टॉल करें"
                  : "Install as an App"}
            </strong>
            <button
              type="button"
              className="im-install-close"
              aria-label={activeLang === "hi" ? "बंद करें" : "Close"}
              onClick={() => setShowGuide(false)}
            >
              <X size={15} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
          {isIOS ? (
            <p>
              {activeLang === "hi"
                ? "Safari में नीचे Share (↑) बटन दबाएँ, फिर \"Add to Home Screen\" चुनें।"
                : "In Safari, tap the Share button (↑), then choose \"Add to Home Screen\"."}
            </p>
          ) : (
            <p>
              {activeLang === "hi"
                ? "ब्राउज़र मेन्यू (⋮) खोलें और \"Install app\" या \"Add to Home screen\" चुनें।"
                : "Open your browser menu (⋮) and choose \"Install app\" or \"Add to Home screen\"."}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
