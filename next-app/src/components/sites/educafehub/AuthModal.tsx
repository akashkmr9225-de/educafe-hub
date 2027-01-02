"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/hooks/useLang";
import { getAuthState, setAuthState, clearAuthState, watchAuthState } from "./runtime/auth-helpers";
import {
  isGoogleAuthConfigured,
  getGoogleSession,
  clearGoogleSession,
  startGoogleSignIn,
  completeGoogleSignInFromHash,
  type GoogleSession,
} from "./runtime/supabase-auth";
import { T } from "./runtime/state";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const [kind, setKind] = useState<"school" | "cafe">("school");
  const [err, setErr] = useState("");
  const [auth, setAuth] = useState(getAuthState());
  const [googleUser, setGoogleUser] = useState<GoogleSession | null>(null);
  const googleReady = isGoogleAuthConfigured();
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const lang = useLang();

  useEffect(() => {
    if (auth.profile) {
      setKind(auth.profile.kind);
    }
  }, [auth]);

  useEffect(() => {
    if (!open) return;
    setErr("");
    firstFieldRef.current?.focus();
  }, [open]);

  useEffect(() => {
    setGoogleUser(getGoogleSession());
    void completeGoogleSignInFromHash().then((session) => {
      if (session) setGoogleUser(session);
    });
    const unsub = watchAuthState((newAuth) => {
      setAuth(newAuth);
    });
    return unsub;
  }, []);

  const handleClose = () => {
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === backdropRef.current) {
      handleClose();
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      handleClose();
    }
  };

  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;
    const nameInput = form.elements.namedItem("authName") as HTMLInputElement;
    const contactInput = form.elements.namedItem("authContact") as HTMLInputElement;
    const name = nameInput.value.trim();
    const contact = contactInput.value.trim();
    if (!name || !contact) {
      setErr(T("authErrEmpty"));
      return;
    }
    setErr("");
    const kindVal = kind;
    setAuthState({ name, contact, kind: kindVal });
    handleClose();
  };

  const updateKind = (k: "school" | "cafe") => {
    setKind(k);
    if (auth.profile) {
      setAuthState({ ...auth.profile, kind: k });
    }
  };

  const handleSignOut = () => {
    clearAuthState();
    clearGoogleSession();
    setGoogleUser(null);
    setAuth(getAuthState());
  };

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      className="auth-backdrop show"
      onClick={handleBackdropClick}
      role="button"
      tabIndex={-1}
    >
      <div
        ref={modalRef}
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="authTitle"
      >
        <button
          className="auth-close"
          onClick={handleClose}
          aria-label={T("ariaClose")}
        >
          ×
        </button>
        {googleUser ? (
          <div className="auth-profile">
            <p data-i18n="authHello">Signed in with Google as</p>
            <h3 id="authTitle">{googleUser.name}</h3>
            <p className="auth-meta">{googleUser.email}</p>
            <button className="btn ghost small" onClick={handleSignOut}>
              {T("authOut")}
            </button>
          </div>
        ) : auth.profile ? (
          <div className="auth-profile">
            <p data-i18n="authHello">Signed in as</p>
            <h3 id="authTitle">{auth.profile.name}</h3>
            <p className="auth-meta">{auth.profile.contact} · {auth.profile.kind === "cafe" ? T("authKindCafe") : T("authKindSchool")}</p>
            <button className="btn ghost small" onClick={handleSignOut}>
              {T("authOut")}
            </button>
          </div>
        ) : (
          <form ref={formRef} id="authForm" onSubmit={handleFormSubmit}>
            <h2 id="authTitle" data-i18n="authTitle">Sign in — optional profile on this device</h2>
            <div
              data-google-signin-state={googleReady ? "ready" : "pending"}
              style={{
                margin: "10px 0 14px",
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid var(--line)",
                background: "var(--surface2)",
                fontSize: 13.5,
              }}
            >
              {googleReady ? (
                <button
                  type="button"
                  className="btn ghost small"
                  onClick={() => startGoogleSignIn()}
                >
                  {lang === "hi" ? "Google से साइन इन करें (वैकल्पिक)" : "Continue with Google (optional)"}
                </button>
              ) : (
                <p style={{ margin: 0, color: "var(--ink2)" }}>
                  {lang === "hi"
                    ? "Google साइन-इन अभी सेटअप प्रतीक्षित है (मुफ़्त Supabase कुंजी अभी नहीं जोड़ी गई)। सभी 16 टूल बिना साइन-इन के पूरी तरह मुफ़्त और खुले हैं।"
                    : "Google sign-in setup is pending (free Supabase keys not yet added). All 16 tools remain free and open without signing in."}
                </p>
              )}
            </div>
            <p className="sec-sub" data-i18n="authDesc">One small profile, saved only in this browser on this device. No password, and nothing is sent to any server. Every tool stays free and open to everyone — signed in or not. Pick School or Cyber Cafe — it is only a label on your profile.</p>
            <div className="field">
              <label className="fl" htmlFor="authName" data-i18n="authNameL">
                Your name
              </label>
              <input
                type="text"
                id="authName"
                name="authName"
                autoComplete="name"
                ref={firstFieldRef}
              />
            </div>
            <div className="field">
              <label className="fl" htmlFor="authContact" data-i18n="authContactL">
                Mobile number or email
              </label>
              <input
                type="text"
                id="authContact"
                name="authContact"
                autoComplete="tel"
              />
            </div>
            <div className="field">
              <label className="fl" data-i18n="authKindL">
                I am signing in as
              </label>
              <div className="chips">
                 <button
                   type="button"
                   className={`chip ${kind === "school" ? "active" : ""}`}
                   data-v="school"
                   aria-pressed={kind === "school" ? "true" : "false"}
                   onClick={() => updateKind("school")}
                 >
                   {T("authKindSchool")}
                 </button>
                 <button
                   type="button"
                   className={`chip saf ${kind === "cafe" ? "active" : ""}`}
                   data-v="cafe"
                   aria-pressed={kind === "cafe" ? "true" : "false"}
                   onClick={() => updateKind("cafe")}
                 >
                   {T("authKindCafe")}
                 </button>
              </div>
            </div>
            {err && (
              <p className="msg warn" role="alert">
                {err}
              </p>
            )}
            <p className="hint" data-i18n="authConsent">
              By saving, you agree to keep this profile in this browser on this device. It is never sent to us — sign out or clear browser data any time to remove it.
            </p>
            <div className="btnrow">
              <button className="btn" type="submit">{T("authSave")}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}