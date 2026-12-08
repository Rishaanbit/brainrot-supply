"use client";
import { useRef, useState } from "react";
import { Cat, Coffee, Egg, Bug, Waves } from "lucide-react";
import { revealStickerTheme, type StickerTheme } from "./secret-modes";
export type StickerKind = "cat" | "67" | "chill" | "coffee" | "404" | "delulu" | "egg";
const labels:Record<StickerKind,string>={cat:"employee of the month","67":"six or seven?",chill:"do not disturb",coffee:"emotional support coffee","404":"brain.exe",delulu:"reality check",egg:"nothing to see here"};
const codes:Record<StickerKind,StickerTheme>={cat:"cat takeover","67":"six seven",chill:"capy spa",coffee:"1999","404":"blueprint",delulu:"zero gravity",egg:"awesome"};
export default function MemeSticker({kind}:{kind:StickerKind}){
  const [reaction,setReaction]=useState(0);
  const [pulse,setPulse]=useState(0);
  const taps=useRef({count:0,time:0});
  function tap(){const now=Date.now();taps.current={count:now-taps.current.time<1800?taps.current.count+1:1,time:now};setReaction(taps.current.count === 1 ? 1 : 2);setPulse(p=>p+1);if(taps.current.count===5){revealStickerTheme(codes[kind]);taps.current.count=0;setReaction(0);}}
  const replies:Record<StickerKind,[string,string]>={
    cat:["meow.","purrmission granted."],
    "67":["six…","…seven. probably."],
    chill:["shhh.","currently doing absolutely nothing."],
    coffee:["one sip.","still not a morning person."],
    "404":["searching for brain…","one braincell. shared by everyone."],
    delulu:["reality called.","we declined."],
    egg:["was that a crack?","definitely nothing in here."],
  };
  return <div className={`sticker-wrap sticker-${kind} reaction-${reaction}`}><button className="meme-sticker" aria-label={`Sticker: ${labels[kind]}`} onClick={tap}><span className="sticker-symbol" key={pulse} aria-hidden="true">
    {kind==="cat"&&<Cat size={32}/>}{kind==="67"&&<b className={reaction===1?"seesaw-left":"seesaw-right"}>6 · 7</b>}{kind==="chill"&&<Waves size={32}/>}{kind==="coffee"&&<><Coffee size={32}/>{reaction>0&&<i className="coffee-steam">≈</i>}</>}{kind==="404"&&<Bug size={32}/>}{kind==="delulu"&&<span className={reaction===2?"mirror-word":""}>delulu</span>}{kind==="egg"&&<Egg size={32}/>}
  </span><span>{labels[kind]}</span></button><span className="tap-reply" role="status">{reaction ? replies[kind][reaction-1] : ""}</span></div>;
}
