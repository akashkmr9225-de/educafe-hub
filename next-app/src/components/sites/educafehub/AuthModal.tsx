"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/hooks/useLang";
import { getAuthState, clearAuthState, watchAuthState } from "./runtime/auth-helpers";
import { isGoogleAuthConfigured,getGoogleSession,startGoogleSignIn,completeGoogleSignInFromHash,emailSignIn,emailSignUp,forgotPassword,setNewPassword,hasRecoveryToken,signOutSupabase,type GoogleSession } from "./runtime/supabase-auth";
import { T } from "./runtime/state";
export function AuthModal({open,onClose}:{open:boolean;onClose:()=>void}){
 const [auth,setAuth]=useState(getAuthState());const [user,setUser]=useState<GoogleSession|null>(null);
 const [tab,setTab]=useState<"in"|"up">("in");const [name,setName]=useState("");const [email,setEmail]=useState("");const [pass,setPass]=useState("");const [show,setShow]=useState(false);
 const [err,setErr]=useState("");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);const [recovery,setRecovery]=useState(false);
 const backdropRef=useRef<HTMLDivElement>(null);const lang=useLang();const ready=isGoogleAuthConfigured();
 useEffect(()=>{setUser(getGoogleSession());void completeGoogleSignInFromHash().then(s=>{if(s)setUser(s);setRecovery(hasRecoveryToken())});return watchAuthState(setAuth)},[]);
 useEffect(()=>{if(open){setErr("");setMsg("");setRecovery(hasRecoveryToken())}},[open]);
 if(!open)return null;
 const run=async(fn:()=>Promise<void>)=>{setBusy(true);setErr("");setMsg("");try{await fn()}catch(e:any){setErr(e?.message||"Something went wrong. Try again.")}finally{setBusy(false)}};
 const submit=(e:React.FormEvent)=>{e.preventDefault();if(recovery){void run(async()=>{setMsg(await setNewPassword(pass));setRecovery(false);setPass("")});return}
  if(!email.trim()||!pass){setErr("Enter email and password.");return}
  if(tab==="up"&&!name.trim()){setErr("Enter your name.");return}
  void run(async()=>{if(tab==="up"){const r=await emailSignUp(name.trim(),email.trim(),pass);setMsg(r.message);if(r.session)setUser(r.session)}else{setUser(await emailSignIn(email.trim(),pass));setMsg("Signed in.")}})};
 const signOut=()=>{void signOutSupabase();clearAuthState();setUser(null);setAuth(getAuthState())};
 return(<div ref={backdropRef} className="auth-backdrop show" onClick={e=>{if(e.target===backdropRef.current)onClose()}} role="button" tabIndex={-1}>
  <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="authTitle">
   <button className="auth-close" onClick={onClose} aria-label={T("ariaClose")}>×</button>
   {user?(<div className="auth-profile">
     {user.avatar?<img src={user.avatar} alt="" width={64} height={64} style={{borderRadius:"50%"}}/>:<div aria-hidden style={{width:64,height:64,borderRadius:"50%",display:"grid",placeItems:"center",background:"var(--surface2)",fontWeight:800,fontSize:24}}>{user.name.slice(0,1).toUpperCase()}</div>}
     <p>Signed in with {user.provider==="google"?"Google":"Email"}</p><h3 id="authTitle">{user.name}</h3><p className="auth-meta">{user.email}</p>
     <button className="btn ghost small" onClick={signOut}>{T("authOut")}</button></div>)
   :auth.profile?(<div className="auth-profile"><p>Signed in as</p><h3 id="authTitle">{auth.profile.name}</h3><p className="auth-meta">{auth.profile.contact}</p><button className="btn ghost small" onClick={signOut}>{T("authOut")}</button></div>)
   :(<form onSubmit={submit}>
     <h2 id="authTitle">{recovery?"Set new password":lang==="hi"?"साइन इन / खाता बनाएं":"Sign in / Create account"}</h2>
     {!recovery&&<><div className="chips" role="tablist">
       <button type="button" className={`chip ${tab==="in"?"active":""}`} onClick={()=>setTab("in")}>Sign in</button>
       <button type="button" className={`chip saf ${tab==="up"?"active":""}`} onClick={()=>setTab("up")}>Create account</button></div>
     <div style={{margin:"12px 0"}}>{ready?<button type="button" className="btn ghost" style={{width:"100%",minHeight:48}} onClick={()=>startGoogleSignIn()}>Continue with Google</button>
       :<p className="hint">Google sign-in setup pending. All 16 tools stay free without sign-in.</p>}</div>
     <p className="hint" style={{textAlign:"center"}}>— or with email & password —</p></>}
     {tab==="up"&&!recovery&&<div className="field"><label className="fl" htmlFor="authName">Your name</label><input id="authName" autoComplete="name" value={name} onChange={e=>setName(e.target.value)}/></div>}
     {!recovery&&<div className="field"><label className="fl" htmlFor="authEmail">Email ID</label><input id="authEmail" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></div>}
     <div className="field"><label className="fl" htmlFor="authPass">{recovery?"New password":"Password"}</label>
       <div style={{display:"flex",gap:8}}><input id="authPass" type={show?"text":"password"} autoComplete={tab==="up"?"new-password":"current-password"} value={pass} onChange={e=>setPass(e.target.value)} style={{flex:1}}/>
       <button type="button" className="btn ghost small" onClick={()=>setShow(!show)}>{show?"Hide":"Show"}</button></div></div>
     {err&&<p className="msg warn" role="alert">{err}</p>}{msg&&<p className="msg" role="status">{msg}</p>}
     <div className="btnrow"><button className="btn" type="submit" disabled={busy} style={{minHeight:48}}>{busy?"Please wait…":recovery?"Save new password":tab==="up"?"Create account":"Sign in"}</button></div>
     {!recovery&&tab==="in"&&<button type="button" className="btn ghost small" disabled={busy} onClick={()=>{if(!email.trim()){setErr("Enter your email first, then tap Forgot password.");return}void run(async()=>setMsg(await forgotPassword(email.trim())))}}>Forgot password?</button>}
     <p className="hint">Your profile is private — only you can sign in to it. Tools stay free and open without sign-in.</p>
    </form>)}
  </div></div>)}
