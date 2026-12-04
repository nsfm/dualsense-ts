import{a as h,C as Fe,d as Ae,j as t,b as o,h as ke,_ as Ee}from"./index-CdZC0n4g.js";import{C as Te}from"./CodeBlock-VMGC-fhH.js";import{s as We,p as U,c as H,t as Me,r as xe}from"./tones-XrapPnfT.js";const X=520,G=X/2,B=X/2,J=26,$e=14,ce=110,me=9,Be=Math.PI/3,Ne=Math.PI*2/9,Pe=310,pe=340,Ce=460,_e=.3,qe=1.1,Re=4,Y=5,ze=2,be=150,ue=.45,Ke=1.8,ge=.65,ve=[{count:10,minSpeed:55,maxSpeed:80,minR:14,maxR:22,spawnInterval:.9,burstSize:1},{count:14,minSpeed:75,maxSpeed:105,minR:12,maxR:20,spawnInterval:.7,burstSize:1},{count:18,minSpeed:95,maxSpeed:135,minR:10,maxR:18,spawnInterval:.55,burstSize:1},{count:24,minSpeed:115,maxSpeed:165,minR:9,maxR:16,spawnInterval:.45,burstSize:2},{count:34,minSpeed:135,maxSpeed:200,minR:8,maxR:15,spawnInterval:.32,burstSize:2}];function K(e,l){return e+Math.random()*(l-e)}function Xe(e,l){let c=e-l;for(;c>Math.PI;)c-=2*Math.PI;for(;c<-Math.PI;)c+=2*Math.PI;return c}function De(e,l,c){return l.active?Math.abs(Xe(e,l.angle))<c/2:!1}function Je(e,l){const c=K(0,Math.PI*2),s=G+Math.cos(c)*Pe,d=B+Math.sin(c)*Pe,u=K(e.minSpeed,e.maxSpeed),f=Math.atan2(B-d,G-s),I=K(-.15,.15),b=f+I;return{id:l,x:s,y:d,vx:Math.cos(b)*u,vy:Math.sin(b)*u,radius:K(e.minR,e.maxR),rotation:K(0,Math.PI*2),angularVel:K(-1.6,1.6)}}function He(e,l){return{id:e,x:G+Math.cos(l)*(J+6),y:B+Math.sin(l)*(J+6),vx:Math.cos(l)*Ce,vy:Math.sin(l)*Ce,life:qe}}function fe(e,l,c,s){const d=.35+Math.min(.2,s*.01);return{id:e,x:l,y:c,life:d,maxLife:d,radius:s}}function Qe(e){U(e,[H(18)])}function Ze(e){U(e,[H(30)])}function et(e){U(e,[Me(180)])}function tt(e){U(e,[Me(120),xe(40),H(60)])}function st(e){U(e,[H(80),xe(70),H(120)])}function nt(e){U(e,[H(70),xe(20),H(70),H(70),xe(10),H(220)])}function rt(e){U(e,[Me(500)])}function Le(e=0){return{phase:"TITLE",prevPhase:"TITLE",waveIndex:0,hp:Y,asteroids:[],missiles:[],explosions:[],toSpawn:0,spawnTimer:0,r2Cooldown:0,l2Cooldown:0,prevR2:0,prevL2:0,shield1:{active:!1,angle:0},shield2:{active:!1,angle:0},empUses:ze,empFlashAt:0,shieldBlockAt:0,missileKillAt:0,baseHitAt:0,score:0,bestScore:e,phaseTimer:0,elapsedMs:0,nextId:1}}function we(e,l){const c=ve[l];return{...e,phase:"PLAYING",waveIndex:l,asteroids:[],missiles:[],explosions:[],toSpawn:c.count,spawnTimer:.6,empUses:ze,phaseTimer:0}}function it(e,l){switch(l.type){case"START_GAME":return we({...Le(e.bestScore),hp:Y},0);case"RESTART":return we({...Le(e.bestScore),hp:Y},0);case"TOGGLE_PAUSE":return e.phase==="PLAYING"?{...e,phase:"PAUSED",prevPhase:"PLAYING"}:e.phase==="PAUSED"?{...e,phase:e.prevPhase,prevPhase:"PLAYING"}:e;case"EMP_PRESS":{if(e.phase!=="PLAYING"||e.empUses<=0)return e;const c=[],s=[...e.explosions];let d=e.nextId,u=0;for(const f of e.asteroids){const I=f.x-G,b=f.y-B;I*I+b*b<be*be?(s.push(fe(d++,f.x,f.y,f.radius)),u++):c.push(f)}return{...e,asteroids:c,explosions:s,empUses:e.empUses-1,empFlashAt:performance.now(),score:e.score+u*(e.waveIndex+1)*2,nextId:d}}case"TICK":{if(e.phase==="TITLE"||e.phase==="GAME_OVER"||e.phase==="VICTORY"||e.phase==="PAUSED")return e;const{dt:c,now:s,shield1:d,shield2:u,r2:f,l2:I}=l;if(e.phase==="WAVE_CLEAR"){const a=e.phaseTimer-c;if(a<=0){const i=e.waveIndex+1;if(i>=ve.length){const g=Math.max(e.bestScore,e.score);return{...e,phase:"VICTORY",bestScore:g,phaseTimer:0}}return we({...e,hp:Math.min(Y,e.hp+1)},i)}return{...e,phaseTimer:a}}const b=ve[e.waveIndex];let w=e.nextId,C=e.toSpawn,_=e.spawnTimer-c;const R=[],N=[],Q=[];for(;_<=0&&C>0;){const a=Math.min(b.burstSize,C);for(let i=0;i<a;i++)R.push(Je(b,w++)),C--;_+=b.spawnInterval}C===0&&(_=0);for(const a of e.explosions){const i=a.life-c;i>0&&N.push({...a,life:i})}let z=e.hp,V=e.score,Z=e.shieldBlockAt,ee=e.baseHitAt,te=e.missileKillAt;const n=e.waveIndex+1;for(const a of e.asteroids){const i={...a,x:a.x+a.vx*c,y:a.y+a.vy*c,rotation:a.rotation+a.angularVel*c},g=i.x-G,m=i.y-B,k=g*g+m*m;if(k>pe*pe)continue;const $=(J+i.radius)*(J+i.radius);if(k<$){z=Math.max(0,z-1),ee=s,N.push(fe(w++,i.x,i.y,i.radius*1.3));continue}const A=Math.sqrt(k);if(A<ce+i.radius+me/2&&A>ce-i.radius-me/2){const T=Math.atan2(m,g);if(De(T,d,Be)||De(T,u,Ne)){N.push(fe(w++,i.x,i.y,i.radius)),V+=n,Z=s;continue}}R.push(i)}let r=Math.max(0,e.r2Cooldown-c),p=Math.max(0,e.l2Cooldown-c);if(f>ge&&e.prevR2<=ge&&r===0&&d.active&&(Q.push(He(w++,d.angle)),r=_e),I>ge&&e.prevL2<=ge&&p===0&&(u.active||d.active)){const a=u.active?u.angle:d.angle;Q.push(He(w++,a)),p=_e}const E=Q,L=[],M=R.map(()=>!0);for(const a of e.missiles){const i=a.life-c;if(i<=0)continue;const g={...a,x:a.x+a.vx*c,y:a.y+a.vy*c,life:i},m=g.x-G,k=g.y-B;if(m*m+k*k>pe*pe)continue;let $=!1;for(let A=0;A<R.length;A++){if(!M[A])continue;const j=R[A],T=j.x-g.x,D=j.y-g.y,O=j.radius+Re;if(T*T+D*D<O*O){M[A]=!1,N.push(fe(w++,j.x,j.y,j.radius)),V+=n*2,te=s,$=!0;break}}$||E.push(g)}for(let a=0;a<R.length;a++)M[a]&&L.push(R[a]);let S=e.phase,y=e.phaseTimer;return z>0&&C===0&&L.length===0&&E.length===0&&(S="WAVE_CLEAR",y=Ke),z<=0&&(S="GAME_OVER",y=0),{...e,phase:S,phaseTimer:y,hp:z,asteroids:L,missiles:E,explosions:N,toSpawn:C,spawnTimer:_,r2Cooldown:r,l2Cooldown:p,prevR2:f,prevL2:I,shield1:d,shield2:u,shieldBlockAt:Z,missileKillAt:te,baseHitAt:ee,score:V,elapsedMs:e.phase==="PLAYING"?e.elapsedMs+c*1e3:e.elapsedMs,nextId:w}}default:return e}}const at=Ee`
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
`,ye=Ee`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`,ot=Ee`
  0%, 100% { opacity: 0.85; transform: translate(-50%, -50%) scale(1); }
  50% { opacity: 1; transform: translate(-50%, -50%) scale(1.12); }
`,ct=Ee`
  from { background-position: 0 0, 0 0, 0 0; }
  to { background-position: 520px 260px, -260px 520px, 130px -260px; }
`,lt=o.div`
  max-width: 600px;
  margin: 0 auto;
  padding: 40px 24px 80px;
`,dt=o.div`
  margin-bottom: 24px;
`,ht=o.h1`
  margin-bottom: 4px;
`,pt=o.p`
  color: rgba(191, 204, 214, 0.5);
  font-size: 15px;
  margin: 0;
`,ut=o.div`
  padding: 20px;
  background: rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`,gt=o.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  z-index: 10;
