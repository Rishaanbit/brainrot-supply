"use client";
import {useState,useEffect,useRef,type ReactNode} from "react";
import {Brain,ChartNoAxesCombined,Shirt,Landmark,LockKeyhole,X,Skull,ArrowUpRight,Link} from "lucide-react";
import {asset,linkFor} from "../lib/asset";
import {products,type Product} from "../lib/goods";
import {secretCodes} from "./secret-modes";
import "./club.css";

function read<T,>(key:string,initial:T):T{try{return JSON.parse(localStorage.getItem(key)||"null")??initial}catch{return initial}}
function write(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
export function useClub(){
 const [keys,setKeys]=useState<string[]>([]);
 useEffect(()=>{
  const qualifies=(code:unknown):code is string=>typeof code==="string" && Object.hasOwn(secretCodes,code);
  const saved=read<unknown>("found",[]);
  const found=new Set(Array.isArray(saved)?saved.filter(qualifies):[]);
  const frame=requestAnimationFrame(()=>setKeys([...found]));
  const find=(event:Event)=>{
   const code=(event as CustomEvent<unknown>).detail;
   if(!qualifies(code)||found.has(code))return;
   found.add(code);
   const progress=[...found];
   write("found",progress);
   setKeys(progress);
  };
  window.addEventListener("brainrot-secret",find);
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener("brainrot-secret",find)};
 },[]);
 return {keys,unlocked:keys.length>=3};
}
type State=ReturnType<typeof useClub>;
type Open=(p:Product)=>void;
const get=(id:number)=>products.find(p=>p.id===id)!;
function src(p:Product){return asset("images/mockups/normalized/"+encodeURIComponent(p.mockup.replace(/\.png$/,"-cutout.webp")))}
// Use the catalog tee as the base and layer the night-shift print over the chest.
export function AfterHours(){
 return <svg className="after-hours" viewBox="0 0 1000 1000" role="img" aria-label="Black After Hours tee with gold lettering and a crescent moon">
  <image href={src(get(1))} width="1000" height="1000"/>
  <path fill="#000000" d="M304 325H695V646H304Z"/>
  <g fill="#ffdc78" transform="translate(70 63) scale(.86)">
   <path d="M510 259a49 49 0 1 0 44 68 48 48 0 0 1-44-68Z"/>
   <path d="M543 268l5 15 15 5-15 5-5 15-5-15-15-5 15-5zM409 302l5 17 17 5-17 5-5 17-5-17-17-5 17-5zM597 311l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/>
   <g textAnchor="middle" fontFamily="sans-serif" fontWeight="1000" letterSpacing="-6" transform="translate(500 470) skewX(-9) translate(-425 -470)" fontSize="118">
    <text x="425" y="463" textLength="350" lengthAdjust="spacingAndGlyphs">AFTER</text>
    <text x="425" y="558" textLength="390" lengthAdjust="spacingAndGlyphs">HOURS</text>
   </g>
   <text x="500" y="620" fontFamily="monospace" fontSize="39" fontWeight="bold" letterSpacing="4" textAnchor="middle">03:00 AM</text>
   <path d="M318 603h54m256 0h54" stroke="#ffdc78" strokeWidth="5"/>
  </g>
 </svg>
}
export function Special({id}:{id:number}){
 return <div className={"special s"+id}>{id===18?<div className="mystery">?</div>:(id===19?[12,13]:[14,16]).map(n=><img key={n} alt={get(n).name} src={src(get(n))}/>)}</div>
}
export function Share({label,hash}:{label:string,hash:string}){
 const [status,set]=useState("");
 return <div className="shareBox"><button className="pill" onClick={async()=>{const u=linkFor(hash);if(u.startsWith("#"))return set(u);try{await navigator.clipboard.writeText(u);set("Copied!");setTimeout(()=>set(""),2300)}catch{set(u)}}}><Link size={16}/>{status==="Copied!"?status:label}</button>{status.startsWith("#")&&<p>Append this code to the preview address on another copy of the file. Hosted stores share a full link.</p>}{(status.startsWith("#")||status.startsWith("http"))&&<input readOnly aria-label="Copy link" onFocus={e=>e.target.select()} value={status}/>}</div>
}
const tabs=["Brainrot test","Market","Meme maker","Museum","Graveyard","Secret drop"];
const icons=[Brain,ChartNoAxesCombined,Shirt,Landmark,Skull,LockKeyhole];
export function Club({club:c,open,save}:{club:State,open:Open,favorites:number[],save:(ids:number[])=>void}){
 const [tab,set]=useState(-1);
 const [params,update]=useState(new URLSearchParams());
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  function route(){
   const q=new URLSearchParams(location.hash.slice(1));update(q);
   set(q.has("wishlist")?6:q.has("challenge")?0:q.has("paid")?7:-1);
  }
  route();window.addEventListener("hashchange",route);return()=>window.removeEventListener("hashchange",route);
 },[]);
 useEffect(()=>{if(tab>=0)ref.current?.showModal();else ref.current?.close()},[tab]);
 function close(){set(-1);if(["challenge","wishlist","paid"].some(k=>params.has(k))){history.replaceState(null,"",location.pathname+location.search);update(new URLSearchParams())}}
 function show(p:Product){close();open(p)}
 const ids=Array.from(new Set((params.get("wishlist")||"").split(",").map(Number))).filter(n=>get(n)&&n!==20);
 const title=tabs[tab]|| (tab===6?"Shared wishlist":"Back from Stripe");
 return <>
 <nav className="clubbar" aria-label="Explore Brainrot Supply">{tabs.map((t,i)=>{const Icon=icons[i];return <button key={t} onClick={()=>set(i)}><Icon size={17}/>{t}{i===5&&<b>{c.unlocked?"✓":Math.min(c.keys.length,3)+"/3"}</b>}</button>})}</nav>
 <dialog className="club" aria-label={title} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
 <div key={tab} className="inside"><button aria-label="Close" className="quit" onClick={close}><X/></button>
 <small>BRAINROT SUPPLY / CLUB</small><h2>{title}</h2>
 {tab===0&&<Quiz open={show} challenge={params.get("challenge")}/>}
 {tab===1&&<Market/>}
 {tab===2&&<Maker/>}
 {(tab===3||tab===4)&&<History dead={tab===4}/>}
 {tab===5&&<>
  <p>{c.unlocked?"Welcome to the night shift.":"Find three different Easter eggs to unlock a hidden tee."}</p>
  <div className="found" aria-label={Math.min(c.keys.length,3)+" of 3 found"}>{[0,1,2].map(i=><span key={i} data-found={i<c.keys.length}>{i<c.keys.length?"★":"?"}</span>)}</div>
  {c.unlocked&&<Pick id={20} open={show}/>}
 </>}
 {tab===6&&<>{ids.length?<button className="pill" onClick={()=>{save(ids);close()}}>Save all {ids.length} to my favorites</button>:<p>No available products in this list.</p>}{ids.map(id=><Pick key={id} id={id} open={show}/>)}</>}
 {tab===7&&<p>Check your Stripe receipt for payment confirmation. Your bag is still here if you need it.</p>}
 </div></dialog></>
}
function Pick({id,open}:{id:number,open:Open}){
 const p=get(id);
 return <button className="pick" onClick={()=>open(p)}><span>{id===20?<AfterHours/>:id>=18?<Special id={id}/>:<img alt="" src={src(p)}/>}</span><strong>{p.name}<small>{id>=18?p.meme:p.era} · ${p.price}</small></strong><ArrowUpRight/></button>
}
const questions=[
 ["Your phone hits 1%. You…","Plug it in","Finish the video","Record its final moments"],
 ["Someone says six. What comes next?","Depends on the question","Seven","Both hands start moving"],
 ["You see a capybara.","Nice rodent","Take a photo","That’s my therapist"],
 ["What’s for breakfast?","Toast","Iced coffee","The comments section"],
 ["Your group chat goes quiet.","Enjoy the peace","Send a sticker","Drop 38 reels"],
 ["The Wi-Fi goes out.","Go outside","Restart the router","Start narrating my own feed"],
 ["Your friend sends a three-minute voice note. You…","Listen at normal speed","Play it at 2×","Ask for a highlights reel"],
 ["You see a raccoon washing a grape. What’s your first thought?","Cute","My group chat needs this","He’s the CEO of produce"],
 ["Your camera roll is mostly…","Photos I took","Screenshots I forgot about","Reaction images sorted by emotional damage"],
 ["Someone says ‘let him cook.’ You look for…","A stove","The rest of the story","A fire extinguisher and the popcorn emoji"],
 ["You walk into a room and forget why. What happened?","I got distracted","My brain is buffering","The side quest expired"],
 ["A song comes on that you know by heart. How much can you sing?","The whole thing","Just the chorus","Exactly nine seconds and a sound effect"],
 ["Your friend trips and lands perfectly on a bench. You say…","You okay?","Smooth recovery","Bro skipped the cutscene"],
 ["You get eight hours of sleep. How do you feel?","Rested","Surprised","Like I missed three seasons of group chat lore"],
 ["Pick your final boss.","Monday","Screen time report","A video with no subway footage"]
];
function Quiz({open,challenge}:{open:Open,challenge:string|null}){
 const [answers,set]=useState<number[]>([]);
 const [started,start]=useState(false);
 const n=answers.length,total=questions.length;
 const score=Math.round(answers.reduce((a,b)=>a+b,0)*100/(total*2));
 const rank=score<25?0:score<55?1:score<80?2:3;
 const friend=challenge && /^([0-9]{1,2}|100)$/.test(challenge) ? Number(challenge) : null;
 if(!started)return <>
  <p>Pick the answer that sounds most like you for each of {total} questions. There’s no timer and no wrong answer.</p>
  <p>Each pick adds 0, 1 or 2 points. We turn your total into a percentage, give you a rank and match you with merch. Higher scores mean more brainrot.</p>
  {friend!==null&&<p>Your friend scored {friend}%. Can you beat it?</p>}
  <button className="pill" onClick={()=>start(true)}>Start quiz <ArrowUpRight size={18}/></button>
 </>;
 if(n<total)return <>
  <progress aria-label="Quiz progress" max={total} value={n+1}/>
  <div aria-live="polite" aria-atomic="true"><small>QUESTION {n+1} / {total}</small><h3>{questions[n][0]}</h3></div>
  {[0,1,2].map(position=>{
   const points=(position+n)%3;
   return <button className="answer" key={position} onClick={()=>set([...answers,points])}>{questions[n][points+1]}<ArrowUpRight size={18}/></button>
  })}
 </>;
 return <>
 {friend!==null&&<p>Your friend scored {friend}%.</p>}
 <div className="score">{score}%</div><h3>{["Grass toucher","Casual scroller","Group chat MVP","Chronically online"][rank]}</h3>
 <p>{["You still recognize trees without a location tag.","Your feed and your sleep schedule are on speaking terms.","Your friends have muted you out of love.","Your screen time report needs a second screen."][rank]}</p>
 <Pick id={[16,7,14,1][rank]} open={open}/><Share label="Challenge a friend" hash={"challenge="+score}/><button className="pill" onClick={()=>set([])}>Retake</button></>
}
function Market(){
 const prices=["Mugs","T-shirts","Hoodies"].map(type=>({
  type,price:Math.min(...products.filter(p=>p.type===type).map(p=>p.price))
 }));
 const max=Math.max(...prices.map(p=>p.price));
 return <><p>Starting prices in USD · Store preview</p>
 {prices.map(({type,price})=><div className="price-row" key={type}>
  <strong>{type}</strong><span>${price}</span>
  <div aria-hidden="true" style={{width:price/max*100+"%"}}/>
 </div>)}</>
}
const exhibits=[
 ["2010","Double Rainbow","One man looked up. The whole internet looked up with him."],
 ["2011","Nyan Cat","A pastry cat flew through space and took the replay button with it."],
 ["2012","Grumpy Cat","The face of every Monday morning."],
 ["2013","Doge","Such captions. Very font. Wow."],
 ["2014","Kermit sipping tea","A masterclass in minding everyone else’s business."],
 ["2015","The Dress","Friendships survived. Color theory barely did."],
 ["2016","Damn Daniel","White sneakers got their own catchphrase."],
 ["2017","Distracted Boyfriend","Three people, infinite bad decisions."],
 ["2018","Is this a pigeon?","A butterfly gets wildly misidentified."],
 ["2019","Woman yelling at a cat","Two unrelated photos become one very tense dinner."],
 ["2020","Among Us","Public trust in the color red collapses."],
 ["2021","Bernie’s mittens","One folding chair appeared at every event imaginable."],
 ["2022","It’s corn!","A vegetable finally got a theme song."],
 ["2023","Grimace Shake","One sip, a hard cut, and suddenly you’re face down in a parking lot covered in purple goo."],
 ["2023","Skibidi Toilet","You blinked during a singing toilet video and missed three seasons of lore."],
 ["2023","Girl dinner","Snacks on a plate get a rebrand."],
 ["2024","Moo Deng","A tiny hippo became the internet’s favorite ankle biter."],
 ["2024","🎶 LOW TAPER FADE","Imagine asking your barber for a haircut and the whole shop starts singing."],
 ["2025","6–7","Two numbers. No consensus on what they mean."],
 ["2026","The Brainrot Supply collection","Our time capsule of tees, mugs and questionable screen time."]
];
const museumYears=Array.from(new Set(exhibits.map(([date])=>date)));
const graves=[
 ["Planking","Laid to rest in exactly the position it would have wanted."],
 ["Harlem Shake","The beat dropped. It never got back up."],
 ["Mannequin Challenge","We’re still waiting for someone to yell cut."],
 ["Dabbing","Survived until the principal did it at assembly."]
];
function History({dead}:{dead:boolean}){
 const [year,set]=useState(0);
 const [flowers,place]=useState<number[]>([]);
 useEffect(()=>{const frame=requestAnimationFrame(()=>place(read("flowers",[])));return()=>cancelAnimationFrame(frame)},[]);
 return dead?<>{graves.map(([name,line],i)=><div key={name} className="grave"><Skull/><h3>{name}</h3><p>{line}</p><button className="pill" disabled={flowers.includes(i)} onClick={()=>{place([...flowers,i]);write("flowers",[...flowers,i])}}>{flowers.includes(i)?"🌹 Paid respects":"Press F to pay respects"}</button></div>)}</>:<>
 <p>A year-by-year tour of internet favorites.</p>
 <div className="years">{museumYears.map((date,i)=><button key={date} aria-pressed={year===i} onClick={()=>set(i)}>{date}</button>)}</div>
 <div className="exhibit">
  <div className="score">{museumYears[year]}</div>
  <div aria-live="polite">
   {exhibits.filter(([date])=>date===museumYears[year]).map(([,name,line])=>(
    <article key={name}><h3>{name}</h3><p>{line}</p></article>
   ))}
  </div>
  <button className="pill" onClick={()=>set((year+1)%museumYears.length)}>Next year →</button>
 </div></>
}
function Maker(){
 const ref=useRef<HTMLCanvasElement>(null);
 const [pic,setPic]=useState<HTMLImageElement>();
 const [caption,set]=useState("OUT OF OFFICE");
 const [color,choose]=useState("#101831");
 const [scale,resize]=useState(100);
 const [error,warn]=useState("");
 useEffect(()=>{
  const ctx=ref.current!.getContext("2d")!;
  ctx.clearRect(0,0,800,780);
  ctx.fillStyle=color;ctx.strokeStyle="#071a47";ctx.lineWidth=6;
  const path=new Path2D("M295 42 Q400 150 505 42 L636 92 L778 289 L632 379 L590 318 L600 730 Q400 754 200 730 L210 318 L168 379 L22 289 L164 92Z");
  ctx.fill(path);ctx.stroke(path);
  ctx.strokeStyle="#8090aa88";ctx.lineWidth=4;ctx.stroke(new Path2D("M276 51 Q400 192 524 51 M202 708 Q400 732 598 708 M43 272L180 355 M757 272L620 355"));
  if(pic){const k=Math.min(328/pic.width,320/pic.height)*scale/100;ctx.drawImage(pic,400-pic.width*k/2,358-pic.height*k/2,pic.width*k,pic.height*k)}
  ctx.textAlign="center";ctx.font="900 48px Arial";ctx.fillStyle=color==="#101831"?"#ffdf80":"#071a47";ctx.fillText(caption,400,pic?580:394,344);
 },[pic,color,caption,scale]);
 return <div className="maker"><canvas ref={ref} width="800" height="780" aria-label="Your shirt mockup"/><label>Photo or meme<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(file.size>10000000||!["image/png","image/jpeg","image/webp"].includes(file.type))return warn("Choose a PNG, JPEG or WebP under 10 MB.");
 const img=new Image();img.src=URL.createObjectURL(file);
 try{await img.decode();setPic(img);warn("")}catch{warn("Couldn’t read that image.")}finally{URL.revokeObjectURL(img.src)}
 }}/></label>{error&&<p role="alert">{error}</p>}
 {pic&&<label>Image size<input type="range" min={35} max={100} value={scale} onChange={e=>resize(+e.target.value)}/></label>}
 <label>Caption<input maxLength={40} value={caption} onChange={e=>set(e.target.value)}/></label>
 <label>Tee color<select value={color} onChange={e=>choose(e.target.value)}><option value="#101831">Midnight</option><option value="#ffffff">White</option><option value="#90e0ef">Sky</option></select></label>
 <button className="pill" onClick={()=>{const a=document.createElement("a");a.download="my-tee.png";a.href=ref.current!.toDataURL();a.click()}}>Download mockup ↓</button><p>Your photo stays on this device. Custom printing isn’t available.</p></div>
}
export function Viewer({children}:{children:ReactNode}){
 const [zoom,toggle]=useState(false);
 return <div className="modal-art viewer">
  <button className="viewbox" aria-label="Toggle zoom" aria-pressed={zoom} onClick={()=>toggle(!zoom)} onPointerMove={e=>{
   const b=e.currentTarget.getBoundingClientRect();
   e.currentTarget.style.setProperty("--focus",((e.clientX-b.left)/b.width*100)+"% "+((e.clientY-b.top)/b.height*100)+"%");
  }}>
   <div className="lens" style={{transform:zoom?"scale(1.9)":""}}>{children}</div>
  </button>
  <div className="zoom-controls"><button onClick={()=>toggle(!zoom)}>{zoom?"Reset":"Zoom +"}</button></div>
 </div>
}
