import * as THREE from "./three.module.min.js";

const host = document.getElementById("scene");
const SLIDES = window.HERO_SLIDES || [];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

function webglOK(){ try{ const c=document.createElement("canvas"); return !!(c.getContext("webgl2")||c.getContext("webgl")); }catch(e){ return false; } }

if (host && SLIDES.length && webglOK()) {
  try { init(); } catch (e) { console.warn("3D hero disabled:", e); host.classList.remove("ok"); }
}

function init(){
  const W = () => host.clientWidth, H = () => host.clientHeight;
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1, 1.75));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden","true");

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W()/H(), 0.1, 100);
  const camBase = new THREE.Vector3(0, 0.35, 11.2);
  camera.position.copy(camBase);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd9c7, 1.5));
  const key = new THREE.DirectionalLight(0xfff1e6, 2.2); key.position.set(3, 5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9db8ff, 1.3); rim.position.set(-5, 3, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xff7a3d, 6, 12, 2); fill.position.set(-2.5, -1, 3); scene.add(fill);

  const root = new THREE.Group(); scene.add(root);

  /* helpers */
  const rrShape = (w, h, r) => { const s = new THREE.Shape(), x=-w/2, y=-h/2;
    s.moveTo(x+r, y); s.lineTo(x+w-r, y); s.quadraticCurveTo(x+w, y, x+w, y+r); s.lineTo(x+w, y+h-r);
    s.quadraticCurveTo(x+w, y+h, x+w-r, y+h); s.lineTo(x+r, y+h); s.quadraticCurveTo(x, y+h, x, y+h-r);
    s.lineTo(x, y+r); s.quadraticCurveTo(x, y, x+r, y); return s; };
  const std = (color, o={}) => new THREE.MeshStandardMaterial({color, roughness:.42, metalness:.05, ...o});
  const canvasTex = (w, h, draw) => { const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"), w, h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; };
  const softShadow = (rx, op) => { const t = canvasTex(128,128,(g,w,h)=>{ const gr=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2); gr.addColorStop(0,`rgba(19,25,42,${op})`); gr.addColorStop(1,"rgba(19,25,42,0)"); g.fillStyle=gr; g.fillRect(0,0,w,h); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(rx*2, rx*.7), new THREE.MeshBasicMaterial({map:t, transparent:true, depthWrite:false}));
    m.rotation.x = -Math.PI/2; return m; };

  /* ---------- phone ---------- */
  const phone = new THREE.Group(); phone.position.set(0.95, 0.15, 0); root.add(phone);
  const PW = 2.05, PH = 4.05, PD = 0.16;
  const bodyGeo = new THREE.ExtrudeGeometry(rrShape(PW, PH, 0.34), {depth:PD, bevelEnabled:true, bevelThickness:.06, bevelSize:.06, bevelSegments:6, curveSegments:24});
  bodyGeo.translate(0,0,-PD/2);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshPhysicalMaterial({color:0x1B2236, metalness:.55, roughness:.28, clearcoat:1, clearcoatRoughness:.15}));
  phone.add(body);
  const SW = 1.86, SH = SW*16/9;
  const scrGeo = new THREE.ShapeGeometry(rrShape(SW, SH, 0.24), 24);
  const uv = scrGeo.attributes.uv, pos = scrGeo.attributes.position;
  for (let i=0;i<uv.count;i++) uv.setXY(i, (pos.getX(i)+SW/2)/SW, (pos.getY(i)+SH/2)/SH);
  const vA = mkVideo(), vB = mkVideo();
  let front = vA;
  const vtex = new THREE.VideoTexture(vA); vtex.colorSpace = THREE.SRGBColorSpace;
  const posterTex = new THREE.TextureLoader().load(`assets/v/${SLIDES[0].id}.jpg`); posterTex.colorSpace = THREE.SRGBColorSpace;
  const scrMat = new THREE.MeshBasicMaterial({map:posterTex, toneMapped:false});
  const screen = new THREE.Mesh(scrGeo, scrMat); screen.position.z = PD/2+0.062; phone.add(screen);
  const notch = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .36, 4, 12), std(0x0B0F1C)); notch.rotation.z = Math.PI/2; notch.position.set(0, SH/2-0.16, PD/2+0.07); phone.add(notch);
  const glare = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({transparent:true, depthWrite:false, map:canvasTex(64,256,(g,w,h)=>{ const gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,"rgba(255,255,255,.22)"); gr.addColorStop(.35,"rgba(255,255,255,0)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.fillRect(0,0,w,h); })}));
  glare.position.z = PD/2+0.066; phone.add(glare);
  const phShadow = softShadow(1.6, .28); phShadow.position.set(0.95, -2.35, 0); root.add(phShadow);

  function mkVideo(){ const v=document.createElement("video"); v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute("playsinline",""); v.preload="auto"; v.crossOrigin="anonymous"; return v; }
  let cur = 0;
  function loadSlide(i, first){
    const sl = SLIDES[i], next = first ? vA : (front===vA ? vB : vA);
    next.src = `assets/v/${sl.id}.mp4`;
    const swap = () => { vtex.image = next; vtex.needsUpdate = true; scrMat.map = vtex; scrMat.needsUpdate = true; if(front!==next){ front.pause(); } front = next; };
    next.addEventListener("playing", swap, {once:true});
    next.play().catch(()=>{});
    if(!first){ cheer(); }
    window.onHeroSlide && window.onHeroSlide(i);
  }

  /* ---------- mascot (original character) ---------- */
  const bot = new THREE.Group(); bot.position.set(-1.45, -1.05, 0.6); root.add(bot);
  const ORANGE = 0xFF5A14, NAVY = 0x13192A;
  const torso = new THREE.Group(); bot.add(torso);
  const bodyM = new THREE.Mesh(new THREE.CapsuleGeometry(.62, .55, 12, 32), std(ORANGE, {roughness:.38}));
  bodyM.scale.set(1, 1, .92); torso.add(bodyM);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(.42, 32, 24), std(0xFFE3D3, {roughness:.6}));
  belly.scale.set(1, .9, .35); belly.position.set(0, -.25, .5); torso.add(belly);
  const face = new THREE.Group(); face.position.set(0, .38, .5); torso.add(face);
  const eyes = [];
  [-.21, .21].forEach(x=>{
    const e = new THREE.Group(); e.position.set(x, 0.02, 0.02); face.add(e);
    const white = new THREE.Mesh(new THREE.SphereGeometry(.17, 32, 24), std(0xffffff, {roughness:.2})); white.scale.set(1,1.12,.6); e.add(white);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(.085, 24, 16), std(NAVY, {roughness:.2})); pupil.position.z = .085; e.add(pupil);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), new THREE.MeshBasicMaterial({color:0xffffff})); shine.position.set(.03, .04, .13); e.add(shine);
    eyes.push({g:e, pupil, shine});
  });
  [-.36, .36].forEach(x=>{ const c = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({color:0xFF8FA3, transparent:true, opacity:.7})); c.scale.set(1,.6,.3); c.position.set(x, -.17, .06); face.add(c); });
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(.1, .024, 10, 24, Math.PI), std(NAVY)); mouth.rotation.z = Math.PI; mouth.position.set(0, -.15, .12); face.add(mouth);
  const ant = new THREE.Group(); ant.position.set(0, .98, 0); torso.add(ant);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, .32, 8), std(NAVY)); stem.position.y = .16; ant.add(stem);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.09, 20, 14), new THREE.MeshStandardMaterial({color:0xFFB547, emissive:0xFF7A1A, emissiveIntensity:.9, roughness:.3})); bulb.position.y = .36; ant.add(bulb);
  const mkArm = (side) => { const pivot = new THREE.Group(); pivot.position.set(side*.62, .05, 0); torso.add(pivot);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.11, .38, 8, 16), std(ORANGE, {roughness:.38})); arm.position.y = -.26; pivot.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 14), std(0xFFE3D3, {roughness:.5})); hand.position.y = -.5; pivot.add(hand);
    return {pivot, hand}; };
  const armL = mkArm(-1), armR = mkArm(1);
  // megaphone in right hand, pointing toward the phone
  const mega = new THREE.Group(); mega.position.set(0, -.55, .08); armR.pivot.add(mega);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.24, .07, .5, 28, 1, true), new THREE.MeshStandardMaterial({color:0xffffff, roughness:.35, side:THREE.DoubleSide}));
  cone.rotation.z = -Math.PI/2; cone.position.x = .26; mega.add(cone);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.24, .035, 10, 32), std(ORANGE)); ring.rotation.y = Math.PI/2; ring.position.x = .51; mega.add(ring);
  [-1,1].forEach(s=>{ const f = new THREE.Mesh(new THREE.SphereGeometry(.2, 20, 14), std(NAVY, {roughness:.5})); f.scale.set(1.1,.55,1.3); f.position.set(s*.27, -1.12, .05); bot.add(f); });
  const botShadow = softShadow(.95, .32); botShadow.position.set(-1.45, -2.25, .6); root.add(botShadow);

  /* ---------- floating props ---------- */
  const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0,-.3); s.bezierCurveTo(-.05,-.22,-.4,0,-.4,.18); s.bezierCurveTo(-.4,.38,-.15,.45,0,.28); s.bezierCurveTo(.15,.45,.4,.38,.4,.18); s.bezierCurveTo(.4,0,.05,-.22,0,-.3); return s; })();
  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {depth:.12, bevelEnabled:true, bevelThickness:.05, bevelSize:.05, bevelSegments:4, curveSegments:16}); heartGeo.center();
  const heartMat = std(0xFF3B5C, {roughness:.3});
  const coinFace = canvasTex(128,128,(g,w,h)=>{ g.fillStyle="#FFC94D"; g.fillRect(0,0,w,h);
    g.strokeStyle="#B9790A"; g.lineWidth=9; g.lineCap="round"; g.lineJoin="round";
    g.beginPath(); g.moveTo(40,34); g.lineTo(90,34); g.moveTo(40,54); g.lineTo(90,54);
    g.moveTo(40,34); g.lineTo(58,34); g.bezierCurveTo(82,34,82,74,58,74); g.lineTo(42,74); g.lineTo(84,100); g.stroke(); });
  const coinGeo = new THREE.CylinderGeometry(.26, .26, .07, 40);
    const mkHeart = () => new THREE.Mesh(heartGeo, heartMat);
  const coinGold = new THREE.MeshStandardMaterial({color:0xE5A21E, metalness:.6, roughness:.3});
  const coinFaceMat = new THREE.MeshStandardMaterial({map:coinFace, metalness:.35, roughness:.35});
  const faceGeo = new THREE.CircleGeometry(.255, 40);
  const mkCoin = () => { const g = new THREE.Group(); const m = new THREE.Mesh(coinGeo, coinGold); m.rotation.x = Math.PI/2; g.add(m);
    const f1 = new THREE.Mesh(faceGeo, coinFaceMat); f1.position.z = .036; g.add(f1);
    const f2 = new THREE.Mesh(faceGeo, coinFaceMat); f2.position.z = -.036; f2.rotation.y = Math.PI; g.add(f2); return g; };
  const mkBubble = () => { const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.SphereGeometry(.36, 32, 20), std(0xffffff, {roughness:.25})); b.scale.set(1.25, .85, .45); g.add(b);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(.1, .2, 12), std(0xffffff, {roughness:.25})); tail.position.set(-.28, -.27, 0); tail.rotation.z = .7; g.add(tail);
    [-.16, 0, .16].forEach(x=>{ const d = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), std(0xFF4D00)); d.position.set(x, 0, .16); g.add(d); });
    return g; };
  const mkPlay = () => { const g = new THREE.Group();
    const tile = new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(.62,.62,.16), {depth:.12, bevelEnabled:true, bevelThickness:.04, bevelSize:.04, bevelSegments:4}), std(0xFF4D00, {roughness:.3})); tile.geometry.center(); g.add(tile);
    const tri = new THREE.Shape(); tri.moveTo(-.08,-.13); tri.lineTo(.15,0); tri.lineTo(-.08,.13); tri.lineTo(-.08,-.13);
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, {depth:.04, bevelEnabled:false}), std(0xffffff)); t.position.z = .1; g.add(t); return g; };
  const leadCard = (() => { const t = canvasTex(512, 170, (g,w,h)=>{
      g.fillStyle="rgba(255,255,255,0.96)"; const r=38; g.beginPath(); g.moveTo(r,0); g.arcTo(w,0,w,h,r); g.arcTo(w,h,0,h,r); g.arcTo(0,h,0,0,r); g.arcTo(0,0,w,0,r); g.fill();
      g.fillStyle="#25D366"; g.beginPath(); g.arc(85,85,46,0,Math.PI*2); g.fill();
      g.fillStyle="#fff"; g.font="bold 44px Arial"; g.textAlign="center"; g.textBaseline="middle"; g.fillText("✓",85,88);
      g.textAlign="left"; g.fillStyle="#13192A"; g.font="bold 40px Arial"; g.fillText("New enquiry", 155, 66);
      g.fillStyle="#7A8197"; g.font="32px Arial"; g.fillText("from your ad, just now", 155, 116); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .7), new THREE.MeshBasicMaterial({map:t, transparent:true, toneMapped:false}));
    return m; })();
  leadCard.position.set(1.75, 1.95, .9); leadCard.scale.setScalar(.85); root.add(leadCard);

  const floaters = [];
  const addFloat = (obj, p, amp, spd, rot) => { obj.position.copy(p); root.add(obj); floaters.push({obj, base:p.clone(), amp, spd, rot, ph:Math.random()*6}); };
  addFloat(mkHeart(), new THREE.Vector3(-0.75, 1.9, .4), .12, 1.1, .5);
  addFloat(mkCoin(), new THREE.Vector3(2.55, -0.9, .5), .14, .9, 1.2);
  addFloat(mkBubble(), new THREE.Vector3(-1.35, 1.0, -.6), .1, .8, .25);
  addFloat(mkPlay(), new THREE.Vector3(2.45, .35, -.4), .12, 1.3, .6);
  const smallHeart = mkHeart(); smallHeart.scale.setScalar(.6); addFloat(smallHeart, new THREE.Vector3(-0.15, -2.0, 1), .1, 1.4, .8);

  /* burst particles rising from the phone */
  const pool = [];
  for (let i=0;i<14;i++){ const o = i%2 ? mkCoin() : mkHeart(); o.scale.setScalar(i%2 ? .55 : .45); o.visible=false; root.add(o); pool.push({o, t:0, life:0, v:new THREE.Vector3(), spin:0}); }
  const spawn = (n) => { for (let k=0;k<n;k++){ const p = pool.find(p=>!p.o.visible); if(!p) return;
      p.o.visible = true; p.t = 0; p.life = 2.2 + Math.random()*.8; p.spin = (Math.random()-.5)*4;
      p.o.position.set(0.85 + (Math.random()-.5)*1.2, 1.9, .4 + Math.random()*.4);
      p.v.set((Math.random()-.5)*.9, 1.1 + Math.random()*.6, (Math.random()-.2)*.4); } };

  /* behaviour */
  let jump = 0, cheerT = 0, blinkT = 2 + Math.random()*2;
  function cheer(){ jump = 1; cheerT = 1.4; spawn(6); }
  const mouse = new THREE.Vector2(0,0), target = new THREE.Vector2(0,0);
  addEventListener("pointermove", e=>{ const r = host.getBoundingClientRect(); target.set(((e.clientX-r.left)/r.width)*2-1, -(((e.clientY-r.top)/r.height)*2-1)); }, {passive:true});

  /* click phone to open the ad with sound */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hitPhone = e => { const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX-r.left)/r.width)*2-1, -((e.clientY-r.top)/r.height)*2+1); ray.setFromCamera(ndc, camera); return ray.intersectObjects([body, screen], false).length>0; };
  const hitBot = e => ray.intersectObject(bot, true).length>0;
  renderer.domElement.addEventListener("pointermove", e=>{ const p = hitPhone(e) || hitBot(e); renderer.domElement.style.cursor = p ? "pointer" : ""; });
  renderer.domElement.addEventListener("click", e=>{ if (hitPhone(e)) { window.openLB && window.openLB(window.ADS.findIndex(a=>a.id===SLIDES[cur].id)); } else if (hitBot(e)) { cheer(); } });

  /* slides */
  const DUR = 12000; let timer;
  const go = (i, user) => { cur = (i+SLIDES.length)%SLIDES.length; loadSlide(cur, false); clearTimeout(timer); timer = setTimeout(()=>go(cur+1), DUR); };
  window.heroGo = i => go(i, true);
  window.heroCur = () => cur;
  loadSlide(0, true); timer = setTimeout(()=>go(1), DUR);

  /* layout */
  const fit = () => { const w=W(), h=H(); renderer.setSize(w,h); camera.aspect = w/h;
    const narrow = w < 520; camBase.set(0, .35, narrow ? 11.9 : 11.2); root.position.x = narrow ? -0.25 : 0; root.scale.setScalar(1); camera.updateProjectionMatrix(); };
  new ResizeObserver(fit).observe(host); fit();

  /* loop, paused when off screen */
  let visible = true, last = performance.now(), T = 0;
  new IntersectionObserver(es=>{ visible = es[0].isIntersecting; if(visible){ last = performance.now(); requestAnimationFrame(tick);} }).observe(host);
  document.addEventListener("visibilitychange", ()=>{ if(!document.hidden && visible){ last=performance.now(); requestAnimationFrame(tick);} });
  const k = reduce ? 0 : 1;
  function tick(now){
    if (!visible || document.hidden) return;
    const dt = Math.min(.05, (now-last)/1000); last = now; T += dt;
    mouse.lerp(target, .06);
    camera.position.set(camBase.x + mouse.x*.6*k, camBase.y + mouse.y*.35*k, camBase.z); camera.lookAt(0.1, 0.1, 0);

    phone.rotation.y = -0.32 + Math.sin(T*.6)*.08*k + mouse.x*.12*k;
    phone.rotation.x = -0.04 + Math.sin(T*.8)*.03*k - mouse.y*.06*k;
    phone.position.y = .15 + Math.sin(T*1.1)*.08*k;
    phShadow.scale.setScalar(1 - Math.sin(T*1.1)*.04*k);

    // mascot: bob, squash, look, wave, blink, jump
    jump = Math.max(0, jump - dt*1.6); cheerT = Math.max(0, cheerT - dt);
    const hop = Math.sin((1-jump)*Math.PI) * (jump>0 ? .55 : 0);
    const bob = Math.sin(T*2.2)*.05*k;
    torso.position.y = bob + hop;
    torso.scale.set(1 + Math.sin(T*2.2)*.015*k, 1 - Math.sin(T*2.2)*.015*k, 1);
    botShadow.scale.setScalar(1 - hop*.5);
    torso.rotation.y = mouse.x*.35*k + .25;
    torso.rotation.z = Math.sin(T*1.1)*.03*k;
    face.rotation.x = -mouse.y*.15*k;
    eyes.forEach(e=>{ e.pupil.position.x = mouse.x*.05; e.pupil.position.y = mouse.y*.05; });
    blinkT -= dt; let lid = 1; if (blinkT < .12) { lid = Math.abs(blinkT-.06)/.06*.9+.1; if (blinkT <= 0) blinkT = 2.5 + Math.random()*3; }
    eyes.forEach(e=>e.g.scale.y = lid);
    const wave = cheerT>0 ? -2.6 + Math.sin(T*14)*.25 : -0.35 + Math.sin(T*5)*.45*k - (Math.sin(T*.7)>.6 ? 1.6 : 0)*k;
    armL.pivot.rotation.z = THREE.MathUtils.lerp(armL.pivot.rotation.z, wave, .12);
    const pointR = cheerT>0 ? 2.4 : 1.35 + Math.sin(T*1.6)*.08*k;
    armR.pivot.rotation.z = THREE.MathUtils.lerp(armR.pivot.rotation.z, pointR, .1);
    mega.rotation.z = -pointR + .15;
    ant.rotation.z = Math.sin(T*3.2)*.18*k + (cheerT>0 ? Math.sin(T*20)*.2 : 0);
    bulb.material.emissiveIntensity = .7 + Math.sin(T*4)*.3;
    mouth.scale.set(cheerT>0 ? 1.4 : 1, cheerT>0 ? 1.6 : 1, 1);

    floaters.forEach(f=>{ f.obj.position.y = f.base.y + Math.sin(T*f.spd + f.ph)*f.amp*k; f.obj.rotation.y = Math.sin(T*f.rot + f.ph)*.5*k; f.obj.rotation.z = Math.sin(T*f.spd*.7+f.ph)*.15*k; });
    leadCard.position.y = 1.95 + Math.sin(T*.9)*.07*k; leadCard.lookAt(camera.position);

    pool.forEach(p=>{ if(!p.o.visible) return; p.t += dt; p.o.position.addScaledVector(p.v, dt); p.v.y -= .25*dt; p.o.rotation.y = Math.sin(p.t*3)*.5; p.o.rotation.z += p.spin*dt*.3; const s = p.t/p.life; if (s>=1) p.o.visible=false; else p.o.scale.setScalar((p.o.children.length? .55 : .45) * (s<.15 ? s/.15 : 1 - Math.max(0,(s-.7)/.3))); });
    if (k && Math.random() < dt*.35) spawn(1);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  host.classList.add("ok");
  requestAnimationFrame(tick);
}
