"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/hooks/useLang";
import { getAuthState, clearAuthState, watchAuthState } from "./runtime/auth-helpers";
import { isGoogleAuthConfigured,getGoogleSession,startGoogleSignIn,startProviderSignIn,completeGoogleSignInFromHash,emailSignIn,sendEmailOtp,verifyEmailOtp,setPasswordForSession,setCustomPassword,forgotPassword,setNewPassword,uploadAvatar,removeAvatar,hasRecoveryToken,signOutSupabase,GOOGLE_CLIENT_ID,signInWithGoogleIdToken,takeAuthError,refreshGoogleSession,type GoogleSession } from "./runtime/supabase-auth";
import { T } from "./runtime/state";
// Sir's exact flow (2 Jan 2027):
// Sign in click -> two options: Create account / Sign in.
// Create: name + email -> OTP on email -> paste OTP -> set password -> account created.
// Later: Sign in with email + same password on any system -> profile/tracker continue.
export function AuthModal({open,onClose}:{open:boolean;onClose:()=>void}){
 const [auth,setAuth]=useState(getAuthState());const [user,setUser]=useState<GoogleSession|null>(null);
 const [tab,setTab]=useState<"in"|"up">("in");
 const [step,setStep]=useState<1|2|3>(1); // create-account steps
 const [pending,setPending]=useState<GoogleSession|null>(null);
 const [name,setName]=useState("");const [email,setEmail]=useState("");const [pass,setPass]=useState("");const [code,setCode]=useState("");const [show,setShow]=useState(false);
 const [err,setErr]=useState("");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);const [recovery,setRecovery]=useState(false);
 const backdropRef=useRef<HTMLDivElement>(null);const lang=useLang();const ready=isGoogleAuthConfigured();
 const [mobile,setMobile]=useState(false);const [remember,setRemember]=useState(true);const [resendIn,setResendIn]=useState(0);useEffect(()=>{try{setRemember(window.localStorage.getItem("educafe-remember")!=="0")}catch{}},[]);useEffect(()=>{if(resendIn<=0)return;const id=setInterval(()=>setResendIn(v=>Math.max(0,v-1)),1000);return()=>clearInterval(id)},[resendIn>0]);const [newPass,setNewPass]=useState("");const [confirmPass,setConfirmPass]=useState("");const [showNew,setShowNew]=useState(false);
 useEffect(()=>{try{setMobile(window.matchMedia("(pointer:coarse)").matches||window.innerWidth<820||/Android|iPhone|iPad/i.test(navigator.userAgent))}catch{}},[]);
 useEffect(()=>{setUser(getGoogleSession());const hadHash=/access_token|error/.test(window.location.hash);if(hadHash)setMsg("Processing login… please wait");void completeGoogleSignInFromHash().then(async s=>{if(s){setUser(s);setMsg(`✓ Login successful — Welcome, ${s.name.split(/\s+/)[0]}!`)}else{const e=takeAuthError();if(e)setErr(e);else if(hadHash)setErr("Login did not finish. Tap Sign in and try again.");const r=await refreshGoogleSession().catch(()=>null);if(r)setUser(r)}setRecovery(hasRecoveryToken())}).catch((e:any)=>{setMsg("");setErr(e?.message||"Login did not finish. Tap Sign in and try again.");try{window.history.replaceState(null,"",window.location.pathname+window.location.search)}catch{}});return watchAuthState(setAuth)},[]);
 useEffect(()=>{if(open){setErr("");setMsg("");setRecovery(hasRecoveryToken());const t=setTimeout(()=>{backdropRef.current?.querySelector<HTMLElement>(".auth-close")?.focus()},50);const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")onClose()};document.addEventListener("keydown",onKey);return()=>{clearTimeout(t);document.removeEventListener("keydown",onKey)}}},[open,onClose]);
 const gisRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(!open||user||mobile)return;let dead=false;
  const init=()=>{const g=(window as any).google;if(dead||!g?.accounts?.id||!gisRef.current)return;
   g.accounts.id.initialize({client_id:GOOGLE_CLIENT_ID,ux_mode:"popup",use_fedcm_for_button:false,use_fedcm_for_prompt:false,callback:(r:any)=>{if(r?.credential)void run(async()=>{const s=await signInWithGoogleIdToken(r.credential);setUser(s);setMsg(`✓ Login successful — Welcome, ${s.name.split(/\s+/)[0]}!`)});else setErr("Google sign-in did not finish. Try again, or use the other Google button below.")}});
   gisRef.current.innerHTML="";const gw=Math.min(378,Math.max(240,gisRef.current.clientWidth||340));g.accounts.id.renderButton(gisRef.current,{type:"standard",theme:"outline",size:"large",text:"continue_with",shape:"pill",width:gw,logo_alignment:"center"});};
  if((window as any).google?.accounts?.id)init();
  else{const sc=document.createElement("script");sc.src="https://accounts.google.com/gsi/client";sc.async=true;sc.onload=init;document.head.appendChild(sc)}
  return()=>{dead=true}},[open,user,mobile]);
 if(!open)return null;
 const run=async(fn:()=>Promise<void>)=>{setBusy(true);setErr("");setMsg("");try{await fn()}catch(e:any){setErr(e?.message||"Something went wrong. Try again.")}finally{setBusy(false)}};
 const switchTab=(t:"in"|"up")=>{setTab(t);setStep(1);setErr("");setMsg("")};
 const submit=(e:React.FormEvent)=>{e.preventDefault();
  if(recovery){void run(async()=>{setMsg(await setNewPassword(pass));setRecovery(false);setPass("")});return}
  if(tab==="up"){
   if(step===1){
    if(!name.trim()){setErr("Enter your name.");return}
    if(!email.trim()){setErr("Enter your email ID.");return}
    void run(async()=>{setMsg(await sendEmailOtp(email.trim(),name.trim()));setResendIn(60);setStep(2)});return}
   if(step===2){
    if(code.trim().length<6){setErr("Enter the 6-digit code from your email.");return}
    void run(async()=>{const s=await verifyEmailOtp(email.trim(),code);setPending(s);setCode("");setMsg("Email verified. Now set your password.");setStep(3)});return}
   // step 3: set password on the verified session
   if(pass.length<8){setErr("Password must be at least 8 characters.");return}
   void run(async()=>{if(pending?.access_token)await setPasswordForSession(pending.access_token,pass);setUser(pending);setPending(null);setPass("");setMsg("Account created. Next time sign in with your email and this password, on any phone or computer.")});return}
  // Sign in: email + password
  if(!email.trim()||!pass){setErr("Enter email and password.");return}
  void run(async()=>{const s=await emailSignIn(email.trim(),pass);setUser(s);setMsg(`✓ Login successful — Welcome, ${s.name.split(/\s+/)[0]}!`)})};
 const signOut=()=>{void signOutSupabase();clearAuthState();setUser(null);setAuth(getAuthState())};
 const inp={width:"100%",boxSizing:"border-box",minHeight:50,padding:"12px 14px",borderRadius:12,border:"1.5px solid var(--border,#E7DCC8)",background:"var(--surface,#FFFDF8)",color:"var(--text,#1F2937)",fontSize:16,outline:"none"} as React.CSSProperties;
 return(<div ref={backdropRef} className="auth-backdrop show" style={{position:"fixed",inset:0,zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",padding:16,background:"rgba(11,31,28,.55)",backdropFilter:"blur(3px)"}} onClick={e=>{if(e.target===backdropRef.current)onClose()}} role="button" tabIndex={-1}>
  <div className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="authTitle" style={{width:"100%",maxWidth:430,maxHeight:"92vh",overflowY:"auto",boxSizing:"border-box",padding:"26px clamp(18px,5vw,26px) 22px",borderRadius:22,background:"var(--surface,#FFFDF8)",color:"var(--text,#1F2937)",border:"1px solid var(--border,#E7DCC8)",boxShadow:"0 24px 60px rgba(11,79,74,.28)",position:"relative"}}>
   <button className="auth-close" onClick={onClose} aria-label={T("ariaClose")} style={{position:"absolute",top:14,right:14,width:44,height:44,borderRadius:"50%",border:"1px solid var(--border,#E7DCC8)",background:"var(--surface2,#FAF6EF)",color:"var(--text,#1F2937)",fontSize:20,cursor:"pointer",lineHeight:1}}>×</button>
   {user?(<div className="auth-profile">
     {user.avatar?<img src={user.avatar} alt="" width={64} height={64} style={{borderRadius:"50%"}}/>:<div aria-hidden style={{width:64,height:64,borderRadius:"50%",display:"grid",placeItems:"center",background:"var(--surface2)",fontWeight:800,fontSize:24}}>{user.name.slice(0,1).toUpperCase()}</div>}
     <p>Signed in with {user.provider?user.provider[0].toUpperCase()+user.provider.slice(1):"Email"}</p><h3 id="authTitle">{user.name}</h3><p className="auth-meta">{user.email}</p>
     {msg&&<p className="msg" role="status">{msg}</p>}{err&&<p className="msg warn" role="alert">{err}</p>}
     <div style={{display:"flex",gap:8,justifyContent:"center",flexWrap:"wrap",margin:"10px 0"}}>
      <label className="btn ghost small" style={{cursor:"pointer",minHeight:44,display:"inline-flex",alignItems:"center",padding:"0 16px",borderRadius:12}}>{busy?"Please wait…":user.avatar?"Change picture":"Add profile picture"}
       <input type="file" accept="image/*" hidden disabled={busy} onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void run(async()=>{setUser(await uploadAvatar(f));setMsg("Profile picture saved.")})}}/></label>
      {user.avatar&&<button className="btn ghost small" disabled={busy} onClick={()=>void run(async()=>{setUser(await removeAvatar());setMsg("Profile picture removed.")})}>Remove</button>}
     </div>
     <div style={{textAlign:"left",margin:"14px 0",padding:14,borderRadius:14,border:"1.5px solid var(--border,#E7DCC8)",background:"var(--surface2,#FAF6EF)"}}>
      <p style={{margin:"0 0 4px",fontWeight:800,fontSize:15}}>Set your own password</p>
      <p className="hint" style={{margin:"0 0 10px",fontSize:13,lineHeight:1.5}}>Custom password for this website only — not your Google password. After setting it, sign in anytime with your email + this password, no Google needed.</p>
      <label className="fl" style={{display:"block",margin:"0 0 6px",fontSize:14,fontWeight:700}} htmlFor="newPass">New password</label>
      <div style={{display:"flex",gap:8,marginBottom:10}}><input id="newPass" type={showNew?"text":"password"} autoComplete="new-password" value={newPass} onChange={e=>setNewPass(e.target.value)} style={{...inp,flex:1,minWidth:0,width:"auto"}}/><button type="button" className="btn ghost small" onClick={()=>setShowNew(!showNew)}>{showNew?"Hide":"Show"}</button></div>
      <label className="fl" style={{display:"block",margin:"0 0 6px",fontSize:14,fontWeight:700}} htmlFor="confirmPass">Type password again</label>
      <input id="confirmPass" type={showNew?"text":"password"} autoComplete="new-password" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)} style={{...inp,marginBottom:12}}/>
      <button type="button" className="btn" disabled={busy} style={{minHeight:50,width:"100%",borderRadius:14,border:"none",background:"var(--accent,#0F766E)",color:"#fff",fontSize:15.5,fontWeight:800,cursor:"pointer"}} onClick={()=>{if(newPass.length<8){setErr("Password must be at least 8 characters.");return}if(newPass!==confirmPass){setErr("Both passwords do not match. Type the same password twice.");return}void run(async()=>{setMsg(await setCustomPassword(newPass));setNewPass("");setConfirmPass("")})}}>{busy?"Please wait…":"Set / Change password"}</button>
     </div>
     <button className="btn ghost small" onClick={signOut}>{T("authOut")}</button></div>)
   :auth.profile?(<div className="auth-profile"><p>Signed in as</p><h3 id="authTitle">{auth.profile.name}</h3><p className="auth-meta">{auth.profile.contact}</p><button className="btn ghost small" onClick={signOut}>{T("authOut")}</button></div>)
   :(<form onSubmit={submit}>
     <h2 id="authTitle" style={{margin:"0 44px 16px 0",fontSize:24,lineHeight:1.25}}>{recovery?"Set new password":lang==="hi"?"साइन इन / खाता बनाएं":"Sign in / Create account"}</h2>
     {!recovery&&<><div className="chips" role="tablist" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,width:"100%",boxSizing:"border-box"}}>
       <button type="button" className={`chip ${tab==="in"?"active":""}`} onClick={()=>switchTab("in")} style={{width:"100%",minHeight:48,borderRadius:12,fontSize:15,fontWeight:700,textAlign:"center",boxSizing:"border-box"}}>Sign in</button>
       <button type="button" className={`chip saf ${tab==="up"?"active":""}`} onClick={()=>switchTab("up")} style={{width:"100%",minHeight:48,borderRadius:12,fontSize:15,fontWeight:700,textAlign:"center",boxSizing:"border-box"}}>Create account</button></div>
     {ready&&(mobile
       ?<div style={{margin:"16px 0 4px",width:"100%",boxSizing:"border-box",display:"flex",flexDirection:"column",alignItems:"stretch",gap:8}}><button type="button" data-google-redirect="true" onClick={()=>startGoogleSignIn()} style={{width:"100%",minHeight:52,borderRadius:999,border:"1.5px solid var(--border,#E7DCC8)",background:"var(--surface,#FFFDF8)",color:"var(--text,#1F2937)",fontSize:16,fontWeight:700,cursor:"pointer",boxSizing:"border-box",display:"flex",alignItems:"center",justifyContent:"center",gap:10}}><span aria-hidden style={{fontWeight:900,fontSize:19}}><span style={{color:"#4285F4"}}>G</span></span>Continue with Google</button><p className="hint" style={{textAlign:"center",margin:0,fontSize:12.5,opacity:.75}}>Opens Google sign-in in this tab and brings you back here.</p></div>
       :<div style={{margin:"16px 0 4px",width:"100%",boxSizing:"border-box",display:"flex",flexDirection:"column",alignItems:"stretch",gap:8}}><div ref={gisRef} data-gis-button="true" style={{width:"100%",minHeight:44,display:"flex",justifyContent:"center",alignItems:"center",boxSizing:"border-box"}}></div><button type="button" onClick={()=>startGoogleSignIn()} style={{width:"100%",minHeight:48,borderRadius:999,border:"1.5px solid var(--border,#E7DCC8)",background:"var(--surface,#FFFDF8)",color:"var(--text,#1F2937)",fontSize:15,fontWeight:600,cursor:"pointer",boxSizing:"border-box"}}>Continue with Google (other way)</button></div>)}
     <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,margin:"10px 0 4px"}}>{[["github","GitHub"],["facebook","Facebook"],["azure","Microsoft"],["telegram","Telegram"]].map(([p,label])=><button key={p} type="button" disabled={p!=="github"} title={p==="github"?"Continue with GitHub":"Coming soon"} onClick={()=>startProviderSignIn(p)} style={{minHeight:48,borderRadius:12,border:"1.5px solid var(--border,#E7DCC8)",background:"var(--surface,#FFFDF8)",color:"var(--text,#1F2937)",fontSize:15,fontWeight:700,cursor:p==="github"?"pointer":"not-allowed",opacity:p==="github"?1:.55}}>{label}{p!=="github"?" — soon":""}</button>)}</div><p className="hint" style={{textAlign:"center",margin:"4px 0",fontSize:12.5,opacity:.75}}>Same verified email links to the same EduCafe account — no duplicate account.</p><div aria-hidden style={{display:"flex",alignItems:"center",gap:12,margin:"14px 0 4px",opacity:.65,fontSize:12.5}}><span style={{flex:1,height:1,background:"var(--border,#E7DCC8)"}}></span><span>or continue with</span><span style={{flex:1,height:1,background:"var(--border,#E7DCC8)"}}></span></div>
     <p className="hint" style={{textAlign:"center",margin:"6px 0 14px",fontSize:13.5,opacity:.8}}>{tab==="up"?`Step ${step} of 3 — ${step===1?"name & email":step===2?"enter OTP code":"set password"}`:"Email ID + password"}</p></>}
     {tab==="up"&&step===1&&!recovery&&<div className="field" style={{margin:"0 0 14px"}}><label className="fl" style={{display:"block",margin:"0 0 6px",fontSize:14,fontWeight:700}} htmlFor="authName">Your name</label><input id="authName" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} style={inp}/></div>}
     {!recovery&&step!==3&&<div className="field" style={{margin:"0 0 14px"}}><label className="fl" style={{display:"block",margin:"0 0 6px",fontSize:14,fontWeight:700}} htmlFor="authEmail">Email ID</label><input id="authEmail" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} onChange={e=>setEmail(e.target.value)} style={inp}/></div>}
     {tab==="up"&&step===2&&!recovery&&<div className="field" style={{margin:"0 0 14px"}}><label className="fl" style={{display:"block",margin:"0 0 6px",fontSize:14,fontWeight:700}} htmlFor="authCode">OTP code from your email</label><p className="hint" style={{margin:"0 0 8px"}}>No code in the email? Tap the sign-in link in that email instead — it signs you in here.</p><input id="authCode" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,""))} style={{...inp,fontSize:22,letterSpacing:6,textAlign:"center"}}/></div>}
     {(recovery||tab==="in"||(tab==="up"&&step===3))&&<div className="field" style={{margin:"0 0 14px"}}><label className="fl" style={{display:"block",margin:"0 0 6px",fontSize:14,fontWeight:700}} htmlFor="authPass">{recovery||step===3?"Set password":"Password"}</label>
       <div style={{display:"flex",gap:8}}><input id="authPass" type={show?"text":"password"} autoComplete={tab==="up"||recovery?"new-password":"current-password"} value={pass} onChange={e=>setPass(e.target.value)} style={{...inp,flex:1,minWidth:0,width:"auto"}}/>
       <button type="button" className="btn ghost small" onClick={()=>setShow(!show)}>{show?"Hide":"Show"}</button></div></div>}
     {err&&<p className="msg warn" role="alert" style={{margin:"0 0 14px",padding:"12px 14px",borderRadius:12,border:"1.5px solid var(--border,#E7DCC8)",background:"var(--surface2,#FAF6EF)",fontSize:14,lineHeight:1.5,boxSizing:"border-box"}}>{err}</p>}{msg&&<p className="msg" role="status" style={{margin:"0 0 14px",padding:"12px 14px",borderRadius:12,border:"1.5px solid var(--border,#E7DCC8)",background:"var(--surface2,#FAF6EF)",fontSize:14,lineHeight:1.5,boxSizing:"border-box"}}>{msg}</p>}
     <label style={{display:"flex",gap:8,alignItems:"center",margin:"0 0 12px",fontSize:14}}><input type="checkbox" checked={remember} onChange={e=>{setRemember(e.target.checked);try{window.localStorage.setItem("educafe-remember",e.target.checked?"1":"0")}catch{}}}/>Remember me on this device</label><div className="btnrow"><button className="btn" type="submit" disabled={busy} style={{minHeight:52,width:"100%",borderRadius:14,border:"none",background:"var(--accent,#0F766E)",color:"#fff",fontSize:16,fontWeight:800,cursor:"pointer",boxShadow:"0 8px 20px rgba(15,118,110,.25)"}}>{busy?"Please wait…":recovery?"Save new password":tab==="up"?(step===1?"Send OTP to my email":step===2?"Verify OTP":"Create account"): "Sign in"}</button></div>
     {!recovery&&tab==="up"&&step===2&&<><button type="button" className="btn ghost small" disabled={busy||resendIn>0} onClick={()=>void run(async()=>{setMsg(await sendEmailOtp(email.trim(),name.trim()));setResendIn(60)})}>{resendIn>0?`Send OTP again in ${resendIn}s`:"Send OTP again"}</button><p className="hint">Code expires soon — use the latest code only.</p></>}
     {!recovery&&tab==="in"&&<button type="button" className="btn ghost small" disabled={busy} onClick={()=>{if(!email.trim()){setErr("Enter your email first, then tap Forgot password.");return}void run(async()=>setMsg(await forgotPassword(email.trim())))}}>Forgot password?</button>}
     <button type="button" className="btn ghost small" disabled aria-disabled="true" title="Mobile OTP is not live yet" style={{opacity:.55,cursor:"not-allowed",width:"100%",minHeight:48,borderRadius:12,marginTop:10,boxSizing:"border-box"}}>Mobile OTP — coming soon</button><p className="hint">Your profile is private — only you can sign in to it. Same email + password works on any phone or computer. Tools stay free and open without sign-in.</p>
    </form>)}
  </div></div>)}
