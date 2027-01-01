"use client";
import { useEffect, useRef } from "react";

type Drop={x:number;y:number;vx:number;vy:number;r:number;a:number};

export default function SplashCursor(){
 const ref=useRef<HTMLCanvasElement|null>(null);
 useEffect(()=>{
  if(typeof window==="undefined")return;
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  if(!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
  const canvas=ref.current; if(!canvas)return;
  const ctx=canvas.getContext("2d"); if(!ctx)return;
  let w=0,h=0,raf=0,last=0,lx=0,ly=0,has=false;
  const drops:Drop[]=[];
  const resize=()=>{const d=Math.min(window.devicePixelRatio||1,1.5);w=window.innerWidth;h=window.innerHeight;canvas.width=w*d;canvas.height=h*d;canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(d,0,0,d,0,0);};
  const add=(x:number,y:number,n:number,power:number)=>{for(let i=0;i<n;i++){const ang=Math.random()*Math.PI*2;const sp=(Math.random()*0.7+0.2)*power;drops.push({x,y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-0.25,r:Math.random()*5+2.5,a:0.34});}if(drops.length>140)drops.splice(0,drops.length-140);};
  const move=(e:MouseEvent)=>{const now=performance.now();if(has){const dx=e.clientX-lx,dy=e.clientY-ly;const dist=Math.hypot(dx,dy);if(dist>14&&now-last>28){add(e.clientX,e.clientY,3,0.75);last=now;}}lx=e.clientX;ly=e.clientY;has=true;};
  const click=(e:MouseEvent)=>add(e.clientX,e.clientY,14,1.7);
  const tick=()=>{ctx.clearRect(0,0,w,h);for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.x+=d.vx;d.y+=d.vy;d.vx*=0.94;d.vy=d.vy*0.94+0.018;d.a*=0.955;d.r*=0.985;if(d.a<0.012){drops.splice(i,1);continue;}ctx.beginPath();ctx.fillStyle=`rgba(242,140,40,${d.a})`;ctx.arc(d.x,d.y,d.r,0,Math.PI*2);ctx.fill();}raf=requestAnimationFrame(tick);};
  resize();window.addEventListener("resize",resize);window.addEventListener("mousemove",move,{passive:true});window.addEventListener("mousedown",click,{passive:true});raf=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);window.removeEventListener("mousemove",move);window.removeEventListener("mousedown",click);};
 },[]);
 return <canvas ref={ref} aria-hidden="true" data-splash-cursor="light-saffron" style={{position:"fixed",inset:0,pointerEvents:"none",zIndex:9998}}/>;
}