`,ft=o.div`
  padding: 6px 14px;
  background: rgba(10, 10, 20, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: rgba(191, 204, 214, 0.7);
  font-size: 12px;
  white-space: nowrap;
`,xt=o.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  opacity: ${e=>e.$inactive?.3:1};
  filter: ${e=>e.$inactive?"grayscale(0.8)":"none"};
  pointer-events: ${e=>e.$inactive?"none":"auto"};
  transition:
    opacity 0.2s,
    filter 0.2s;
`,mt=o.div`
  display: flex;
  align-items: center;
  gap: 16px;
  width: 100%;
  padding: 0 0 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 13px;
  font-family: "Fira Code", monospace;
  color: rgba(191, 204, 214, 0.7);
`,Se=o.span`
  white-space: nowrap;
`,bt=o.span`
  flex: 1;
`,vt=o.span`
  display: inline-flex;
  gap: 4px;
  align-items: center;
`,Et=o.span`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${e=>e.$alive?e.$low?"rgba(255, 100, 100, 0.9)":"rgba(100, 220, 140, 0.85)":"rgba(191, 204, 214, 0.15)"};
  box-shadow: ${e=>e.$alive&&e.$low?"0 0 6px rgba(255, 100, 100, 0.6)":"none"};
  transition:
    background 0.2s,
    box-shadow 0.2s;
`,yt=o.div`
  position: relative;
  width: ${X}px;
  height: ${X}px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.06);
  cursor: ${e=>e.$locked?"none":"pointer"};
  background:
    radial-gradient(circle at 20% 25%, rgba(255, 255, 255, 0.5) 0.5px, transparent 1px),
    radial-gradient(circle at 70% 60%, rgba(255, 255, 255, 0.4) 0.5px, transparent 1px),
    radial-gradient(circle at 35% 80%, rgba(255, 255, 255, 0.3) 0.5px, transparent 1px),
    radial-gradient(
      circle at center,
      rgba(15, 20, 40, 0.95),
      rgba(8, 10, 22, 1) 70%
    );
  background-size:
    260px 260px,
    260px 260px,
    260px 260px,
    auto;
  overflow: hidden;
  max-width: 100%;

  @media (max-width: 600px) {
    width: 100%;
    height: auto;
    aspect-ratio: 1 / 1;
  }

  animation: ${ct} 60s linear infinite;
`,At=o.div`
  display: flex;
  justify-content: center;
  width: 100%;
  margin-bottom: 8px;
  min-height: 24px;
`,wt=o.div`
  padding: 4px 10px;
  background: rgba(10, 10, 20, 0.85);
  border: 1px solid rgba(72, 175, 240, 0.3);
  border-radius: 14px;
  font-size: 11px;
  color: rgba(72, 175, 240, 0.85);
  font-family: "Fira Code", monospace;
  white-space: nowrap;
`,St=o.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: ${ce*2}px;
  height: ${ce*2}px;
  border-radius: 50%;
  border: 1px dashed rgba(72, 175, 240, 0.15);
  transform: translate(-50%, -50%);
  pointer-events: none;
`,jt=o.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: ${J*2}px;
  height: ${J*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle at center,
    rgba(120, 180, 255, 0.35),
    rgba(40, 80, 180, 0.2) 70%,
    transparent
  );
  border: 1px solid rgba(120, 180, 255, 0.45);
  transform: translate(-50%, -50%);
  pointer-events: none;
  box-shadow:
    0 0 12px rgba(72, 175, 240, 0.3),
    inset 0 0 8px rgba(120, 180, 255, 0.25);
`,It=o.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: ${$e*2}px;
  height: ${$e*2}px;
  border-radius: 50%;
  background: ${e=>e.$hpRatio>.6?"radial-gradient(circle, rgba(100, 255, 180, 0.95), rgba(0, 180, 120, 0.5))":e.$hpRatio>.3?"radial-gradient(circle, rgba(255, 220, 100, 0.95), rgba(200, 140, 0, 0.55))":"radial-gradient(circle, rgba(255, 100, 100, 0.95), rgba(200, 40, 40, 0.6))"};
  pointer-events: none;
  animation: ${ot} 1.6s ease-in-out infinite;
`,Rt=o.div`
  position: absolute;
  width: ${e=>e.$radius*2}px;
  height: ${e=>e.$radius*2}px;
  border-radius: 45% 55% 40% 60% / 50% 45% 55% 50%;
  background: radial-gradient(
    circle at 30% 30%,
    rgba(180, 170, 160, 0.9),
    rgba(110, 100, 95, 0.85) 60%,
    rgba(70, 60, 55, 0.85)
  );
  border: 1px solid rgba(60, 50, 45, 0.6);
  pointer-events: none;
  box-shadow:
    inset 2px 2px 4px rgba(255, 255, 255, 0.12),
    inset -3px -3px 6px rgba(0, 0, 0, 0.45);
`,Lt=o.div`
  position: absolute;
  width: ${Re*2}px;
  height: ${Re*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 255, 200, 1),
    rgba(255, 180, 60, 0.9) 60%,
    rgba(255, 100, 40, 0.2)
  );
  box-shadow:
    0 0 6px rgba(255, 200, 100, 0.9),
    0 0 12px rgba(255, 160, 60, 0.5);
  pointer-events: none;
  transform: translate(-50%, -50%);
