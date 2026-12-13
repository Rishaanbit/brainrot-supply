"use client";

import { useEffect, useRef, useState } from "react";
import { Dice5, SlidersHorizontal, ArrowRight, ArrowUp, ArrowUpRight, Search, ShoppingBag, X, Plus, Minus, Heart, ChevronDown, Check, ImageIcon, Link, MessageCircle } from "lucide-react";

import SecretModes, { revealSecret } from "../components/secret-modes";
import MemeSticker from "../components/meme-sticker";
import ShopHeroArt from "../components/shop-hero-art";
import { useScrollReveal } from "../hooks/use-scroll-reveal";

import {asset,linkFor} from "../lib/asset";
import {products,duoTees,type Product} from "../lib/goods";
import {Club,AfterHours,Viewer,Share,Special,useClub} from "../components/club";
const featured = [1,15,7,14,16,17];
const placement = (id:number) => featured.includes(id) ? featured.indexOf(id) : featured.length+id;
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
const sizes = ["S","M","L","XL","2XL"];
type CartItem = { product: number; size: string; secondSize?: string; quantity: number };

function restoreItem(item: CartItem): CartItem[] {
  const product = products.find(p => p.id === item?.product);
  if (!product || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) return [];
  if (!(product.type === "Mugs" ? ["11 oz"] : sizes).includes(item.size)) return [];
  // Older duos stored a single size for both tees.
  const secondSize = duoTees[item.product] ? item.secondSize ?? item.size : undefined;
  if (secondSize !== undefined && !sizes.includes(secondSize)) return [];
  return [{...item, secondSize}];
}

function teeName(id: number) {
  return products.find(p => p.id === id)!.name;
}

function sizeSummary(item: CartItem) {
  const tees = duoTees[item.product];
  return tees ? tees.map((id,i) => teeName(id) + " · " + (i ? item.secondSize : item.size)).join("\n") : item.size;
}

