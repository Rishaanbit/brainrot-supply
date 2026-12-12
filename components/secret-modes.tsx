"use client";
import { useEffect, useRef, useState } from "react";
import { Cat, PawPrint, Sparkles, X } from "lucide-react";

const stickerThemes = {
  awesome: {id:"rainbow",name:"Awesome mode"},
  "zero gravity": {id:"space",name:"Zero gravity"},
  "1999": {id:"retro",name:"Welcome to 1999"},
  blueprint: {id:"blueprint",name:"Behind the seams"},
  "capy spa": {id:"spa",name:"Capybara hot spring"},
  "cat takeover": {id:"cats",name:"The cats run this shop now"},
  "six seven": {id:"chaos",name:"Brainrot level: 67"},
} as const;
export type StickerTheme = keyof typeof stickerThemes;
export const secretCodes = {
  "bubble wrap": {id:"bubbles",name:"Bubble wrap"},
  "out of ink": {id:"ink",name:"The printer ran out of color"},
  "paws off": {id:"paws",name:"Someone walked through the ink"},
  "do a barrel roll": {id:"roll",name:"Laundry spin cycle"},
  "mirror mirror": {id:"mirror",name:"Something looks backwards"},
  "tiny merch": {id:"tiny",name:"Merch for ants"},
  "party time": {id:"party",name:"Absolutely no occasion required"},
  "snow day": {id:"snow",name:"Forecast: extremely online"},
  "comic relief": {id:"comic",name:"Meanwhile, in the merch universe…"},
} as const;
const modes = {...stickerThemes,...secretCodes};
type ModeKey = keyof typeof modes;
export function revealStickerTheme(theme:StickerTheme){
  window.dispatchEvent(new CustomEvent("brainrot-secret",{detail:theme}));
}
export function revealSecret(code:string) {
  const normalized = code.trim().toLowerCase().replace(/\s+/g," ");
  if (!Object.hasOwn(secretCodes,normalized)) return false;
  window.dispatchEvent(new CustomEvent("brainrot-secret",{detail:normalized}));
  return true;
}
export default function SecretModes() {
  const [active,setActive]=useState<{code:ModeKey;run:number}|null>(null);
  useEffect(()=>{
    let buffer="",lastKey=0;
    const reveal=(event:Event)=>{
      const code=(event as CustomEvent).detail;
      if (typeof code === "string" && Object.hasOwn(modes,code)) setActive({code:code as ModeKey,run:Date.now()});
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
    const name=`secret-${modes[active.code].id}`;
    document.body.classList.add(name);
    if(active.code==="bubble wrap")return ()=>document.body.classList.remove(name);
    const timer=setTimeout(()=>setActive(null),30000);
    return ()=>{document.body.classList.remove(name);clearTimeout(timer);};
  },[active]);
  if(!active)return null;
  const mode=modes[active.code];
  if(mode.id==="bubbles")return <BubbleWrap close={()=>setActive(null)}/>;
  return <>
    {mode.id==="paws" && <PawTrail/>}
    <div className={`secret-atmosphere atmosphere-${mode.id}`} aria-hidden="true" key={active.run}>
      {Array.from({length:18},(_,i)=><span key={i} style={{left:`${(i*37)%100}%`,top:`${(i*23)%96}%`,animationDelay:`-${i*.7}s`,animationDuration:`${7+i%5}s`}}>
        {mode.id==="cats"?<Cat size={36+i%3*14}/>:mode.id==="space"?<Sparkles size={18+i%3*8}/>:mode.id==="chaos"?(i%2?"7":"6"):mode.id==="snow"?"✳":mode.id==="party"?["✦","●","▰"][i%3]:null}
      </span>)}
    </div>
    <div className="secret-controls"><span role="status">{mode.name}</span><button onClick={()=>setActive(null)} aria-label="Reset secret effect"><X size={18}/>Back to normal</button></div>
  </>;
}

function BubbleWrap({close}:{close:()=>void}){
  const sheet=useRef<HTMLDialogElement>(null);
  const [popped,setPopped]=useState<number[]>([]);
  useEffect(()=>{
    const dialog=sheet.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={sheet} className="bubble-sheet" aria-label="Bubble wrap" onCancel={close}>
    <div className="sheet-head"><h2>Bubble wrap</h2><button onClick={close} aria-label="Close bubble wrap"><X/></button></div>
    <p role="status">{popped.length===20?"All popped. The cat is impressed.":(20-popped.length)+" left to pop"}</p>
    <div className="bubble-grid">{Array.from({length:20},(_,i)=>
      <button key={i} aria-label={'Pop bubble '+(i+1)} disabled={popped.includes(i)} onClick={()=>setPopped(p=>[...p,i])}/>
    )}</div>
    <button className="fresh-sheet" onClick={()=>setPopped([])}>Fresh sheet</button>
  </dialog>;
}

function PawTrail(){
  const [prints,setPrints]=useState<{x:number;y:number;angle:number;id:number}[]>([]);
  useEffect(()=>{
    let x=-100,y=-100,id=0;
    const draw=(event:PointerEvent)=>{
      if(Math.hypot(event.clientX-x,event.clientY-y)<45)return;
      const angle=Math.atan2(event.clientY-y,event.clientX-x)*180/Math.PI+90;
      x=event.clientX;y=event.clientY;
      const mark={x,y:y+(id%2?8:-8),angle,id:id++};
      setPrints(p=>[...p.slice(-12),mark]);
    };
    window.addEventListener("pointermove",draw);
    window.addEventListener("pointerdown",draw);
    return ()=>{window.removeEventListener("pointermove",draw);window.removeEventListener("pointerdown",draw);};
  },[]);
  return <div className="paw-trail" aria-hidden="true">{prints.map(p=><PawPrint key={p.id} size={24} style={{left:p.x-12,top:p.y-12,rotate:p.angle+'deg'}}/>)}</div>;
}
