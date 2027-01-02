// Public project URL + publishable key are safe in the browser (RLS protects data).
// Fallbacks are required: the GitHub Actions build does not receive Cloudflare Pages
// env vars, so NEXT_PUBLIC_* were empty in the deployed bundle and auth calls went
// to a relative /auth/v1/... path on the site itself (generic failure, 2 Jan 2027).
const SUPABASE_URL=((process.env.NEXT_PUBLIC_SUPABASE_URL??"").trim()||"https://onvrzukyqpqvbuuwpvpe.supabase.co").replace(/\/+$/,"");
const SUPABASE_ANON_KEY=(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY??"").trim()||"sb_publishable_FysWGl_z2-pdYQVS8W5g3A_QRvIVP-_";
export interface GoogleSession{id?:string;name:string;email:string;avatar?:string;provider:string;access_token?:string;refresh_token?:string;expires_at?:number;login_at?:number}
const SESSION_KEY="educafe_google_session";
export function isGoogleAuthConfigured(){return Boolean(SUPABASE_URL&&SUPABASE_ANON_KEY)}
function safeStores():Storage[]{const out:Storage[]=[];try{out.push(window.localStorage)}catch{}try{out.push(window.sessionStorage)}catch{}return out}
export function getGoogleSession():GoogleSession|null{for(const st of safeStores()){try{const r=st.getItem(SESSION_KEY);if(r){const p=JSON.parse(r);if(p&&p.email)return{...p,name:p.name||String(p.email).split("@")[0]}}}catch{}}return null}
export function clearGoogleSession(){for(const st of safeStores()){try{st.removeItem(SESSION_KEY)}catch{}}try{window.dispatchEvent(new Event("educafe-auth"))}catch{}}
// Phone-safe save: some phone browsers/PWA shells block localStorage; fall back
// to sessionStorage (survives the Google redirect in the same tab) instead of
// throwing after a successful login. Fresh login clears the toast flag so the
// "Login successful" toast shows every time, not only the first time per tab.
function save(s:GoogleSession){const fresh=!s.login_at;if(fresh){s.login_at=Date.now();try{window.sessionStorage.removeItem("educafe-login-toast")}catch{}}const raw=JSON.stringify(s);try{if(window.localStorage.getItem("educafe-remember")==="0"){window.sessionStorage.setItem(SESSION_KEY,raw);window.localStorage.removeItem(SESSION_KEY)}else window.localStorage.setItem(SESSION_KEY,raw)}catch{try{window.sessionStorage.setItem(SESSION_KEY,raw)}catch{}}try{window.dispatchEvent(new Event("educafe-auth"))}catch{}return s}
export function takeAuthError():string{try{const e=window.sessionStorage.getItem("educafe_auth_error")||"";window.sessionStorage.removeItem("educafe_auth_error");return e}catch{return""}}
function stashAuthError(m:string){try{window.sessionStorage.setItem("educafe_auth_error",m)}catch{}}
// Login must never hang forever: every auth request times out in 12s with a
// plain message instead of an endless "Please wait" (Sir, 2 Jan 2027).
export async function fetchWithTimeout(url:string,init:RequestInit={},ms=12000):Promise<Response>{const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{return await fetch(url,{...init,signal:c.signal})}catch(e:any){if(e?.name==="AbortError")throw new Error("Login is taking too long. Check internet and tap Sign in again.");throw new Error("No connection to login server. Check internet and try again.")}finally{clearTimeout(t)}}
// Fast path: Supabase token responses already carry the user object, so a
// second /auth/v1/user round-trip only slows login down. Use it directly.
function sessionFromAuthData(data:any,provider:string):GoogleSession|null{const u=data?.user;if(!u?.email||!data?.access_token)return null;const s:GoogleSession={id:u.id,name:u.user_metadata?.full_name||u.user_metadata?.name||u.email.split("@")[0],email:u.email,avatar:u.user_metadata?.avatar_url||u.user_metadata?.picture||"",provider:u.app_metadata?.provider||provider,access_token:data.access_token,refresh_token:data.refresh_token,expires_at:data.expires_in?Date.now()+data.expires_in*1000:undefined};save(s);void upsertProfile(s);return s}
async function userFromToken(token:string,refresh?:string,expires?:number,provider:string="email"):Promise<GoogleSession|null>{
 const res=await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/user`,{headers:{Authorization:`Bearer ${token}`,apikey:SUPABASE_ANON_KEY}});
 if(!res.ok)return null;const u=await res.json();if(!u.email)return null;
 const s:GoogleSession={id:u.id,name:u.user_metadata?.full_name||u.user_metadata?.name||u.email.split("@")[0],email:u.email,avatar:u.user_metadata?.avatar_url||u.user_metadata?.picture||"",provider:u.app_metadata?.provider||provider,access_token:token,refresh_token:refresh,expires_at:expires?Date.now()+expires*1000:undefined};
 save(s);void upsertProfile(s);return s}
async function upsertProfile(s:GoogleSession){if(!s.id||!s.access_token)return;try{await fetch(`${SUPABASE_URL}/rest/v1/profiles`,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${s.access_token}`,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates"},body:JSON.stringify({id:s.id,full_name:s.name,email:s.email,avatar_url:s.avatar||null})})}catch{}}
// Full-page redirect Google sign-in. This is the reliable phone route: no
// popup window and no FedCM, so Android Chrome / installed PWA cannot lose
// the callback. Returns to the same page with the session in the URL hash.
export function startProviderSignIn(provider:string){if(!isGoogleAuthConfigured())return false;try{window.sessionStorage.setItem("educafe_auth_pending","1");window.sessionStorage.removeItem("educafe-login-toast")}catch{}const r=`${window.location.origin}${window.location.pathname}${window.location.search}`;window.location.assign(`${SUPABASE_URL}/auth/v1/authorize?provider=${encodeURIComponent(provider)}&redirect_to=${encodeURIComponent(r)}`);return true}
export function startGoogleSignIn(){return startProviderSignIn("google")}
export async function completeGoogleSignInFromHash():Promise<GoogleSession|null>{if(!isGoogleAuthConfigured()||!window.location.hash)return null;const p=new URLSearchParams(window.location.hash.slice(1));
 const errDesc=p.get("error_description")||p.get("error");const t=p.get("access_token");
 if(errDesc&&!t){stashAuthError(/access_denied|cancel/i.test(errDesc)?"Google sign-in was cancelled. Tap Continue with Google to try again.":`Google sign-in did not finish: ${errDesc.replace(/\+/g," ")}`);try{window.sessionStorage.removeItem("educafe_auth_pending")}catch{}window.history.replaceState(null,"",window.location.pathname+window.location.search);return null}
 if(!t)return null;if(p.get("type")==="recovery"){window.sessionStorage.setItem("educafe_recovery_token",t);return null}
 const s=await userFromToken(t,p.get("refresh_token")||undefined,Number(p.get("expires_in")||0),"google");
 if(s){try{window.sessionStorage.removeItem("educafe_auth_pending")}catch{}window.history.replaceState(null,"",window.location.pathname+window.location.search)}
 else stashAuthError("Login almost done, but your profile could not load. Check internet and refresh this page once.");
 return s}
// Keep the session alive past the 1-hour access token: exchange the refresh
// token when expiry is near, preserving login_at so no toast repeats.
export async function refreshGoogleSession():Promise<GoogleSession|null>{const cur=getGoogleSession();if(!cur)return null;if(!cur.expires_at||cur.expires_at>Date.now()+120000||!cur.refresh_token)return cur;
 try{const{res,data}=await authPost(`/auth/v1/token?grant_type=refresh_token`,{refresh_token:cur.refresh_token});
  if(!res.ok){if(res.status===400||res.status===401)clearGoogleSession();return getGoogleSession()}
  const s=await userFromToken(data.access_token,data.refresh_token||cur.refresh_token,data.expires_in,cur.provider);
  if(s&&cur.login_at){s.login_at=cur.login_at;save(s)}return s||cur}catch{return cur}}
async function authPost(path:string,body:object){const res=await fetchWithTimeout(`${SUPABASE_URL}${path}`,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,"Content-Type":"application/json"},body:JSON.stringify(body)});const data=await res.json().catch(()=>({}));return{res,data}}
function errMsg(d:any,fallback:string,status?:number){const code=(d?.error_code||d?.code||"").toString();const m=(d?.msg||d?.message||d?.error_description||d?.error||"").toString();
 if(code==="over_email_send_rate_limit"||/rate limit/i.test(m))return"Email code limit reached for this hour (free email sender allows only 2 code emails per hour for the whole site). Please sign in with Google or email + password now, or try the code again after 1 hour. This limit will rise once our own email sender is connected.";
 if(code==="email_address_not_authorized"||/not authorized/i.test(m))return"This email cannot receive a code yet — email sending setup is pending. Try Google sign-in, or tell the site owner.";
 if(code==="otp_expired"||/expired/i.test(m))return"Code expired. Tap Send code again for a new code.";
 if(code==="invalid_otp"||/invalid.*(otp|code|token)/i.test(m))return"Wrong code. Check the 6-digit code in your email and try again.";
 if(/audience|nonce|id_token|unacceptable/i.test(m))return"Google sign-in could not be verified. Tap Continue with Google (other way) below.";
 if(/invalid login/i.test(m))return"Wrong email or password.";
 if(/email not confirmed/i.test(m))return"Email not confirmed yet. Use the email code sign-in instead — no password needed.";
 if(/already registered|already exists/i.test(m))return"This email already has an account. Sign in instead.";
 if(code==="weak_password"||/password.*(weak|short|at least)/i.test(m))return"Password is too weak. Use at least 8 characters with a number.";
 if(/invalid.*email|email.*invalid/i.test(m))return"That email address does not look correct. Check it and try again.";
 if(/error sending/i.test(m))return"Code email could not be sent. Wait a minute and try again.";
 return m||`${fallback}${status?` (error ${status})`:""} Try again.`}
