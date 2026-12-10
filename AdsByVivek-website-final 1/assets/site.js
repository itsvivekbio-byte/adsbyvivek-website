{
const WA = "919167846155";
document.querySelectorAll("[data-wa]").forEach(a=>{
  a.href = "https://wa.me/"+WA+"?text="+encodeURIComponent(a.dataset.wa || "Hi Vivek, I'd like to discuss Meta ads for my business.");
  a.target = "_blank"; a.rel = "noopener";
});
const yr = document.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();

const nav = document.querySelector(".nav"), fab = document.querySelector(".fab");
const prog = document.createElement("div"); prog.className = "progress"; document.body.appendChild(prog);
const onS = () => {
  nav && nav.classList.toggle("solid", scrollY > 20);
  fab && fab.classList.toggle("show", scrollY > innerHeight*.8);
  const h = document.documentElement.scrollHeight - innerHeight;
  prog.style.setProperty("--sp", h>0 ? (scrollY/h).toFixed(4) : 0);
};
addEventListener("scroll", onS, {passive:true}); onS();

window.ADS = [
  {id:"realestate", t:"Ready-to-move homes",        d:"Real estate developer",   cat:"Real estate",     s:42},
  {id:"solar",      t:"Rooftop solar",              d:"Solar installation",      cat:"Energy",          s:40},
  {id:"ayurveda",   t:"Adivasi Van Aushadhi",       d:"Ayurveda, home delivery", cat:"Health",          s:59},
  {id:"kandivali",  t:"Kandivali Packers & Movers", d:"Packers and movers",      cat:"Home services",   s:39},
  {id:"dalia",      t:"Munnabhai Dalia",            d:"FMCG food brand",         cat:"Consumer brands", s:42},
  {id:"aakruti",    t:"Aakruti Packers & Movers",   d:"Pan-India relocation",    cat:"Home services",   s:34},
  {id:"sealpack",   t:"Seal Pack Enterprises",      d:"Sweet box packaging",     cat:"Consumer brands", s:39},
  {id:"giftbox",    t:"Seal Pack festive range",    d:"Gift packaging",          cat:"Consumer brands", s:38},
  {id:"onenex",     t:"Onenex",                     d:"Brand identity launch",   cat:"Consumer brands", s:47},
  {id:"asktravels", t:"ASK Travels & Solution",     d:"Travel agency",           cat:"Travel",          s:30},
  {id:"karma",      t:"Manali and Kasol tour",      d:"Tour package",            cat:"Travel",          s:49},
  {id:"businessos", t:"Business OS",                d:"Software launch",         cat:"Technology",      s:45}
];

const hoverOK = matchMedia("(hover:hover)").matches;
window.renderAd = (a, i) => {
  const c = document.createElement("button");
  c.type = "button"; c.className = "ad"; c.dataset.cat = a.cat;
  c.setAttribute("aria-label", "Play the " + a.t + " ad");
  c.innerHTML = `<span class="fr"><img src="assets/v/${a.id}.jpg" alt="" loading="lazy" width="540" height="960"><span class="dur">0:${String(a.s).padStart(2,"0")}</span><span class="pb"><svg viewBox="0 0 12 12"><path fill="currentColor" d="M2.5 1.2v9.6L10.6 6z"/></svg></span></span><span class="mt"><b></b><span></span></span>`;
  c.querySelector(".mt b").textContent = a.t;
  c.querySelector(".mt span").textContent = a.d;
  c.addEventListener("click", ()=>openLB(i));
  if (hoverOK){
    let v;
    c.addEventListener("mouseenter", ()=>{
      if(!v){ v=document.createElement("video"); v.src=`assets/v/${a.id}.mp4`; v.muted=true; v.loop=true; v.playsInline=true; c.querySelector(".fr").insertBefore(v, c.querySelector(".dur")); }
      v.play().then(()=>c.classList.add("playing")).catch(()=>{});
    });
    c.addEventListener("mouseleave", ()=>{ if(v){ v.pause(); c.classList.remove("playing"); } });
  }
  return c;
};

/* lightbox: video or image */
const lb = document.getElementById("lb"), lbv = document.getElementById("lbv"), lbi = document.getElementById("lbi"), cap = document.getElementById("lbcap"), lin = lb && lb.querySelector(".lb-in");
let last;
const openBox = () => { lb.classList.add("open"); document.body.style.overflow = "hidden"; document.getElementById("lbx").focus(); };
window.openLB = i => {
  const a = ADS[i]; if (!a) return; last = document.activeElement;
  lin.classList.remove("img"); lbi && (lbi.hidden = true); lbv.hidden = false;
  lbv.src = `assets/v/${a.id}.mp4`; lbv.poster = `assets/v/${a.id}.jpg`;
  cap.textContent = a.t + ", " + a.d;
  openBox(); lbv.play().catch(()=>{});
};
window.openImg = (src, alt) => {
  last = document.activeElement; lin.classList.add("img");
  lbv.pause(); lbv.hidden = true; lbi.hidden = false; lbi.src = src; lbi.alt = alt || ""; cap.textContent = alt || "";
  openBox();
};
function closeLB(){ lbv.pause(); lbv.removeAttribute("src"); lbv.load(); lb.classList.remove("open"); document.body.style.overflow=""; last && last.focus(); }
if (lb){
  document.getElementById("lbx").addEventListener("click", closeLB);
  lb.addEventListener("click", e=>{ if(e.target===lb) closeLB(); });
  addEventListener("keydown", e=>{ if(e.key==="Escape" && lb.classList.contains("open")) closeLB(); });
}

/* motion */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
window.initMotion = (sel) => {
  const els = [...document.querySelectorAll(sel)];
  els.forEach(el=>{
    const sibs = [...el.parentElement.children].filter(x=>x.matches(sel));
    el.style.setProperty("--d", Math.min(sibs.indexOf(el),8)*70+"ms");
    el.setAttribute("data-r","");
  });
  if (reduce || !("IntersectionObserver" in window)) { els.forEach(e=>e.classList.add("in")); return; }
  const io = new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const t=e.target; t.classList.add("in"); io.unobserve(t); setTimeout(()=>t.style.setProperty("--d","0ms"),1400);} }),{threshold:.12, rootMargin:"0px 0px -40px 0px"});
  els.forEach(e=>io.observe(e));
};
window.initSpot = (sel) => document.querySelectorAll(sel).forEach(el=>{
  el.classList.add("spot");
  el.addEventListener("pointermove", e=>{ const r=el.getBoundingClientRect(); el.style.setProperty("--mx",(e.clientX-r.left)+"px"); el.style.setProperty("--my",(e.clientY-r.top)+"px"); });
});
window.initTilt = (sel, deg=8) => {
  if (reduce || !hoverOK) return;
  document.querySelectorAll(sel).forEach(el=>{
    el.classList.add("tilt");
    el.addEventListener("pointermove", e=>{ const r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      el.style.transform=`perspective(900px) rotateY(${x*deg}deg) rotateX(${-y*deg}deg) translateY(-4px)`; });
    el.addEventListener("pointerleave", ()=>{ el.style.transform=""; });
  });
};
window.countUp = (root) => {
  const els = [...root.querySelectorAll("[data-n]")];
  const run = () => { const t0 = performance.now();
    const step = t => { const p = Math.min(1,(t-t0)/1500), e = 1-Math.pow(1-p,3);
      els.forEach(el=>{ const n=+el.dataset.n, d=+(el.dataset.d||0), v=n*e; el.textContent = d ? v.toFixed(d) : Math.round(v).toLocaleString("en-IN"); });
      if (p<1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  if (reduce || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)){ io.disconnect(); run(); } },{threshold:.4});
  io.observe(root);
};
}