`,Mt=o.div`
  position: absolute;
  width: ${e=>e.$radius*2}px;
  height: ${e=>e.$radius*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(255, 220, 160, ${e=>.9*(1-e.$progress)}),
    rgba(255, 120, 60, ${e=>.6*(1-e.$progress)}) 60%,
    transparent
  );
  transform: translate(-50%, -50%)
    scale(${e=>.8+e.$progress*1.4});
  pointer-events: none;
`,kt=o.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: ${be*2}px;
  height: ${be*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    rgba(120, 220, 255, ${e=>e.$alpha*.5}),
    rgba(72, 175, 240, ${e=>e.$alpha*.3}) 60%,
    transparent
  );
  border: 2px solid rgba(120, 220, 255, ${e=>e.$alpha});
  transform: translate(-50%, -50%);
  pointer-events: none;
`,Tt=o.svg`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
`,ae=o.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20px;
  background: ${e=>e.$dim?"rgba(0, 0, 0, 0.55)":"transparent"};
  z-index: 5;
  pointer-events: none;
`,$t=o.div`
  font-size: 30px;
  font-weight: 700;
  color: rgba(191, 204, 214, 0.9);
  letter-spacing: 4px;
  margin-bottom: 16px;
  animation: ${ye} 0.4s ease;
`,oe=o.div`
  font-size: 13px;
  color: rgba(191, 204, 214, 0.55);
  line-height: 1.7;
  margin-bottom: 24px;
  font-family: "Fira Code", monospace;
