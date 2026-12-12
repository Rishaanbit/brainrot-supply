"use client";
import {useState,useEffect,useRef,type ReactNode} from "react";
import {Brain,ChartNoAxesCombined,Shirt,Landmark,LockKeyhole,Gift,X,Skull,ArrowUpRight,Link,Vote} from "lucide-react";
import {asset,linkFor} from "../lib/asset";
import {products,type Product} from "../lib/goods";
import "./club.css";

const day=86400000;
const polls=[
 ["Low Battery Club","404 Sleep Missing","Professional Lurker"],
 ["Certified Yapper","Side Quest Dept.","Just One More Reel"],
 ["Emotional Support Wi-Fi","Offline Since Lunch","CEO of Naps"],
 ["Lag Is My Cardio","Keyboard Cat Club","Born to Buffer"]
];
type Data={votes:number[][],choice?:number};
function read<T,>(key:string,initial:T):T{try{return JSON.parse(localStorage.getItem(key)||"null")??initial}catch{return initial}}
function write(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
function blank():Data{return {votes:Array.from({length:7},()=>[0,0,0])}}
export function useClub(notify:(msg:string)=>void){
 const [keys,setKeys]=useState<string[]>([]);
 const [data,setData]=useState<Data>(blank);
 const [mode,setMode]=useState("Loading");
 const [today,setToday]=useState(0);
 const monday=today-(today+3)%7;
 const week=Math.floor((today+3)/7);
 const options=polls[week%4];
 useEffect(()=>{
  const frame=requestAnimationFrame(()=>{setKeys(read("found",[]));tick()});
  const find=(e:Event)=>setKeys(old=>{
   const found=Array.from(new Set([...old,(e as CustomEvent).detail]));
   write("found",found);return found;
  });
  const tick=()=>setToday(Math.floor(Date.now()/day));
  const timer=setInterval(tick,30000);
  window.addEventListener("brainrot-secret",find);
  return ()=>{cancelAnimationFrame(frame);clearInterval(timer);window.removeEventListener("brainrot-secret",find)};
 },[]);
 useEffect(()=>{
  if(!today)return;
  setMode("This browser only");
  setData(read("poll"+week,blank()));
 },[today,week]);
 async function post({choice}:{choice:number}){
  if(data.choice!==undefined)return false;
  const next=structuredClone(data);
  next.choice=choice;
  next.votes[today-monday][choice]++;
  write("poll"+week,next);
  setData(next);
  return true;
 }
 return {...data,mode,options,keys,unlocked:keys.length>=3,busy:mode==="Loading",post,index:today-monday};
}
type State=ReturnType<typeof useClub>;
type Open=(p:Product)=>void;
const get=(id:number)=>products.find(p=>p.id===id)!;
function src(p:Product){return asset("images/mockups/normalized/"+encodeURIComponent(p.mockup.replace(/\.png$/,"-cutout.webp")))}
export function Special({id}:{id:number}){
 return <div className={"special s"+id}>{id===18?<div className="mystery">?</div>:id===20?<div className="night">AFTER<br/>HOURS<br/><small>★ 03:00 AM ★</small></div>:(id===19?[12,13]:[14,16]).map(n=><img key={n} alt={get(n).name} src={src(get(n))}/>)}</div>
}
export function Share({label,hash}:{label:string,hash:string}){
 const [status,set]=useState("");
 return <div className="shareBox"><button className="pill" onClick={async()=>{const u=linkFor(hash);if(u.startsWith("#"))return set(u);try{await navigator.clipboard.writeText(u);set("Copied!");setTimeout(()=>set(""),2300)}catch{set(u)}}}><Link size={16}/>{status==="Copied!"?status:label}</button>{status.startsWith("#")&&<p>Append this code to the preview address on another copy of the file. Hosted stores share a full link.</p>}{(status.startsWith("#")||status.startsWith("http"))&&<input readOnly aria-label="Copy link" onFocus={e=>e.target.select()} value={status}/>}</div>
}
const tabs=["Brainrot test","Vote","Market","Meme maker","Museum","Graveyard","Secret drop","Specials"];
const icons=[Brain,Vote,ChartNoAxesCombined,Shirt,Landmark,Skull,LockKeyhole,Gift];
export function Club({club:c,open,save}:{club:State,open:Open,favorites:number[],save:(ids:number[])=>void}){
 const [tab,set]=useState(-1);
 const [params,update]=useState(new URLSearchParams());
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  function route(){
   const q=new URLSearchParams(location.hash.slice(1));update(q);
   set(q.has("wishlist")?8:q.has("challenge")?0:q.has("paid")?9:-1);
  }
  route();window.addEventListener("hashchange",route);return()=>window.removeEventListener("hashchange",route);
 },[]);
 useEffect(()=>{if(tab>=0)ref.current?.showModal();else ref.current?.close()},[tab]);
 function close(){set(-1);if(["challenge","wishlist","paid"].some(k=>params.has(k))){history.replaceState(null,"",location.pathname+location.search);update(new URLSearchParams())}}
 function show(p:Product){close();open(p)}
 const ids=Array.from(new Set((params.get("wishlist")||"").split(",").map(Number))).filter(n=>get(n)&&(n!==20||c.unlocked));
 const title=tabs[tab]|| (tab===8?"Shared wishlist":"Back from Stripe");
 return <>
 <nav className="clubbar" aria-label="Explore Brainrot Supply">{tabs.map((t,i)=>{const Icon=icons[i];return <button key={t} onClick={()=>set(i)}><Icon size={17}/>{t}{i===6&&<b>{c.unlocked?"✓":Math.min(c.keys.length,3)+"/3"}</b>}</button>})}</nav>
 <dialog className="club" aria-label={title} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
 <div key={tab} className="inside"><button aria-label="Close" className="quit" onClick={close}><X/></button>
 <small>BRAINROT SUPPLY / {tab===1||tab===2?c.mode:"CLUB"}</small><h2>{title}</h2>
 {tab===0&&<Quiz open={show} challenge={params.get("challenge")}/>}
 {(tab===1||tab===2)&&<Market c={c} chart={tab===2} change={()=>set(3-tab)}/>}
 {tab===3&&<Maker/>}
 {(tab===4||tab===5)&&<History dead={tab===5}/>}
 {tab===6&&<><p>{c.unlocked?"You found three secrets. Welcome to the night shift.":"Find three different Easter eggs to unlock a hidden tee. Tap each of the cat and 67 stickers five times quickly on the banner, then search for “bubble wrap” and press Enter."}</p>
 <div className="found">{[0,1,2].map(i=><span key={i}>{c.keys[i]||"?"}</span>)}</div>{c.unlocked&&<Pick id={20} open={show}/>}</>}
 {tab===7&&<><p>Both shirts in a duo come in your selected size. The mystery tee is picked at random from the regular tees.</p>{[18,19,21].map(id=><Pick key={id} id={id} open={show}/>)}</>}
 {tab===8&&<>{ids.length?<button className="pill" onClick={()=>{save(ids);close()}}>Save all {ids.length} to my favorites</button>:<p>No available products in this list.</p>}{params.get("wishlist")?.split(",").includes("20")&&!c.unlocked&&<p>A secret tee is hidden. Find three Easter eggs first.</p>}{ids.map(id=><Pick key={id} id={id} open={show}/>)}</>}
 {tab===9&&<p>Check your Stripe receipt for payment confirmation. Your bag is still here if you need it.</p>}
 </div></dialog></>
}
function Pick({id,open}:{id:number,open:Open}){
 const p=get(id);
 return <button className="pick" onClick={()=>open(p)}><span>{id>=18?<Special id={id}/>:<img alt="" src={src(p)}/>}</span><strong>{p.name}<small>{id>=18?p.meme:p.era} · ${p.price}</small></strong><ArrowUpRight/></button>
}
const questions=[
 ["Your phone hits 1%. You…","Plug it in","Finish the video","Record its final moments"],
 ["Someone says six. What comes next?","Depends on the question","Seven","Both hands start moving"],
 ["You see a capybara.","Nice rodent","Take a photo","That’s my therapist"],
 ["What’s for breakfast?","Toast","Iced coffee","The comments section"],
 ["Your group chat goes quiet.","Enjoy the peace","Send a sticker","Drop 38 reels"],
 ["The Wi-Fi goes out.","Go outside","Restart the router","Start narrating my own feed"],
 ["Pick your final boss.","Monday","Screen time report","A video with no subway footage"]
];
function Quiz({open,challenge}:{open:Open,challenge:string|null}){
 const [answers,set]=useState<number[]>([]);
 const n=answers.length,score=Math.round(answers.reduce((a,b)=>a+b,0)*100/14);
 const rank=score<25?0:score<55?1:score<80?2:3;
 return <>{challenge&&Number(challenge)>=0&&Number(challenge)<=100&&<p>Your friend scored {Number(challenge)}%. Can you beat it?</p>}
 {n<7?<><progress max={7} value={n+1}/><small>QUESTION {n+1} / 7</small><h3>{questions[n][0]}</h3>{questions[n].slice(1).map((a,i)=><button className="answer" key={a} onClick={()=>set([...answers,i])}>{a}<ArrowUpRight size={18}/></button>)}</>:<>
 <div className="score">{score}%</div><h3>{["Grass toucher","Casual scroller","Group chat MVP","Chronically online"][rank]}</h3>
 <p>{["You still recognize trees without a location tag.","Your feed and your sleep schedule are on speaking terms.","Your friends have muted you out of love.","Your screen time report needs a second screen."][rank]}</p>
 <Pick id={[16,7,14,1][rank]} open={open}/><Share label="Challenge a friend" hash={"challenge="+score}/><button className="pill" onClick={()=>set([])}>Retake</button></>}</>
}
function Market({c,chart,change}:{c:State,chart:boolean,change:()=>void}){
 const sums=c.options.map((_,i)=>c.votes.reduce((s,row)=>s+row[i],0));
 const total=sums.reduce((a,b)=>a+b,0);
 return <><p>{chart?"Daily votes for each design, Monday through Sunday. Each line tracks that design’s popularity.":"Pick next week’s design. One vote per browser each week. New picks every Monday at 00:00 UTC."}</p>
 <small>{total} VOTES THIS WEEK</small>
 {c.options.map((name,i)=>{
 const pct=total?Math.round(sums[i]*100/total):0;
 const points=c.votes.map(row=>row[i]);
 const diff=points[c.index]-(points[c.index-1]||0);
 return <div className="vote" key={name}><strong>{name}</strong><span>{sums[i]} · {pct}%</span>
 {chart?<><svg viewBox="0 0 306 52" role="img" aria-label={"Daily votes "+points.slice(0,c.index+1).join(", ")}><path stroke="#bad8ee" d="M3 48H303 M3 26H303 M3 4H303"/><polyline stroke="#0077b6" strokeWidth="3" fill="none" points={points.slice(0,c.index+1).map((v,x)=>(3+x*50)+","+(48-v*44/Math.max(1,...points))).join(" ")}/>{points.slice(0,c.index+1).map((v,x)=><circle key={x} cx={3+x*50} cy={48-v*44/Math.max(1,...points)} r="3" fill="#071a47"/>)}</svg><div className="days">{"MTWTFSS".split("").map((d,j)=><b key={j}>{d}</b>)}</div><small>{diff>0?"+":""}{diff} {c.index?"vs yesterday":"today"}</small></>:<><progress max={100} value={pct}/>{c.choice===undefined?<button disabled={c.busy} className="pill" onClick={()=>c.post({choice:i})}>Vote for this</button>:c.choice===i&&<b>✓ Your pick</b>}</>}
 </div>})}<button className="pill" onClick={change}>{chart?"Go to vote":"See market charts"} →</button></>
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
 ["2023","Girl dinner","Snacks on a plate get a rebrand."],
 ["2024","Moo Deng","A tiny hippo became the internet’s favorite ankle biter."],
 ["2025","6–7","Two numbers. No consensus on what they mean."],
 ["2026","The Brainrot Supply collection","Our time capsule of tees, mugs and questionable screen time."]
];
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
 <div className="years">{exhibits.map(([date],i)=><button key={date} aria-pressed={year===i} onClick={()=>set(i)}>{date}</button>)}</div>
 <div className="exhibit"><div className="score">{exhibits[year][0]}</div><h3>{exhibits[year][1]}</h3><p>{exhibits[year][2]}</p><button className="pill" onClick={()=>set((year+1)%exhibits.length)}>Next exhibit →</button></div></>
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
export function Viewer({p,children}:{p:Product,children:ReactNode}){
 const [angle,turn]=useState(0),[zoom,toggle]=useState(false);
 const mug=p.type==="Mugs";
 const back=angle>90&&angle<270;
 return <div className="modal-art viewer">
 <button className="viewbox" aria-label="Toggle zoom" onClick={()=>toggle(!zoom)} onPointerMove={e=>{const b=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty("--focus",((e.clientX-b.left)/b.width*100)+"% "+((e.clientY-b.top)/b.height*100)+"%")}}>
 <div className="lens" style={{transform:zoom?"scale(1.9)":""}}>
 {angle!==0&&angle!==360&&<div className={"solid "+(mug?"cup":"")} style={{background:p.color,opacity:Math.abs(Math.sin(angle*Math.PI/180))}}/>}
 <div className="spin" style={{transform:"rotateY("+angle+"deg)"}}>{back?<img className="rear" src={src(p)} alt="Illustrative back" style={{filter:p.color==="#ffffff"?"brightness(0) invert(1) drop-shadow(0 3px 5px #071a4722)":p.id===15?"brightness(.65) saturate(.7) blur(2px)":"brightness(0.12)"}}/>:children}</div></div></button>
 <div className="spinbar">{p.id<18&&<label>{angle}°<input aria-label="Rotate mockup" type="range" min="0" max="360" step="5" value={angle} onChange={e=>turn(+e.target.value)}/></label>}<button onClick={()=>toggle(!zoom)}>{zoom?"Reset":"Zoom +"}</button></div>
 {angle>0&&angle<360&&<small>Illustrated sides and back</small>}</div>
}