function ProductImage({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const photo = {src: asset(`images/mockups/normalized/${encodeURIComponent(product.mockup.replace(/\.png$/, "-cutout.webp"))}`), alt: `${product.colorName || "Black"} ${product.name} design mockup`};

  if(product.id===20)return <div className="stock-photo mockup-20 image-ready design-mockup stock-shirt"><AfterHours/></div>;
  if(product.id>=18)return <Special id={product.id}/>;
  return <div className={`stock-photo mockup-${product.id} ${ready ? "image-ready" : ""} ${product.mockup ? "design-mockup" : ""} stock-${product.type === "T-shirts" ? "shirt" : product.type === "Hoodies" ? "hoodie" : "mug"}`}>
    {failed ? <div className="product-placeholder"><ImageIcon size={30} aria-hidden="true"/><span>Image unavailable</span></div> : <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" onLoad={() => setReady(true)} onError={() => setFailed(true)}/>}
    <span className="stock-label">Design mockup</span>
  </div>;
}

export default function Home() {
  const [category, setCategory] = useState("All goods");
  const [meme, setMeme] = useState("All memes");
  const [sort, setSort] = useState("Default order");
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [size, setSize] = useState("M");
  const [otherSize, setOtherSize] = useState("M");
  const pair = selected && duoTees[selected.id];
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [info, setInfo] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackKind, setFeedbackKind] = useState("Something is broken");
  const [shareFallback, setShareFallback] = useState("");
  const filtersRef=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    const dismiss=(event:Event)=>{
      const panel=filtersRef.current;
      if(panel?.open && (event instanceof KeyboardEvent ? event.key==="Escape" : !panel.contains(event.target as Node))) panel.open=false;
    };
    document.addEventListener("pointerdown",dismiss);
    document.addEventListener("keydown",dismiss);
    return ()=>{document.removeEventListener("pointerdown",dismiss);document.removeEventListener("keydown",dismiss)};
  },[]);
  const club=useClub();
  const shopRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const scrollBehavior = (): ScrollBehavior => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${distance > 0 ? Math.min(1, window.scrollY / distance) : 0})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const resize = new ResizeObserver(onScroll);
    resize.observe(document.body);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { const t=requestAnimationFrame(()=>{ try { const saved = JSON.parse(localStorage.getItem("brainrot-cart") || "[]"); if (Array.isArray(saved)) setCart(saved.flatMap(restoreItem)); const f = JSON.parse(localStorage.getItem("brainrot-faves") || "[]"); if (Array.isArray(f)) setFavorites(f.filter((x: number) => products.some(p => p.id === x))); } catch {} setLoaded(true); });return ()=>cancelAnimationFrame(t); }, []);
  useEffect(() => { if (loaded) { try { localStorage.setItem("brainrot-cart", JSON.stringify(cart)); localStorage.setItem("brainrot-faves", JSON.stringify(favorites)); } catch {} } }, [cart, favorites, loaded]);
  useEffect(() => {
    const sync = () => { const id = Number(new URLSearchParams(window.location.hash.slice(1)).get("product")); const p = products.find(p => p.id === id && id!==20); setSelected(p || null); setShareFallback(""); if (p) { setSize(p.type === "Mugs" ? "11 oz" : "M"); setOtherSize("M"); setQuantity(1); setCartOpen(false); setInfo(null); } };
    sync(); window.addEventListener("hashchange", sync); window.addEventListener("popstate", sync);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("popstate", sync); };
  }, []);
  const overlay = !!selected || cartOpen || !!info;
  useEffect(() => { document.body.style.overflow = overlay ? "hidden" : ""; const close = (event: KeyboardEvent) => { if (event.key === "Escape") { closeProduct(); setCartOpen(false); setInfo(null); } }; document.addEventListener("keydown", close); return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", close); }; }, [overlay]);
  const dialogKey = info || (cartOpen ? "cart" : selected ? `product-${selected.id}` : null);
  useEffect(() => { if (!dialogKey) return; const previous = document.activeElement as HTMLElement; const timer = requestAnimationFrame(() => { (document.querySelector('[role="dialog"] button') as HTMLElement)?.focus({ preventScroll: true }); }); const trap = (e: KeyboardEvent) => { if (e.key !== "Tab") return; const nodes = document.querySelector('[role="dialog"]')?.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea, select, a[href]'); if (!nodes?.length) return; const first = nodes[0], last = nodes[nodes.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } }; document.addEventListener("keydown", trap); return () => { cancelAnimationFrame(timer); document.removeEventListener("keydown", trap); if (previous?.isConnected) previous.focus({ preventScroll: true }); }; }, [dialogKey]);
  function notify(message: string) { setToast(message); if (toastTimer.current) clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setToast(""), 3000); }
  function openProduct(p: Product) { if(p.id!==20) window.history.pushState(null, "", `#product=${p.id}`); setShareFallback(""); setSelected(p); setSize(p.type === "Mugs" ? "11 oz" : "M"); setOtherSize("M"); setQuantity(1); }
  function closeProduct() { setSelected(null); setShareFallback(""); if (new URLSearchParams(window.location.hash.slice(1)).has("product")) window.history.replaceState(null, "", window.location.pathname + window.location.search); }
  async function shareProduct() { if (!selected || selected.id===20) return; const url = linkFor("product=" + selected.id); if(url.startsWith("#")){setShareFallback(url);return;} try { await navigator.clipboard.writeText(url); notify("Product link copied."); } catch { setShareFallback(url); } }
  function randomProduct() { openProduct(products[Math.floor(Math.random() * 11)]); }
  function resetFilters() { setSearch(""); setCategory("All goods"); setMeme("All memes"); setOnlyFavorites(false); setSort("Default order"); }
  function add() { if (!selected) return; const secondSize = pair ? otherSize : undefined; setCart(current => { const found = current.find(x => x.product === selected.id && x.size === size && x.secondSize === secondSize); return found ? current.map(x => x === found ? { ...x, quantity: Math.min(20, x.quantity + quantity) } : x) : [...current, { product: selected.id, size, secondSize, quantity }]; }); notify("Added to bag."); closeProduct(); }
  function changeQuantity(index: number, delta: number) { setCart(current => current.map((x, i) => i === index ? { ...x, quantity: Math.min(20, x.quantity + delta) } : x).filter(x => x.quantity > 0)); }
  function shop(newCategory = "All goods", newMeme = "All memes") { setCategory(newCategory); setMeme(newMeme); setOnlyFavorites(false); setSearch(""); document.getElementById("catalog")?.scrollIntoView({ behavior: scrollBehavior() }); }
  const visible = products.filter(p => (p.id!==20||club.unlocked) && (category === "All goods" || p.type === category) && (meme === "All memes" || p.meme === meme) && (!onlyFavorites || favorites.includes(p.id)) && `${p.name} ${p.meme} ${p.era} ${p.design === "67" ? "67 6–7" : ""}`.toLowerCase().includes(search.toLowerCase())).sort((a,b) => sort === "Price: low to high" ? a.price-b.price : sort === "Price: high to low" ? b.price-a.price : placement(a.id)-placement(b.id));
  const total = cart.reduce((sum, x) => sum + products.find(p => p.id === x.product)!.price * x.quantity, 0);
  const count = cart.reduce((sum, x) => sum + x.quantity, 0);

  const sharedFavorites = favorites.filter(id => id!==20);
  const filtering = category !== "All goods" || meme !== "All memes" || !!search || onlyFavorites || sort !== "Default order";
  useScrollReveal(shopRef, `${category}|${meme}|${sort}|${search}|${onlyFavorites}|${visible.map(p => p.id).join(",")}`);

  function renderProduct(p: Product) { return <article className="product-card" key={p.id}><div className="product-image" style={{ background: p.bg }}><button className={`favorite ${favorites.includes(p.id) ? "is-saved" : ""}`} aria-label={`${favorites.includes(p.id) ? "Unsave" : "Save"} ${p.name}`} aria-pressed={favorites.includes(p.id)} onClick={() => setFavorites(f => f.includes(p.id) ? f.filter(x => x !== p.id) : [...f,p.id])}><Heart size={18} fill={favorites.includes(p.id) ? "currentColor" : "none"}/></button><button className="art-button" onClick={() => openProduct(p)} aria-label={`View ${p.name}`}><ProductImage product={p}/></button><button className="quick-add" aria-label={`Choose options for ${p.name}`} onClick={() => openProduct(p)}><Plus size={21}/></button><span className="product-color" style={{ background:p.color }}/></div><div className="product-meta"><button className="product-name" onClick={() => openProduct(p)}>{p.name}</button><span>{money(p.price)}</span></div></article>; }
  return <>
    <SecretModes/>
    <div className="scroll-progress" aria-hidden="true"><div ref={progressRef}/></div>
    {<div className="preview-banner"><strong>Store preview</strong><span>Orders aren’t open yet · Sample prices in USD</span></div>}
    <header className="header">
      <a href="#" className="logo" aria-label="Brainrot Supply home"><span className="logo-mark">b<span>®</span></span><span>BRAINROT<br/>SUPPLY<span className="logo-dot">.</span></span></a>
      <div className="header-actions"><button className="shuffle-shop" onClick={randomProduct} aria-label="Pick a random meme"><Dice5 size={21}/><span>Surprise me</span></button><button className="icon-button" aria-expanded={searchOpen} aria-label="Search products" onClick={() => { setSearchOpen(!searchOpen); if(searchOpen)setSearch(""); else requestAnimationFrame(()=>document.querySelector<HTMLInputElement>(".search-row input")?.focus({preventScroll:true})); document.getElementById("catalog")?.scrollIntoView({ behavior: scrollBehavior() }); }}><Search size={21}/></button><button className={`icon-button favorites-nav ${onlyFavorites ? "active" : ""}`} aria-label="View saved products" onClick={() => { setOnlyFavorites(!onlyFavorites); setCategory("All goods"); setMeme("All memes"); setSearch(""); document.getElementById("catalog")?.scrollIntoView({ behavior: scrollBehavior() }); }}><Heart size={21}/></button><button className="bag-button" aria-label={`Shopping bag, ${count} items`} onClick={() => { setCartOpen(true); }}><ShoppingBag size={19}/><span>Bag</span><b key={count}>{count}</b></button></div>
    </header>
    <main>
      <section ref={shopRef} id="shop" className="shop section-pad">
        <div className="section-heading shop-intro">
          <h1>Internet <span className="ink-word">memes<svg aria-hidden="true" viewBox="0 0 230 14" preserveAspectRatio="none"><path d="M3 11Q98 -2 227 6M42 12Q106 6 179 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg></span><br/> on shirts, hoodies,<br/> and mugs</h1>
          <div className="shop-doodle"><ShopHeroArt/></div>
          <svg className="spark-doodles" viewBox="0 0 80 70" aria-hidden="true"><path d="M27 3Q31 32 51 34Q30 37 27 64Q24 37 3 34Q23 31 27 3Z" fill="#ffda6d"/><path d="M63 7Q65 19 76 22Q65 24 63 36Q60 24 51 22Q60 19 63 7Z" fill="white"/></svg>
          <MemeSticker kind="cat"/><MemeSticker kind="67"/>
        </div>
        <Club club={club} open={openProduct} favorites={favorites} save={ids=>setFavorites(old=>Array.from(new Set([...old,...ids])))}/>
        <div className="catalog-bar" id="catalog">
        <nav className="collection-nav" aria-label="Browse collections">{["All goods","T-shirts","Hoodies","Mugs"].map(label => <button key={label} aria-pressed={category===label} onClick={()=>{setCategory(label);setOnlyFavorites(false);setSearch("");setMeme("All memes");setSearchOpen(false)}}>{label==="All goods"?"All":label}</button>)}</nav>
        <details ref={filtersRef} className="browse-filters"><summary><SlidersHorizontal size={17}/> Filter & sort <ChevronDown size={15}/></summary><div className="filter-fields"><label>Meme<select aria-label="Filter by meme" value={meme} onChange={e=>setMeme(e.target.value)}>{["All memes",...Array.from(new Set(products.filter(p=>p.id!==20||club.unlocked).map(p=>p.meme)))].map(x=><option key={x}>{x}</option>)}</select></label><label>Sort by<select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option>Default order</option><option>Price: low to high</option><option>Price: high to low</option></select></label><button onClick={()=>{resetFilters();setSort("Default order");}}>Reset filters</button><button className="apply-filters" onClick={()=>{if(filtersRef.current) filtersRef.current.open=false}}>Done</button></div></details></div>
        {(searchOpen || search || onlyFavorites) && <div className="search-row">{onlyFavorites && <button className="saved-filter" onClick={() => setOnlyFavorites(false)}>Saved goods <X size={14}/></button>}<Search size={18}/><input autoFocus={searchOpen} type="search" placeholder="Search products" aria-label="Search the shop" onKeyDown={e => { if(e.key === "Enter" && revealSecret(search)){ e.preventDefault(); resetFilters();setSearchOpen(false); } }} value={search} onChange={e => setSearch(e.target.value)}/><button className="icon-button" aria-label="Close search" onClick={() => { setSearchOpen(false); setSearch(""); }}><X size={18}/></button></div>}
        {onlyFavorites&&sharedFavorites.length>0&&<Share label="Share wishlist" hash={"wishlist="+sharedFavorites.join(",")}/>}
        {filtering && <div className="results-line"><span role="status">{visible.length} {visible.length===1?"product":"products"}</span><button onClick={resetFilters}>Clear filters</button></div>}
        <div className="product-grid">{visible.filter(p=>filtering || p.type!=="Specials").map(renderProduct)}</div>
        {!filtering && <section className="shop-specials" aria-label="Specials">
          <h2>Specials <span aria-hidden="true">✦</span></h2>
          <p>Pick a size for each tee in a duo. The mystery box includes one random tee.</p>
          <div className="product-grid">{visible.filter(p=>p.type==="Specials").map(renderProduct)}</div>
        </section>}

        {visible.length === 0 && <div className="empty-state"><h3>{onlyFavorites ? "No saved products here yet." : "No products found."}</h3><p>{onlyFavorites ? "Tap a heart on a product to save it, or clear your filters to browse." : "Try another search, meme, or product type."}</p><button className="primary" onClick={resetFilters}>Clear filters <ArrowRight size={18}/></button></div>}
        <button className="back-to-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}><ArrowUp size={20}/><span>Up we go</span></button>
      </section>
    </main>
    <footer className="footer section-pad"><div className="footer-sticker" ><MemeSticker kind="chill"/><MemeSticker kind="delulu"/><MemeSticker kind="coffee"/><MemeSticker kind="404"/><MemeSticker kind="egg"/></div><div className="footer-top"><a href="#" className="logo footer-logo"><span className="logo-mark">b<span>®</span></span><span>BRAINROT<br/>SUPPLY.</span></a><div className="footer-links"><button onClick={() => setInfo("Send feedback")}>Send feedback <MessageCircle size={15}/></button><button onClick={() => setInfo("The details")}>The details <ArrowUpRight size={15}/></button><button onClick={() => setInfo("Size guide")}>Size guide <ArrowUpRight size={15}/></button><button onClick={() => setInfo("About this store")}>About this store <ArrowUpRight size={15}/></button></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} BRAINROT SUPPLY</span><span>CONCEPT STORE · USD</span></div></footer>
    {selected && <div className="overlay" onClick={closeProduct}><section className="product-modal" role="dialog" aria-modal="true" aria-label={selected.name} onClick={e => e.stopPropagation()}><button className="close-modal icon-button" aria-label="Close product" onClick={closeProduct}><X size={22}/></button><Viewer key={selected.id}><ProductImage key={selected.id} product={selected}/></Viewer><div className="modal-copy"><span className="eyebrow">{selected.era} / {selected.type}</span><h2>{selected.name}</h2><p className="modal-price">{money(selected.price)}</p><div className="color-label"><span className="swatch" style={{ background:selected.color }}/> {selected.id>=18?selected.meme:selected.mockup ? selected.colorName || "Black" : selected.id === 1 ? "Washed charcoal" : selected.id === 2 ? "Moss" : selected.id === 3 ? "Natural" : selected.id === 4 ? "Dusty rose" : selected.id === 5 ? "Oat" : selected.id === 6 ? "Midnight" : selected.id === 7 ? "Marigold" : "Matcha"}</div><div className="size-heading"><strong>{selected.type === "Mugs" ? "Capacity" : pair ? "Choose a size for each tee" : "Select size"}</strong>{selected.type !== "Mugs" && <button onClick={() => { closeProduct(); setInfo("Size guide"); }}>Size guide ↗</button>}</div>
      {(pair ?? [selected.id]).map((id,i) => (
        <div className={pair ? "duo-choice" : undefined} key={id} role="group" aria-label={teeName(id)}>
          {pair && <strong>{teeName(id)}</strong>}
          <div className="size-options">
            {(selected.type === "Mugs" ? ["11 oz"] : sizes).map(s => (
              <button key={s} aria-pressed={(i ? otherSize : size) === s}
                className={(i ? otherSize : size) === s ? "selected" : ""}
                onClick={() => i ? setOtherSize(s) : setSize(s)}>{s}</button>
            ))}
          </div>
        </div>
      ))}
      <div className="add-row"><div className="quantity"><button aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity(q => q-1)}><Minus size={15}/></button><span>{quantity}</span><button aria-label="Increase quantity" disabled={quantity >= 20} onClick={() => setQuantity(q => q+1)}><Plus size={15}/></button></div><button className="primary" onClick={add}>Add to bag <ShoppingBag size={18}/></button></div>{selected.id!==20&&<button className="utility-button share-product" onClick={shareProduct}><Link size={18}/>Copy product link</button>}{selected.id!==20 && shareFallback && <label className="share-fallback">{shareFallback.startsWith("#")?"Append this to the preview address":"Copy this link"}<input readOnly value={shareFallback} onFocus={e => e.target.select()}/></label>}{<p className="concept-note">Concept merch · Sample pricing · Payments aren’t live yet.</p>}</div></section></div>}
    {cartOpen && <div className="overlay cart-overlay" onClick={() => setCartOpen(false)}><section className="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag" onClick={e => e.stopPropagation()}><div className="drawer-heading"><h2>{<>Your bag <span>({count})</span></>}</h2><button className="icon-button" aria-label="Close bag" onClick={() => setCartOpen(false)}><X size={22}/></button></div>{!cart.length ? <div className="empty-bag"><ShoppingBag size={42}/><h3>Your bag has zero lore.</h3><p>Add a product to try out the preview bag.</p><button className="primary" onClick={() => { setCartOpen(false); shop(); }}>View products <ArrowRight size={18}/></button></div> : <><div className="cart-items">{cart.map((item,i) => { const p = products.find(x => x.id === item.product)!; return <article className="cart-item" key={`${item.product}-${item.size}-${item.secondSize ?? ""}`}><div className="cart-art" style={{ background:p.bg }}><ProductImage product={p}/></div><div className="cart-item-info"><strong>{p.name}</strong><p className="bag-sizes">{sizeSummary(item)}{item.secondSize ? "" : " · "+money(p.price)}</p><div className="cart-item-bottom"><div className="quantity"><button aria-label={`Decrease ${p.name} quantity`} disabled={item.quantity <= 1} onClick={() => changeQuantity(i,-1)}><Minus size={13}/></button><span>{item.quantity}</span><button aria-label={`Increase ${p.name} quantity`} disabled={item.quantity >= 20} onClick={() => changeQuantity(i,1)}><Plus size={13}/></button></div><button className="remove" aria-label={`Remove ${p.name} (${sizeSummary(item)})`} onClick={() => setCart(c => c.filter((_,index) => index !== i))}>Remove</button></div></div><strong>{money(p.price*item.quantity)}</strong></article>; })}</div><div className="cart-summary"><div><strong>Item subtotal</strong><strong>{money(total)}</strong></div><button className="continue" onClick={() => { setCartOpen(false); }}>Close bag</button></div></>}</section></div>}
    {info && <div className="overlay" onClick={() => setInfo(null)}><section className="info-modal" role="dialog" aria-modal="true" aria-label={info} onClick={e => e.stopPropagation()}><button className="close-modal icon-button" aria-label="Close information" onClick={() => setInfo(null)}><X size={22}/></button><div className="eyebrow">BRAINROT SUPPLY</div><h2>{info}</h2>{info === "Send feedback" ? <form className="feedback-form" action="https://github.com/Rishaanbit/brainrot-supply/issues/new" method="get" target="_blank" rel="noopener noreferrer"><p>Found a bug or something confusing? This opens a public GitHub report for you to review and submit. A GitHub account is required. Don’t include personal information.</p><label>What’s this about?<select name="title" value={feedbackKind} onChange={e => setFeedbackKind(e.target.value)}><option>Something is broken</option><option>Something is confusing</option><option>A feature idea</option></select></label><label>Your feedback<textarea required minLength={10} maxLength={2000} name="body" value={feedback} onChange={e => setFeedback(e.target.value)} placeholder="Tell us what happened and what you expected." rows={5}/></label><button className="primary" type="submit">Continue to GitHub <ArrowUpRight size={18}/></button><p>Your report isn’t sent until you submit it on GitHub.</p></form> : info === "Size guide" ? <><p>Illustrative unisex sizing for tees and hoodies. Final garment measurements will be confirmed before orders open.</p><table><thead><tr><th>Size</th><th>Chest (in)</th><th>Length (in)</th></tr></thead><tbody>{[["S","36–38","27"],["M","39–41","28"],["L","42–44","29"],["XL","45–48","30"],["2XL","49–52","31"]].map(row => <tr key={row[0]}>{row.map((cell,i) => i === 0 ? <th key={i}>{cell}</th> : <td key={i}>{cell}</td>)}</tr>)}</tbody></table><p>Chest measurements refer to your body. For a looser fit, size up.</p></> : info === "The details" ? <><h3>The merch</h3><p>Tees, hoodies, and 11 oz mugs featuring original concept graphics inspired by internet culture.</p><h3>Orders & shipping</h3><p>This is a concept storefront. No payments or orders are collected. Shipping regions, delivery times, materials, and return policies will be set when the store launches.</p></> : <><p>Products marked “Design mockup” show our proposed designs. Mockups are previews, not photographs of printed samples. Prices and sizing are samples. Payments and fulfillment are not connected, and no purchase is made through this preview.</p></>}</section></div>}
    <div className={`toast ${toast ? "show" : ""}`} role="status"><Check size={18}/>{toast}</div>
  </>;
}
