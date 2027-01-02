// Public project URL + publishable key are safe in the browser (RLS protects data).
// Fallbacks are required: the GitHub Actions build does not receive Cloudflare Pages
// env vars, so NEXT_PUBLIC_* were empty in the deployed bundle and auth calls went
// to a relative /auth/v1/... path on the site itself (generic failure, 2 Jan 2027).
const SUPABASE_URL=((process.env.NEXT_PUBLIC_SUPABASE_URL??"").trim()||"https://onvrzukyqpqvbuuwpvpe.supabase.co").replace(/\/+$/,"");
const SUPABASE_ANON_KEY=(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY??"").trim()||"sb_publishable_FysWGl_z2-pdYQVS8W5g3A_QRvIVP-_";
export interface GoogleSession{id?:string;name:string;email:string;avatar?:string;provider:"google"|"email";access_token?:string;refresh_token?:string;expires_at?:number}
const SESSION_KEY="educafe_google_session";
export function isGoogleAuthConfigured(){return Boolean(SUPABASE_URL&&SUPABASE_ANON_KEY)}
export function getGoogleSession():GoogleSession|null{try{const r=window.localStorage.getItem(SESSION_KEY);if(!r)return null;const p=JSON.parse(r);if(p&&p.email)return p}catch{}return null}
export function clearGoogleSession(){try{window.localStorage.removeItem(SESSION_KEY)}catch{}}
function save(s:GoogleSession){window.localStorage.setItem(SESSION_KEY,JSON.stringify(s));return s}
async function userFromToken(token:string,refresh?:string,expires?:number,provider:"google"|"email"="email"):Promise<GoogleSession|null>{
 const res=await fetch(`${SUPABASE_URL}/auth/v1/user`,{headers:{Authorization:`Bearer ${token}`,apikey:SUPABASE_ANON_KEY}});
 if(!res.ok)return null;const u=await res.json();if(!u.email)return null;
 const s:GoogleSession={id:u.id,name:u.user_metadata?.full_name||u.user_metadata?.name||u.email.split("@")[0],email:u.email,avatar:u.user_metadata?.avatar_url||u.user_metadata?.picture||"",provider:u.app_metadata?.provider==="google"?"google":provider,access_token:token,refresh_token:refresh,expires_at:expires?Date.now()+expires*1000:undefined};
 save(s);void upsertProfile(s);return s}