`,je=o.div`
  font-size: 14px;
  color: rgba(72, 175, 240, 0.8);
  animation: ${at} 1.6s ease-in-out infinite;
`,Pt=o.div`
  font-size: 24px;
  font-weight: 700;
  color: rgba(255, 60, 60, 0.9);
  letter-spacing: 3px;
  margin-bottom: 8px;
  animation: ${ye} 0.4s ease;
`,Ct=o.div`
  font-size: 24px;
  font-weight: 700;
  color: rgba(0, 230, 120, 0.9);
  letter-spacing: 2px;
  animation: ${ye} 0.3s ease;
`,_t=o.div`
  font-size: 30px;
  font-weight: 700;
  color: #f29e02;
  letter-spacing: 4px;
  margin-bottom: 12px;
  animation: ${ye} 0.4s ease;
`,Dt=o.div`
  font-size: 22px;
  font-weight: 600;
  color: rgba(191, 204, 214, 0.85);
  letter-spacing: 3px;
`,Ht=o.div`
  font-size: 28px;
  font-weight: 700;
  color: #48aff0;
  font-family: "Fira Code", monospace;
  margin: 6px 0;
`,Ot=o.div`
  display: flex;
  gap: 14px;
  font-size: 11px;
  font-family: "Fira Code", monospace;
  color: rgba(191, 204, 214, 0.4);
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255, 255, 255, 0.04);
  width: 100%;
  justify-content: center;
  flex-wrap: wrap;
`,Gt=o.div`
  margin-top: 32px;
  color: rgba(191, 204, 214, 0.65);
  font-size: 14px;
  line-height: 1.65;
`,Ie=o.h3`
  color: rgba(191, 204, 214, 0.85);
  font-size: 15px;
  margin: 24px 0 8px;
  &:first-child {
    margin-top: 0;
  }
`,Oe=o.ul`
  margin: 6px 0 16px;
  padding-left: 20px;
  li {
    margin: 4px 0;
  }
  code {
    font-size: 12px;
    padding: 1px 5px;
    background: rgba(0, 0, 0, 0.25);
    border-radius: 3px;
    color: rgba(191, 204, 214, 0.75);
  }