export async function emailSignUp(name:string,email:string,password:string){const{res,data}=await authPost(`/auth/v1/signup?redirect_to=${encodeURIComponent(window.location.origin+window.location.pathname)}`,{email,password,data:{full_name:name}});if(!res.ok)throw new Error(errMsg(data,"Could not create account.",res.status));if(data.access_token){const s=await userFromToken(data.access_token,data.refresh_token,data.expires_in,"email");return{session:s,message:"Account created. You are signed in."}}return{session:null,message:"Account created. Check your email, click the confirm link, then sign in here."}}
export async function emailSignIn(email:string,password:string){email=email.trim().toLowerCase();const{res,data}=await authPost(`/auth/v1/token?grant_type=password`,{email,password});if(!res.ok)throw new Error(errMsg(data,"Could not sign in.",res.status));const s=sessionFromAuthData(data,"email")||await userFromToken(data.access_token,data.refresh_token,data.expires_in,"email");if(!s)throw new Error("Signed in, but profile could not load. Try again.");return s}
export async function forgotPassword(email:string){email=email.trim().toLowerCase();const{res,data}=await authPost(`/auth/v1/recover?redirect_to=${encodeURIComponent(window.location.origin+window.location.pathname)}`,{email});if(!res.ok)throw new Error(errMsg(data,"Could not send reset email.",res.status));return"Check your email for the password reset link."}
export async function setNewPassword(password:string){const t=window.sessionStorage.getItem("educafe_recovery_token");if(!t)throw new Error("Reset link expired. Use Forgot password again.");const res=await fetch(`${SUPABASE_URL}/auth/v1/user`,{method:"PUT",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify({password})});if(!res.ok){const d=await res.json().catch(()=>({}));throw new Error(errMsg(d,"Could not set new password.",res.status))}window.sessionStorage.removeItem("educafe_recovery_token");window.history.replaceState(null,"",window.location.pathname);return"Password changed. Sign in with your new password."}
export function hasRecoveryToken(){try{return Boolean(window.sessionStorage.getItem("educafe_recovery_token"))||window.location.hash.includes("type=recovery")}catch{return false}}
export async function signOutSupabase(){const s=getGoogleSession();if(s?.access_token){try{await fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${s.access_token}`}})}catch{}}clearGoogleSession()}

// Email OTP (primary sign-in): Supabase emails a 6-digit code; verifying it
// creates the account/profile on first use. create_user defaults to true.
export async function sendEmailOtp(email:string,name?:string){email=email.trim().toLowerCase();
 const{res,data}=await authPost(`/auth/v1/otp?redirect_to=${encodeURIComponent(window.location.origin+window.location.pathname)}`,{email,create_user:true,data:name?{full_name:name}:{}});
 if(!res.ok)throw new Error(errMsg(data,"Could not send code.",res.status));
 return"Email sent. Enter the 6-digit code from the email — or tap the sign-in link in that email."}
export async function verifyEmailOtp(email:string,code:string){email=email.trim().toLowerCase();
 const{res,data}=await authPost(`/auth/v1/verify`,{type:"email",email,token:code.trim()});
 if(!res.ok)throw new Error(errMsg(data,"Could not verify code.",res.status));
 const s=sessionFromAuthData(data,"email")||await userFromToken(data.access_token,data.refresh_token,data.expires_in,"email");
 if(!s)throw new Error("Code verified, but profile could not load. Try again.");return s}
// After OTP verify during account creation, set the user's password on the
// live session so later sign-in is email + password on any system.
export async function setPasswordForSession(accessToken:string,password:string){
 const res=await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/user`,{method:"PUT",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${accessToken}`,"Content-Type":"application/json"},body:JSON.stringify({password})});
 if(!res.ok){const d=await res.json().catch(()=>({}));throw new Error(errMsg(d,"Could not set password.",res.status))}
 return"Password set."}
// Sir (2 Jan 2027): Google-signed-in users set their OWN custom password in
// profile (Supabase updateUser), then sign in repeatedly with email + that
// custom password — never their Google password. Refresh first if expired.
export async function setCustomPassword(password:string):Promise<string>{
 let s=getGoogleSession();if(!s?.access_token)throw new Error("Sign in first, then set your password.");
 if(s.expires_at&&s.expires_at<Date.now()+60000){const r=await refreshGoogleSession();if(r)s=r}
 if(!s.access_token)throw new Error("Session expired. Sign in again, then set your password.");
 await setPasswordForSession(s.access_token,password);
 return"✓ Password set. Next time sign in with your email + this custom password — no Google needed."}

// Google Identity Services (free, no custom domain): consent runs on
// educafehub.pages.dev, ID token exchanged with Supabase directly.
export const GOOGLE_CLIENT_ID="865521173412-1rrqk04aakcrkq51pt9oc4b2ba5fjoqi.apps.googleusercontent.com";
export async function signInWithGoogleIdToken(credential:string){
 const{res,data}=await authPost(`/auth/v1/token?grant_type=id_token`,{provider:"google",id_token:credential});
 if(!res.ok)throw new Error(errMsg(data,"Google sign-in failed.",res.status));
 const s=sessionFromAuthData(data,"google")||await userFromToken(data.access_token,data.refresh_token,data.expires_in,"google");
 if(!s)throw new Error("Google sign-in worked, but profile could not load. Try again.");return s}
// Profile picture: square-crop in browser, upload to public-read "avatars"
// bucket under the user's own folder (write restricted by storage policies),
// then save the public URL on the profile row + local session.
export async function uploadAvatar(file:File):Promise<GoogleSession>{
 const s=getGoogleSession();if(!s?.id||!s.access_token)throw new Error("Sign in first, then add a profile picture.");
 const bmp=await createImageBitmap(file);const side=Math.min(bmp.width,bmp.height);
 const c=document.createElement("canvas");c.width=c.height=256;const ctx=c.getContext("2d")!;
 ctx.drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,256,256);
 const blob=await new Promise<Blob|null>(r=>c.toBlob(r,"image/jpeg",0.88));if(!blob)throw new Error("Could not read that image. Try another photo.");
 const path=`${s.id}/avatar.jpg`;
 const res=await fetch(`${SUPABASE_URL}/storage/v1/object/avatars/${path}`,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${s.access_token}`,"Content-Type":"image/jpeg","x-upsert":"true"},body:blob});
 if(!res.ok){const d=await res.json().catch(()=>({}));throw new Error(errMsg(d,"Could not upload picture.",res.status))}
 const url=`${SUPABASE_URL}/storage/v1/object/public/avatars/${path}?v=${Date.now()}`;
 const next={...s,avatar:url};save(next);void upsertProfile(next);return next}
export async function removeAvatar():Promise<GoogleSession|null>{
 const s=getGoogleSession();if(!s?.id||!s.access_token)return s;
 try{await fetch(`${SUPABASE_URL}/storage/v1/object/avatars/${s.id}/avatar.jpg`,{method:"DELETE",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${s.access_token}`}})}catch{}
 const next={...s,avatar:""};save(next);void upsertProfile(next);return next}