async function upsertProfile(s:GoogleSession){if(!s.id||!s.access_token)return;try{await fetch(`${SUPABASE_URL}/rest/v1/profiles`,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${s.access_token}`,"Content-Type":"application/json",Prefer:"resolution=merge-duplicates"},body:JSON.stringify({id:s.id,full_name:s.name,email:s.email,avatar_url:s.avatar||null})})}catch{}}
export function startGoogleSignIn(){if(!isGoogleAuthConfigured())return false;const r=`${window.location.origin}${window.location.pathname}`;window.location.assign(`${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(r)}`);return true}
export async function completeGoogleSignInFromHash():Promise<GoogleSession|null>{if(!isGoogleAuthConfigured()||!window.location.hash.includes("access_token="))return null;const p=new URLSearchParams(window.location.hash.slice(1));const t=p.get("access_token");if(!t)return null;if(p.get("type")==="recovery"){window.sessionStorage.setItem("educafe_recovery_token",t);return null}const s=await userFromToken(t,p.get("refresh_token")||undefined,Number(p.get("expires_in")||0),"google");if(s)window.history.replaceState(null,"",window.location.pathname+window.location.search);return s}
async function authPost(path:string,body:object){const res=await fetch(`${SUPABASE_URL}${path}`,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,"Content-Type":"application/json"},body:JSON.stringify(body)});const data=await res.json().catch(()=>({}));return{res,data}}
function errMsg(d:any,fallback:string,status?:number){const code=(d?.error_code||d?.code||"").toString();const m=(d?.msg||d?.message||d?.error_description||d?.error||"").toString();
 if(code==="over_email_send_rate_limit"||/rate limit/i.test(m))return"Too many code emails sent. Wait 1 hour and try again, or sign in with password.";
 if(code==="email_address_not_authorized"||/not authorized/i.test(m))return"This email cannot receive a code yet — email sending setup is pending. Try Google sign-in, or tell the site owner.";
 if(code==="otp_expired"||/expired/i.test(m))return"Code expired. Tap Send code again for a new code.";
 if(code==="invalid_otp"||/invalid.*(otp|code|token)/i.test(m))return"Wrong code. Check the 6-digit code in your email and try again.";
 if(/invalid login/i.test(m))return"Wrong email or password.";
 if(/email not confirmed/i.test(m))return"Email not confirmed yet. Use the email code sign-in instead — no password needed.";
 if(/already registered|already exists/i.test(m))return"This email already has an account. Sign in instead.";
 if(code==="weak_password"||/password.*(weak|short|at least)/i.test(m))return"Password is too weak. Use at least 8 characters with a number.";
 if(/invalid.*email|email.*invalid/i.test(m))return"That email address does not look correct. Check it and try again.";
 if(/error sending/i.test(m))return"Code email could not be sent. Wait a minute and try again.";
 return m||`${fallback}${status?` (error ${status})`:""} Try again.`}
export async function emailSignUp(name:string,email:string,password:string){const{res,data}=await authPost(`/auth/v1/signup?redirect_to=${encodeURIComponent(window.location.origin+window.location.pathname)}`,{email,password,data:{full_name:name}});if(!res.ok)throw new Error(errMsg(data,"Could not create account.",res.status));if(data.access_token){const s=await userFromToken(data.access_token,data.refresh_token,data.expires_in,"email");return{session:s,message:"Account created. You are signed in."}}return{session:null,message:"Account created. Check your email, click the confirm link, then sign in here."}}
export async function emailSignIn(email:string,password:string){const{res,data}=await authPost(`/auth/v1/token?grant_type=password`,{email,password});if(!res.ok)throw new Error(errMsg(data,"Could not sign in.",res.status));const s=await userFromToken(data.access_token,data.refresh_token,data.expires_in,"email");if(!s)throw new Error("Signed in, but profile could not load. Try again.");return s}
export async function forgotPassword(email:string){const{res,data}=await authPost(`/auth/v1/recover?redirect_to=${encodeURIComponent(window.location.origin+window.location.pathname)}`,{email});if(!res.ok)throw new Error(errMsg(data,"Could not send reset email.",res.status));return"Check your email for the password reset link."}
export async function setNewPassword(password:string){const t=window.sessionStorage.getItem("educafe_recovery_token");if(!t)throw new Error("Reset link expired. Use Forgot password again.");const res=await fetch(`${SUPABASE_URL}/auth/v1/user`,{method:"PUT",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:JSON.stringify({password})});if(!res.ok){const d=await res.json().catch(()=>({}));throw new Error(errMsg(d,"Could not set new password.",res.status))}window.sessionStorage.removeItem("educafe_recovery_token");window.history.replaceState(null,"",window.location.pathname);return"Password changed. Sign in with your new password."}
export function hasRecoveryToken(){try{return Boolean(window.sessionStorage.getItem("educafe_recovery_token"))||window.location.hash.includes("type=recovery")}catch{return false}}
export async function signOutSupabase(){const s=getGoogleSession();if(s?.access_token){try{await fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:"POST",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${s.access_token}`}})}catch{}}clearGoogleSession()}

// Email OTP (primary sign-in): Supabase emails a 6-digit code; verifying it
// creates the account/profile on first use. create_user defaults to true.
export async function sendEmailOtp(email:string,name?:string){
 const{res,data}=await authPost(`/auth/v1/otp`,{email,create_user:true,data:name?{full_name:name}:{}});
 if(!res.ok)throw new Error(errMsg(data,"Could not send code.",res.status));
 return"Code sent. Check your email inbox (and spam) for the 6-digit code."}
export async function verifyEmailOtp(email:string,code:string){
 const{res,data}=await authPost(`/auth/v1/verify`,{type:"email",email,token:code.trim()});
 if(!res.ok)throw new Error(errMsg(data,"Could not verify code.",res.status));
 const s=await userFromToken(data.access_token,data.refresh_token,data.expires_in,"email");
 if(!s)throw new Error("Code verified, but profile could not load. Try again.");return s}
// After OTP verify during account creation, set the user's password on the
// live session so later sign-in is email + password on any system.
export async function setPasswordForSession(accessToken:string,password:string){
 const res=await fetch(`${SUPABASE_URL}/auth/v1/user`,{method:"PUT",headers:{apikey:SUPABASE_ANON_KEY,Authorization:`Bearer ${accessToken}`,"Content-Type":"application/json"},body:JSON.stringify({password})});
 if(!res.ok){const d=await res.json().catch(()=>({}));throw new Error(errMsg(d,"Could not set password.",res.status))}
 return"Password set."}