`;function Ge(e,l){const c=e-l/2,s=e+l/2,d=ce,u=G+Math.cos(c)*d,f=B+Math.sin(c)*d,I=G+Math.cos(s)*d,b=B+Math.sin(s)*d,w=l>Math.PI?1:0;return`M ${u} ${f} A ${d} ${d} 0 ${w} 1 ${I} ${b}`}const Yt=()=>{var te;const e=h.useContext(Fe),[l,c]=h.useState(!!((te=e==null?void 0:e.connection)!=null&&te.state)),[s,d]=h.useReducer(it,void 0,()=>Le(0)),u=h.useRef(s);u.current=s;const f=h.useRef(0),I=h.useRef("TITLE"),b=h.useRef(0),w=h.useRef(0),C=h.useRef(0),_=h.useRef(null),[R,N]=h.useState(!1),[,Q]=h.useState(0);h.useEffect(()=>{const n=()=>{N(document.pointerLockElement===_.current)};return document.addEventListener("pointerlockchange",n),()=>{document.removeEventListener("pointerlockchange",n),document.pointerLockElement===_.current&&document.exitPointerLock()}},[]),h.useEffect(()=>{if(!R)return;const n=document.body.style.overflow,r=document.documentElement.style.overflow;document.body.style.overflow="hidden",document.documentElement.style.overflow="hidden";const p=E=>E.preventDefault();return window.addEventListener("wheel",p,{passive:!1,capture:!0}),window.addEventListener("touchmove",p,{passive:!1,capture:!0}),()=>{document.body.style.overflow=n,document.documentElement.style.overflow=r,window.removeEventListener("wheel",p,{capture:!0}),window.removeEventListener("touchmove",p,{capture:!0})}},[R]);const z=()=>{var r;const n=_.current;!n||document.pointerLockElement===n||(r=n.requestPointerLock)==null||r.call(n)};h.useEffect(()=>{if(!(e!=null&&e.connection))return;const n=()=>c(!!e.connection.state);return n(),e.connection.on("change",n),()=>{e.connection.removeListener("change",n)}},[e]),h.useEffect(()=>{if(!(e!=null&&e.cross))return;const n=()=>{const{phase:r}=u.current;r==="TITLE"?d({type:"START_GAME"}):(r==="GAME_OVER"||r==="VICTORY")&&d({type:"RESTART"})};return e.cross.on("press",n),()=>{e.cross.off("press",n)}},[e]),h.useEffect(()=>{if(!(e!=null&&e.triangle))return;const n=()=>{const{phase:r}=u.current;(r==="PLAYING"||r==="PAUSED")&&d({type:"TOGGLE_PAUSE"})};return e.triangle.on("press",n),()=>{e.triangle.off("press",n)}},[e]),h.useEffect(()=>{var r;if(!((r=e==null?void 0:e.touchpad)!=null&&r.button))return;const n=()=>d({type:"EMP_PRESS"});return e.touchpad.button.on("press",n),()=>{e.touchpad.button.off("press",n)}},[e]),h.useEffect(()=>{if(!(e!=null&&e.touchpad)||!["PLAYING","WAVE_CLEAR"].includes(s.phase))return;let r=performance.now(),p=0,E=0,L=0,M=0;const S=1e3/60;let y=0;const a=i=>{var k,$,A,j,T,D,O,se,ne,re,F,P,ie,le,de,W,he;const g=i-r;for(r=i,y=Math.min(y+g,S*3);y>=S;){const v=e.touchpad.left,x=e.touchpad.right,q={active:((k=v==null?void 0:v.contact)==null?void 0:k.active)&&((v==null?void 0:v.magnitude)??0)>.08,angle:v?v.angle:0},Ye={active:(($=x==null?void 0:x.contact)==null?void 0:$.active)&&((x==null?void 0:x.magnitude)??0)>.08,angle:x?x.angle:0},Ue=((j=(A=e.right)==null?void 0:A.trigger)==null?void 0:j.state)??0,Ve=((D=(T=e.left)==null?void 0:T.trigger)==null?void 0:D.state)??0;d({type:"TICK",dt:1/60,now:i,shield1:q,shield2:Ye,r2:Ue,l2:Ve}),y-=S}const m=u.current;if(i-p>100&&(p=i,m.phase),i-E>100&&(E=i,m.phase==="PLAYING"||m.phase==="WAVE_CLEAR")){const v=(i-m.empFlashAt)/1e3;if(v<ue){const x=1-v/ue;(O=e.lightbar)==null||O.set({r:Math.round(120+60*x),g:Math.round(200+55*x),b:255})}else{const x=m.hp/Y;if(x>.6)(se=e.lightbar)==null||se.set({r:20,g:200,b:80});else if(x>.3)(ne=e.lightbar)==null||ne.set({r:220,g:160,b:0});else if(x>.2)(re=e.lightbar)==null||re.set({r:220,g:60,b:30});else{const q=Math.floor(i/180)%2;(F=e.lightbar)==null||F.set(q===0?{r:255,g:0,b:0}:{r:60,g:0,b:0})}}}i-L>200&&(L=i,m.phase==="PLAYING"&&((le=(ie=(P=e.right)==null?void 0:P.trigger)==null?void 0:ie.feedback)==null||le.set({effect:Ae.TriggerEffect.Weapon,start:.35,end:.55,strength:.7}),(he=(W=(de=e.left)==null?void 0:de.trigger)==null?void 0:W.feedback)==null||he.set({effect:Ae.TriggerEffect.Weapon,start:.35,end:.55,strength:.55}))),i-M>16&&(M=i,Q(v=>(v+1)%1e6)),f.current=requestAnimationFrame(a)};return f.current=requestAnimationFrame(a),()=>{var i;cancelAnimationFrame(f.current),(i=e.right)==null||i.rumble(0)}},[e,s.phase]),h.useEffect(()=>{var n;if(e&&s.shieldBlockAt!==b.current&&s.shieldBlockAt!==0){const r=b.current;b.current=s.shieldBlockAt,s.shieldBlockAt-r>60&&(Qe(e),(n=e.right)==null||n.rumble(.35),setTimeout(()=>{var p;u.current.phase==="PLAYING"&&((p=e.right)==null||p.rumble(0))},50))}},[e,s.shieldBlockAt]),h.useEffect(()=>{var n;if(e&&s.missileKillAt!==w.current&&s.missileKillAt!==0){const r=w.current;w.current=s.missileKillAt,s.missileKillAt-r>60&&(Ze(e),(n=e.right)==null||n.rumble(.3),setTimeout(()=>{var p;u.current.phase==="PLAYING"&&((p=e.right)==null||p.rumble(0))},40))}},[e,s.missileKillAt]),h.useEffect(()=>{var n;e&&s.baseHitAt!==C.current&&s.baseHitAt!==0&&(C.current=s.baseHitAt,et(e),(n=e.right)==null||n.rumble(.75),setTimeout(()=>{var r;u.current.phase==="PLAYING"&&((r=e.right)==null||r.rumble(0))},180))},[e,s.baseHitAt]),h.useEffect(()=>{if(!(e!=null&&e.playerLeds))return;const n=s.phase==="VICTORY"?5:s.phase==="TITLE"||s.phase==="GAME_OVER"?0:s.waveIndex+1;for(let r=0;r<5;r++)e.playerLeds.setLed(r,r<n)},[e,s.waveIndex,s.phase]),h.useEffect(()=>{e!=null&&e.mute&&(s.phase==="PLAYING"&&s.hp<=1?e.mute.setLed(Ae.MuteLedMode.Pulse):e.mute.resetLed())},[e,s.hp,s.phase]),h.useEffect(()=>{var r;if(!e||s.empFlashAt===0)return;tt(e),(r=e.right)==null||r.rumble(.6);const n=setTimeout(()=>{var p;u.current.phase==="PLAYING"&&((p=e.right)==null||p.rumble(0))},220);return()=>clearTimeout(n)},[e,s.empFlashAt]),h.useEffect(()=>{var p,E,L,M,S,y,a,i,g,m,k,$,A,j,T,D,O,se,ne,re;if(!e)return;const n=I.current,r=s.phase;if(I.current=r,n!==r){if(r==="WAVE_CLEAR"){st(e),(p=e.lightbar)==null||p.set({r:255,g:255,b:255}),(E=e.right)==null||E.rumble(.35);const F=setTimeout(()=>{var P;(P=e.right)==null||P.rumble(0)},260);return()=>clearTimeout(F)}if(r==="VICTORY"){nt(e);const F=performance.now();let P=0;const ie=de=>{var q;const W=(de-F)/1e3,he=Math.round(128+127*Math.sin(W*2)),v=Math.round(128+127*Math.sin(W*2+2.094)),x=Math.round(128+127*Math.sin(W*2+4.188));(q=e.lightbar)==null||q.set({r:he,g:v,b:x}),P=requestAnimationFrame(ie)};P=requestAnimationFrame(ie);const le=setTimeout(()=>{cancelAnimationFrame(P)},4e3);return()=>{cancelAnimationFrame(P),clearTimeout(le)}}r==="GAME_OVER"&&(rt(e),(L=e.right)==null||L.rumble(0),(y=(S=(M=e.left)==null?void 0:M.trigger)==null?void 0:S.feedback)==null||y.reset(),(g=(i=(a=e.right)==null?void 0:a.trigger)==null?void 0:i.feedback)==null||g.reset(),(m=e.lightbar)==null||m.set({r:80,g:0,b:0}),(k=e.mute)==null||k.resetLed()),r==="TITLE"&&(($=e.right)==null||$.rumble(0),(T=(j=(A=e.left)==null?void 0:A.trigger)==null?void 0:j.feedback)==null||T.reset(),(se=(O=(D=e.right)==null?void 0:D.trigger)==null?void 0:O.feedback)==null||se.reset(),(ne=e.lightbar)==null||ne.set({r:20,g:30,b:80}),(re=e.mute)==null||re.resetLed())}},[e,s.phase]),h.useEffect(()=>()=>{var n,r,p,E,L,M,S,y,a,i,g;(p=(r=(n=e==null?void 0:e.right)==null?void 0:n.trigger)==null?void 0:r.feedback)==null||p.reset(),(M=(L=(E=e==null?void 0:e.left)==null?void 0:E.trigger)==null?void 0:L.feedback)==null||M.reset(),(S=e==null?void 0:e.left)==null||S.rumble(0),(y=e==null?void 0:e.right)==null||y.rumble(0),(a=e==null?void 0:e.lightbar)==null||a.set({r:0,g:0,b:255}),(i=e==null?void 0:e.playerLeds)==null||i.clear(),(g=e==null?void 0:e.mute)==null||g.resetLed(),e&&We(e),cancelAnimationFrame(f.current)},[e]);const V=!ke||!l,Z=ke?l?null:"Connect a controller to play":"Requires WebHID (Chrome, Edge, Opera)",ee=(()=>{if(s.empFlashAt===0)return 0;const n=(performance.now()-s.empFlashAt)/1e3;return n>ue?0:1-n/ue})();return t.jsxs(lt,{children:[t.jsxs(dt,{children:[t.jsx(ht,{children:"Orbit Defense"}),t.jsx(pt,{children:"Slide your thumb around the touchpad to orbit a shield around the base. Stop the asteroids."})]}),t.jsxs(ut,{children:[Z&&t.jsx(gt,{children:t.jsx(ft,{children:Z})}),t.jsxs(xt,{$inactive:V,children:[t.jsxs(mt,{children:[t.jsxs(Se,{children:["Wave ",s.waveIndex+1,"/",ve.length]}),t.jsxs(Se,{children:["Score ",s.score]}),t.jsxs(Se,{children:["EMP ",s.empUses]}),t.jsx(bt,{}),t.jsx(vt,{title:"Base HP",children:Array.from({length:Y},(n,r)=>t.jsx(Et,{$alive:r<s.hp,$low:s.hp<=1&&r<s.hp},r))})]}),t.jsx(At,{children:!R&&!V&&t.jsx(wt,{children:"click to lock cursor · Esc to release"})}),t.jsxs(yt,{ref:_,$locked:R,onClick:z,children:[t.jsx(St,{}),ee>0&&t.jsx(kt,{$alpha:ee}),s.asteroids.map(n=>t.jsx(Rt,{$radius:n.radius,style:{left:`${n.x}px`,top:`${n.y}px`,transform:`translate(-50%, -50%) rotate(${n.rotation}rad)`}},`a-${n.id}`)),s.missiles.map(n=>t.jsx(Lt,{style:{left:`${n.x}px`,top:`${n.y}px`}},`m-${n.id}`)),s.explosions.map(n=>t.jsx(Mt,{$progress:1-n.life/n.maxLife,$radius:n.radius*2.2,style:{left:`${n.x}px`,top:`${n.y}px`}},`e-${n.id}`)),t.jsx(jt,{}),t.jsx(It,{$hpRatio:s.hp/Y}),t.jsxs(Tt,{viewBox:`0 0 ${X} ${X}`,children:[s.shield1.active&&t.jsx("path",{d:Ge(s.shield1.angle,Be),stroke:"rgba(72, 175, 240, 0.9)",strokeWidth:me,strokeLinecap:"round",fill:"none",style:{filter:"drop-shadow(0 0 6px rgba(72, 175, 240, 0.7))"}}),s.shield2.active&&t.jsx("path",{d:Ge(s.shield2.angle,Ne),stroke:"rgba(200, 140, 255, 0.9)",strokeWidth:me,strokeLinecap:"round",fill:"none",style:{filter:"drop-shadow(0 0 6px rgba(200, 140, 255, 0.65))"}})]}),s.phase==="TITLE"&&t.jsxs(ae,{$dim:!0,children:[t.jsx($t,{children:"ORBIT DEFENSE"}),t.jsxs(oe,{children:["Slide your thumb around the touchpad to orbit a shield",t.jsx("br",{}),"Two fingers = two shields · R2 / L2 fire missiles",t.jsx("br",{}),"Click the touchpad for an EMP pulse · Triangle pauses"]}),t.jsx(je,{children:"Press × to start"}),s.bestScore>0&&t.jsxs(oe,{style:{marginTop:16,marginBottom:0},children:["Best: ",s.bestScore]})]}),s.phase==="WAVE_CLEAR"&&t.jsx(ae,{children:t.jsxs(Ct,{children:["WAVE ",s.waveIndex+1," CLEAR"]})}),s.phase==="PAUSED"&&t.jsxs(ae,{$dim:!0,children:[t.jsx(Dt,{children:"PAUSED"}),t.jsx(oe,{style:{marginTop:16},children:"Triangle to resume"})]}),s.phase==="GAME_OVER"&&t.jsxs(ae,{$dim:!0,children:[t.jsx(Pt,{children:"BASE DESTROYED"}),t.jsxs(oe,{children:["Reached wave ",s.waveIndex+1,t.jsx("br",{}),"Score ",s.score]}),t.jsx(je,{children:"Press × to try again"})]}),s.phase==="VICTORY"&&t.jsxs(ae,{$dim:!0,children:[t.jsx(_t,{children:"ALL WAVES CLEARED"}),t.jsx(Ht,{children:s.score}),t.jsx(oe,{children:s.bestScore>0&&s.score===s.bestScore?"New best score!":s.bestScore>0?`Best: ${s.bestScore}`:" "}),t.jsx(je,{children:"Press × to play again"})]})]}),(s.phase==="PLAYING"||s.phase==="WAVE_CLEAR"||s.phase==="PAUSED")&&t.jsxs(Ot,{children:[t.jsxs("span",{children:["Shields"," ",s.shield1.active?"●":"○",s.shield2.active?"●":"○"]}),t.jsxs("span",{children:["Asteroids ",s.asteroids.length]}),t.jsxs("span",{children:["Missiles ",s.missiles.length]}),s.bestScore>0&&t.jsxs("span",{children:["Best ",s.bestScore]})]})]})]}),t.jsxs(Gt,{children:[t.jsx(Ie,{children:"Controller Features"}),t.jsxs(Oe,{children:[t.jsxs("li",{children:[t.jsx("strong",{children:"Touchpad as a dial"})," - the touchpad is mapped like an analog stick, with ",t.jsx("code",{children:"[0,0]"})," at the center."," ",t.jsx("code",{children:"controller.touchpad.left.angle"})," gives the thumb's angle from center - we use it directly as the shield's orbit angle around the base."]}),t.jsxs("li",{children:[t.jsx("strong",{children:"Multi-touch"})," - the second finger drives"," ",t.jsx("code",{children:".touchpad.right"})," as an independent input, lighting a second, narrower shield on a separate arc. One-thumb play is fully viable; two-thumb play lets you cover both sides at once."]}),t.jsxs("li",{children:[t.jsx("strong",{children:"Physical click"})," —"," ",t.jsx("code",{children:"controller.touchpad.button"})," is a proper"," ",t.jsx("code",{children:"Momentary"}),". Its ",t.jsx("code",{children:"press"})," event fires an EMP pulse that clears all asteroids currently within the shield ring - click is kept distinct from touch, so resting your thumb won't trigger it."]}),t.jsxs("li",{children:[t.jsx("strong",{children:"Adaptive triggers"})," - both triggers use"," ",t.jsx("code",{children:"TriggerEffect.Weapon"})," for a satisfying click-stop firing feel. R2 launches a missile along the primary shield's angle, L2 along the secondary. Edge-triggered on the rising pull, with a short cooldown."]}),t.jsxs("li",{children:[t.jsx("strong",{children:"Lightbar"})," - base HP at a glance: green → yellow → red, flashing red at 1 HP. Bright cyan pulse on EMP, white on wave clear, rainbow cycle on victory."]}),t.jsxs("li",{children:[t.jsx("strong",{children:"Rumble (right motor only)"})," - brief taps on each shield block or missile kill, a harder thump when an asteroid reaches the base, and an EMP thump on touchpad click. The left motor is deliberately unused so nothing blurs the feel of tracking the dial."]}),t.jsxs("li",{children:[t.jsx("strong",{children:"Player LEDs"})," - current wave (1..5). All lit on VICTORY."]}),t.jsxs("li",{children:[t.jsx("strong",{children:"Mute LED"}),' - pulses when the base is down to its last HP - a peripheral "danger" cue.']}),t.jsxs("li",{children:[t.jsx("strong",{children:"Speaker"})," - 1kHz click on shield blocks, a shorter pop on missile kills, 100Hz thud on base hits, EMP low- then-high burst, dual-tone wave clear, four-note victory fanfare."]})]}),t.jsx(Ie,{children:"Implementation Notes"}),t.jsxs("p",{children:[t.jsx("code",{children:"Touchpad"})," in dualsense-ts exposes each touch as a"," ",t.jsx("code",{children:"Touch"})," that extends ",t.jsx("code",{children:"Analog"}),", so"," ",t.jsx("code",{children:".angle"}),", ",t.jsx("code",{children:".magnitude"}),", and"," ",t.jsx("code",{children:".deadzone"})," are all available on individual contacts; no raw coordinate math required. The physical pad click is a separate"," ",t.jsx("code",{children:"Momentary"}),", so touch and click are cleanly distinguishable."]}),t.jsx(Te,{code:`// Read both touches as independent dials.
const l = controller.touchpad.left;
const r = controller.touchpad.right;

