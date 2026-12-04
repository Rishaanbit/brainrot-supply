"use client";
import { useRef } from "react";
import { Cat, Coffee, Egg, Bug, Waves } from "lucide-react";
import { revealSecret, type SecretCode } from "./secret-modes";
export type StickerKind = "cat" | "67" | "chill" | "coffee" | "404" | "delulu" | "egg";
const labels:Record<StickerKind,string>={cat:"employee of the month","67":"six or seven?",chill:"do not disturb",coffee:"emotional support coffee","404":"brain.exe",delulu:"reality check",egg:"nothing to see here"};
const codes:Record<StickerKind,SecretCode>={cat:"cat takeover","67":"six seven",chill:"capy spa",coffee:"1999","404":"blueprint",delulu:"zero gravity",egg:"awesome"};
export default function MemeSticker({kind}:{kind:StickerKind}){
  const taps=useRef({count:0,time:0});
  function tap(){const now=Date.now();taps.current={count:now-taps.current.time<1800?taps.current.count+1:1,time:now};if(taps.current.count===5){revealSecret(codes[kind]);taps.current.count=0;}}
  return <div className={`sticker-wrap sticker-${kind}`}><button className="meme-sticker" aria-label={`Sticker: ${labels[kind]}`} onClick={tap}><span className="sticker-symbol" aria-hidden="true">
    {kind==="cat"&&<Cat size={32}/>}{kind==="67"&&<b className="seesaw-right">6 · 7</b>}{kind==="chill"&&<Waves size={32}/>}{kind==="coffee"&&<Coffee size={32}/>}{kind==="404"&&<Bug size={32}/>}{kind==="delulu"&&<span>delulu</span>}{kind==="egg"&&<Egg size={32}/>}
  </span><span>{labels[kind]}</span></button></div>;
}
