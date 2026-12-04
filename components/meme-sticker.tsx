"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { Cat, Coffee, Egg, Sparkles, Bug, Waves } from "lucide-react";

export type StickerKind = "cat" | "67" | "chill" | "coffee" | "404" | "delulu" | "egg";
const labels: Record<StickerKind, string> = {cat:"employee of the month", "67":"six or seven?", chill:"do not disturb", coffee:"emotional support coffee", "404":"brain.exe", delulu:"reality check", egg:"nothing to see here"};

export default function MemeSticker({kind}: {kind: StickerKind}) {
  const [taps, setTaps] = useState(0);
  const active = taps > 0;
  const chill = kind === "chill" && taps % 2 === 1;
  useEffect(() => {
    if (kind !== "chill") return;
    document.body.classList.toggle("capy-chill", chill);
    return () => document.body.classList.remove("capy-chill");
  }, [kind, chill]);
  const messages: Record<StickerKind, string> = {
    cat: ["", "The manager says meow.", "You may now pet the manager.", "Prrrr. Your performance review is excellent."][Math.min(taps,3)],
    "67": taps % 2 ? "Six. Probably." : "Seven. Final answer. Probably.",
    chill: chill ? "Capy mode: on. Absolutely no thoughts. Tap to return." : "Back from the hot spring.",
    coffee: `Refill ${taps}. ${taps >= 3 ? "The mug can now hear colors." : "Productivity remains at zero."}`,
    "404": taps % 2 ? "One braincell recovered. Please handle with care." : "Braincell wandered off again. Tap to reboot.",
    delulu: taps % 2 ? "Reality rejected. Delulu accepted." : "Reality restored. Allegedly.",
    egg: "You found the secret confetti. Extremely important work.",
  };
  return <div className={`sticker-wrap sticker-${kind} ${active ? "sticker-discovered" : ""}`}>
    <button className="meme-sticker" aria-label={`Sticker: ${labels[kind]}`} aria-pressed={kind === "chill" ? chill : undefined} onClick={() => setTaps(t => t + 1)}>
      <span className="sticker-symbol" key={taps} aria-hidden="true">
        {kind === "cat" && <Cat size={32}/>}
        {kind === "67" && <b className={taps % 2 ? "seesaw-left" : "seesaw-right"}>6 · 7</b>}
        {kind === "chill" && <Waves size={32}/>}
        {kind === "coffee" && <><Coffee size={32}/>{active && <i className="coffee-steam">≈</i>}</>}
        {kind === "404" && (taps % 2 ? <Sparkles size={32}/> : <Bug size={32}/>)}
        {kind === "delulu" && <span className={taps % 2 ? "mirror-word" : ""}>delulu</span>}
        {kind === "egg" && (active ? <Sparkles size={32}/> : <Egg size={32}/>)}
      </span>
      <span>{kind === "404" && taps % 2 ? "brain found!" : labels[kind]}</span>
    </button>
    <span className="sticker-reply" role="status">{active ? messages[kind] : ""}</span>
    {kind === "egg" && active && <span className="sticker-confetti" key={taps} aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{"--x":`${(i%8-3.5)*25}px`,"--y":`${-45-(i%4)*22}px`,"--r":`${i*47}deg`,"--delay":`${i%3*40}ms`} as CSSProperties}/>)}</span>}
  </div>;
}