// Touchpad Y is mapped screen-convention in the library
// (top of pad = -1, bottom = +1), so .angle is already screen-space.
const shield1 = {
  active: l.contact.active && l.magnitude > 0.08,
  angle: l.angle,
};
const shield2 = {
  active: r.contact.active && r.magnitude > 0.08,
  angle: r.angle,
};

// Physical click is a separate Momentary event - distinct from touch.
controller.touchpad.button.on("press", () => {
  dispatch({ type: "EMP_PRESS" });
});`}),t.jsx("p",{children:`Shield-vs-asteroid collision checks a band of the shield ring (thickness ≈ asteroid radius) and asks whether the asteroid's angle from the base falls inside the current shield arc. Missiles fire along the shield angle, giving a "your thumb aims the turret" feel even though the ship stays still.`}),t.jsx(Te,{code:`// Shield arc hit test - signed angle difference mod 2π.
function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

for (const ast of asteroids) {
  const dx = ast.x - CENTER_X;
  const dy = ast.y - CENTER_Y;
  const dist = Math.hypot(dx, dy);
  if (Math.abs(dist - SHIELD_RING_RADIUS) < ast.radius) {
    const astAngle = Math.atan2(dy, dx);
    if (Math.abs(angleDiff(astAngle, shield1.angle)) < SHIELD_ARC_1 / 2) {
      // Blocked by primary shield.
    }
  }
}`}),t.jsxs("p",{children:['Five waves of escalating difficulty. Wave configuration lives as a single array at the top of the file; tuning difficulty is one-line edits. Asteroid spawning uses a spawn-interval + burst-size pattern so late waves feel swarmy without the reducer doing anything more complex than "queue up ',t.jsx("code",{children:"count"}),' asteroids and dispense them on a timer".']}),t.jsx(Ie,{children:"Interacting with the OS cursor"}),t.jsx("p",{children:"On most platforms the DualSense touchpad also drives the OS mouse cursor and two-finger gestures emit scroll events - that's a great default for desktop use, but for a browser game that reads the touchpad directly it makes the cursor drift across the screen and the page scroll away under you. We mitigate with two standard browser APIs, both scoped to the arena element:"}),t.jsxs(Oe,{children:[t.jsxs("li",{children:[t.jsx("code",{children:"element.requestPointerLock()"})," - captures the cursor on click. Mouse events still fire but cursor position is frozen and hidden. ",t.jsx("code",{children:"Esc"})," releases."]}),t.jsxs("li",{children:["While locked, we set ",t.jsx("code",{children:'document.body.style.overflow = "hidden"'})," ","and add a ",t.jsx("code",{children:"wheel"})," listener with"," ",t.jsx("code",{children:"preventDefault()"})," on the arena - this stops the page-scroll that two-finger-drag would otherwise produce."]})]}),t.jsxs("p",{children:["Both are restored on release and on unmount. The touchpad HID stream is untouched by any of this - ",t.jsx("code",{children:"controller.touchpad"})," ","still reads normally, because it's coming from the WebHID interface, not the mouse-emulation layer."]})]})]})};export{Yt as default};
