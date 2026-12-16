const colors = ["#ff4676", "#ffbf27", "#00b4d8", "#8155ef", "#ff7555"];
const enabled = () => typeof Element.prototype.animate === "function" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

// Temporary decorations never intercept clicks or receive focus.
function decorate(node: HTMLElement, x: number, y: number, frames: Keyframe[], duration: number) {
  node.setAttribute("aria-hidden", "true");
  node.inert = true;
  Object.assign(node.style, {position:"fixed", left:x+"px", top:y+"px", pointerEvents:"none", zIndex:"9999"});
  document.body.appendChild(node);
  const animation = node.animate(frames, {duration, easing:"linear"});
  animation.onfinish = animation.oncancel = () => node.remove();
}

function burst(x: number, y: number, symbols: string[], count: number) {
  for (let i=0;i<count;i++) {
    const angle = (i+Math.random()*.45)*2*Math.PI/count;
    const speed = 55+Math.random()*85;
    const dot = document.createElement("span");
    dot.textContent = symbols[i%symbols.length];
    dot.className = "pop-piece";
    dot.style.color = colors[i%colors.length];
    dot.style.fontSize = (14+Math.random()*18)+"px";
    const frames = Array.from({length:15},(_,k)=>{
      const t=k/14, r=speed*(1-(1-t)**3);
      return {transform:`translate(-50%,-50%) translate(${Math.cos(angle)*r}px,${Math.sin(angle)*r+100*t*t-55*t}px) rotate(${(i%2?1:-1)*t*110}deg) scale(${Math.min(1,t*9,(1-t)*2.5)})`,opacity:Math.min(1,(1-t)*4)};
    });
    decorate(dot,x,y,frames,550+Math.random()*340);
  }
}

export function celebrateSave(button: HTMLElement) {
  if (!enabled()) return;
  const r=button.getBoundingClientRect();
  burst(r.left+r.width/2,r.top+r.height/2,["♥","✦","♥","●"],17);
}

export function replayBanner(button: HTMLElement) {
  if (!enabled()) return;
  const banner=button.closest(".shop-intro");
  banner?.getAnimations({subtree:true}).forEach(a=>{
    if (a instanceof CSSAnimation && a.animationName.startsWith("comic-")) a.cancel();
  });
  // Restart the entrance without remounting the image or resetting sticker taps.
  banner?.classList.remove("comic-play");
  const r=button.getBoundingClientRect();
  banner?.classList.add("comic-play");
  burst(r.left+r.width*.48,r.top+r.height*.37,["✦","★","♪","✧"],22);
}

export function flyToBag() {
  if (!enabled()) return;
  const art=document.querySelector<HTMLElement>(".product-modal .lens");
  const bag=document.querySelector<HTMLElement>(".header .bag-button");
  if (!art?.firstElementChild || !bag) return;
  const from=art.getBoundingClientRect(), to=bag.getBoundingClientRect();
  const x=from.left+from.width/2, y=Math.max(85,from.top+from.height/2);
  const visible=to.top>=0 && to.bottom<=innerHeight;
  const endX=visible?to.left+to.width/2:innerWidth-54, endY=visible?to.top+to.height/2:58;
  if (!visible) {
    const target=document.createElement("div");
    target.className="pop-target";
    const icon=bag.querySelector("svg");
    if(icon) target.appendChild(icon.cloneNode(true));
    decorate(target,endX-25,endY-25,[{transform:"scale(0)"},{offset:.2,transform:"scale(1)"},{offset:.6,transform:"scale(1)"},{offset:.72,transform:"scale(1.4) rotate(15deg)"},{transform:"scale(0)"}],1000);
  }
  const ticket=document.createElement("div");
  ticket.className="pop-ticket";
  ticket.appendChild(art.firstElementChild.cloneNode(true));
  const frames=Array.from({length:25},(_,i)=>{
    const t=i/24, p=t*t;
    return {transform:`translate(${(endX-x)*p}px,${(endY-y)*p-95*Math.sin(Math.PI*t)}px) rotate(${-14+38*t}deg) scale(${(1-p)*(1+.28*Math.sin(Math.PI*t))})`};
  });
  decorate(ticket,x-56,y-56,frames,650);
  window.setTimeout(()=>{
    if (!enabled()) return;
    burst(endX,endY,["★","✦","●"],14);
    if(visible) bag.animate([{scale:"1"},{scale:"1.25",rotate:"9deg"},{scale:"1"}],350);
  },630);
}
