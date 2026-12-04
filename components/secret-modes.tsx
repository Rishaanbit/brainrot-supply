"use client";
import { useEffect, useState } from "react";
import { Cat, Sparkles, X } from "lucide-react";

export const secretCodes = {
  awesome: {id:"rainbow",name:"Awesome mode"},
  "zero gravity": {id:"space",name:"Zero gravity"},
  "1999": {id:"retro",name:"Welcome to 1999"},
  blueprint: {id:"blueprint",name:"Behind the seams"},
  "capy spa": {id:"spa",name:"Capybara hot spring"},
  "cat takeover": {id:"cats",name:"The cats run this shop now"},
  "six seven": {id:"chaos",name:"Brainrot level: 67"},
} as const;
export type SecretCode = keyof typeof secretCodes;
export function revealSecret(code:string) {
  const normalized = code.trim().toLowerCase().replace(/\s+/g," ");
  if (!Object.hasOwn(secretCodes,normalized)) return false;
  window.dispatchEvent(new CustomEvent("brainrot-secret",{detail:normalized}));
  return true;
}
export default function SecretModes() {
  const [active,setActive]=useState<{code:SecretCode;run:number}|null>(null);
  useEffect(()=>{
    let buffer="",lastKey=0;
    const reveal=(event:Event)=>{
      const code=(event as CustomEvent).detail;
      if (typeof code === "string" && Object.hasOwn(secretCodes,code)) setActive({code:code as SecretCode,run:Date.now()});
    };
    const keys=(event:KeyboardEvent)=>{
      if(event.key==="Escape"){setActive(null);buffer="";return;}
      if(event.ctrlKey||event.metaKey||event.altKey||event.repeat||document.querySelector('[role="dialog"]')||
        (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable="true"]')))return;
      if(event.key.length!==1)return;
      if(Date.now()-lastKey>2500)buffer="";
      lastKey=Date.now();buffer=(buffer+event.key.toLowerCase()).slice(-40);
      for(const code of Object.keys(secretCodes))if(buffer.endsWith(code)){revealSecret(code);buffer="";break;}
    };
    window.addEventListener("brainrot-secret",reveal);window.addEventListener("keydown",keys);
    return ()=>{window.removeEventListener("brainrot-secret",reveal);window.removeEventListener("keydown",keys);};
  },[]);
  useEffect(()=>{
    if(!active)return;
    const name=`secret-${secretCodes[active.code].id}`;
    document.body.classList.add(name);
    const timer=setTimeout(()=>setActive(null),30000);
    return ()=>{document.body.classList.remove(name);clearTimeout(timer);};
  },[active]);
  if(!active)return null;
  const mode=secretCodes[active.code];
  return <>
    <div className={`secret-atmosphere atmosphere-${mode.id}`} aria-hidden="true" key={active.run}>
      {Array.from({length:18},(_,i)=><span key={i} style={{left:`${(i*37)%100}%`,top:`${(i*23)%96}%`,animationDelay:`-${i*.7}s`,animationDuration:`${7+i%5}s`}}>
        {mode.id==="cats"?<Cat size={36+i%3*14}/>:mode.id==="space"?<Sparkles size={18+i%3*8}/>:mode.id==="chaos"?(i%2?"7":"6"):null}
      </span>)}
    </div>
    <div className="secret-controls"><span role="status">{mode.name}</span><button onClick={()=>setActive(null)} aria-label="Reset secret effect"><X size={18}/>Back to normal</button></div>
  </>;
}
