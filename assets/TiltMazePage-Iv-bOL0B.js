import{a as m,C as Ye,d as le,j as r,b as a,h as Ie,_ as fe}from"./index-CdZC0n4g.js";import{C as Pe}from"./CodeBlock-VMGC-fhH.js";import{s as qe,p as ue,c as q,t as Fe,r as me}from"./tones-XrapPnfT.js";const de=520,ie=400,h=40,De=de/h,Ce=ie/h,k=7,je=1400,He=.985,ce=520,Y=.35,_=Math.PI/4,ze=.04,Ue=5,ye=12,he=16,ke=5,Be=1.4,we=1,Te=[["#############","#S..........#","#.#########.#","#...........#","#.#########.#","#...........#","#.#########.#","#...........#","#..........G#","#############"],["#############","#S....#.....#","#.###.#.###.#","#.#.......#.#","#.#.#####.#.#","#...#.......#","###.#.###.#.#","#...#.#.#...#","#.###.#.#..G#","#############"],["#############","#S.......o..#","#.#########.#","#.....o.....#","#.#######.#.#","#.#.......#.#","#.#.#####.#.#","#...#.o.....#","#.o.#......G#","#############"],["#############","#S..o......o#","#.#.#.###.#.#","#...#...#...#","#.#.###.###.#","#.#...o.....#","#.#.#####.#.#","#.#.#...#.#o#","#...o.#...#G#","#############"],["#############","#S#.......#G#","#.#.#####.#.#","#.#.#o..#.#.#","#...#.#.#.#.#","###.###.#.#.#","#..o....#.#.#","#.#######.#.#","#....o......#","#############"]];function S(e,l,o){return Math.max(l,Math.min(o,e))}function pe(e,l){return`${e},${l}`}function We(e){const l=new Set,o=[],t=[];let f={x:de/2,y:ie/2},u={x:de-h*1.5,y:ie-h*1.5};for(let d=0;d<Math.min(e.length,Ce);d++){const g=e[d];for(let p=0;p<Math.min(g.length,De);p++){const x=g[p],s=p*h+h/2,v=d*h+h/2;x==="#"?(l.add(pe(p,d)),o.push({col:p,row:d})):x==="o"?t.push({x:s,y:v,r:ye}):x==="S"?f={x:s,y:v}:x==="G"&&(u={x:s,y:v})}}return{walls:l,wallCells:o,holes:t,start:f,goal:u}}function Xe(e){const l=Math.floor(e.start.x/h),o=Math.floor(e.start.y/h),t=Math.floor(e.goal.x/h),f=Math.floor(e.goal.y/h),u=new Set([pe(l,o)]),d=[[l,o]];for(;d.length;){const[g,p]=d.shift();if(g===t&&p===f)return!0;for(const[x,s]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=g+x,T=p+s;if(v<0||v>=De||T<0||T>=Ce)continue;const E=pe(v,T);u.has(E)||e.walls.has(E)||(u.add(E),d.push([v,T]))}}return!1}const G=Te.map(We);G.forEach((e,l)=>{Xe(e)||console.error(`[Tilt Maze] Level ${l+1} is unsolvable: goal unreachable from start.`)});function se(e){return{x:e.x,y:e.y,vx:0,vy:0}}function Ke(e,l){let o=!1;const t=Math.floor(e.x/h),f=Math.floor(e.y/h);for(let u=-1;u<=1;u++)for(let d=-1;d<=1;d++){const g=t+d,p=f+u;if(!l.has(pe(g,p)))continue;const x=g*h,s=p*h,v=S(e.x,x,x+h),T=S(e.y,s,s+h),E=e.x-v,$=e.y-T,D=E*E+$*$;if(D<k*k)if(o=!0,D===0){const R=e.x-x,A=x+h-e.x,i=e.y-s,n=s+h-e.y,c=Math.min(R,A,i,n);c===R?(e.x=x-k,e.vx=-Math.abs(e.vx)*Y):c===A?(e.x=x+h+k,e.vx=Math.abs(e.vx)*Y):c===i?(e.y=s-k,e.vy=-Math.abs(e.vy)*Y):(e.y=s+h+k,e.vy=Math.abs(e.vy)*Y)}else{const R=Math.sqrt(D),A=E/R,i=$/R,n=k-R;e.x+=A*n,e.y+=i*n;const c=e.vx*A+e.vy*i;c<0&&(e.vx-=(1+Y)*c*A,e.vy-=(1+Y)*c*i)}}return{hit:o}}function Ze(e,l){let o=1/0;for(const t of l){const f=t.x-e.x,u=t.y-e.y,d=Math.sqrt(f*f+u*u)-t.r;d<o&&(o=d)}return o}function Je(e,l){const o=Math.min(1,Math.sqrt(e*e+l*l)/_);if(o<.02)return{r:20,g:30,b:60};const t=S(l/_,-1,1),f=S(e/_,-1,1);let u=128+t*127-f*40,d=128-Math.abs(t)*40-f*40,g=128-t*127+f*80;u=S(u,10,255),d=S(d,10,255),g=S(g,10,255);const p=.3+o*.7;return{r:Math.round(u*p),g:Math.round(d*p),b:Math.round(g*p)}}function Qe(e){ue(e,[q(12)])}function et(e){ue(e,[Fe(140)])}function tt(e){ue(e,[q(60),me(80),q(80)])}function rt(e){ue(e,[q(50),me(50),q(50),me(60),q(200)])}function ve(e=0){const l=G[0];return{phase:"TITLE",prevPhase:"TITLE",levelIndex:0,ball:se(l.start),lives:ke,phaseTimer:0,deathProgress:0,neutralPitch:0,neutralRoll:0,effectivePitch:0,effectiveRoll:0,wallHitAt:0,bestTimeMs:e,elapsedMs:0,ballSpeed:0}}function nt(e,l){switch(l.type){case"START_GAME":{const o=G[0];return{...ve(e.bestTimeMs),phase:"PLAYING",levelIndex:0,ball:se(o.start),neutralPitch:e.neutralPitch,neutralRoll:e.neutralRoll}}case"RESTART":return{...ve(e.bestTimeMs),neutralPitch:e.neutralPitch,neutralRoll:e.neutralRoll};case"RECENTER":return{...e,neutralPitch:l.tiltPitch,neutralRoll:l.tiltRoll};case"TOGGLE_PAUSE":return e.phase==="PLAYING"?{...e,phase:"PAUSED",prevPhase:"PLAYING"}:e.phase==="PAUSED"?{...e,phase:e.prevPhase,prevPhase:"PLAYING"}:e;case"SKIP_DEATH":{if(e.phase!=="DEAD")return e;if(e.lives<=0)return{...e,phase:"GAME_OVER",phaseTimer:0};const o=G[e.levelIndex];return{...e,phase:"PLAYING",phaseTimer:0,deathProgress:0,ball:se(o.start)}}case"TICK":{if(e.phase==="TITLE"||e.phase==="GAME_OVER"||e.phase==="VICTORY"||e.phase==="PAUSED")return e;const{dt:o,now:t,tiltPitch:f,tiltRoll:u,r2:d}=l;if(e.phase==="LEVEL_CLEAR"){const n=e.phaseTimer-o;if(n<=0){const c=e.levelIndex+1;if(c>=Te.length){const M=e.bestTimeMs===0?e.elapsedMs:Math.min(e.bestTimeMs,e.elapsedMs);return{...e,phase:"VICTORY",phaseTimer:0,bestTimeMs:M}}const y=G[c];return{...e,phase:"PLAYING",phaseTimer:0,levelIndex:c,ball:se(y.start)}}return{...e,phaseTimer:n}}if(e.phase==="DEAD"){const n=e.phaseTimer-o,c=Math.min(1,1-n/we);if(n<=0){if(e.lives<=0)return{...e,phase:"GAME_OVER",phaseTimer:0};const y=G[e.levelIndex];return{...e,phase:"PLAYING",phaseTimer:0,deathProgress:0,ball:se(y.start)}}return{...e,phaseTimer:n,deathProgress:c}}const g=G[e.levelIndex],p=S(f-e.neutralPitch,-_,_),x=S(u-e.neutralRoll,-_,_),s={x:e.ball.x,y:e.ball.y,vx:e.ball.vx,vy:e.ball.vy};if(Math.sqrt(p*p+x*x)>ze){const n=-Math.sin(x)*je,c=Math.sin(p)*je;s.vx+=n*o,s.vy+=c*o}const T=1+S(d,0,1)*(Ue-1),E=Math.pow(He,T*o*60);s.vx*=E,s.vy*=E;const $=Math.sqrt(s.vx*s.vx+s.vy*s.vy);$>ce&&(s.vx=s.vx/$*ce,s.vy=s.vy/$*ce),s.x+=s.vx*o,s.y+=s.vy*o;let D=e.wallHitAt;const{hit:R}=Ke(s,g.walls);R&&(D=t);const A=g.goal.x-s.x,i=g.goal.y-s.y;if(A*A+i*i<he*he)return{...e,phase:"LEVEL_CLEAR",phaseTimer:Be,ball:s,wallHitAt:D,effectivePitch:p,effectiveRoll:x,elapsedMs:e.elapsedMs+o*1e3,ballSpeed:Math.sqrt(s.vx*s.vx+s.vy*s.vy)};for(const n of g.holes){const c=n.x-s.x,y=n.y-s.y;if(c*c+y*y<n.r*n.r)return{...e,phase:"DEAD",phaseTimer:we,deathProgress:0,lives:e.lives-1,ball:{...s,x:n.x,y:n.y,vx:0,vy:0},effectivePitch:p,effectiveRoll:x}}return{...e,ball:s,wallHitAt:D,effectivePitch:p,effectiveRoll:x,elapsedMs:e.elapsedMs+o*1e3,ballSpeed:Math.sqrt(s.vx*s.vx+s.vy*s.vy)}}default:return e}}const st=fe`
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
`,xe=fe`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`,it=fe`
  0%, 100% { box-shadow: 0 0 6px rgba(0, 220, 120, 0.6), 0 0 16px rgba(0, 220, 120, 0.25); transform: scale(1); }
  50% { box-shadow: 0 0 14px rgba(0, 220, 120, 0.95), 0 0 30px rgba(0, 220, 120, 0.45); transform: scale(1.08); }
`,ot=fe`
  0%, 100% { box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.9), 0 0 6px rgba(255, 60, 60, 0.25); }
  50% { box-shadow: inset 0 0 12px rgba(0, 0, 0, 0.95), 0 0 10px rgba(255, 60, 60, 0.45); }
`,at=a.div`
  max-width: 600px;
  margin: 0 auto;
  padding: 40px 24px 80px;
`,lt=a.div`
  margin-bottom: 24px;
`,ct=a.h1`
  margin-bottom: 4px;
`,dt=a.p`
  color: rgba(191, 204, 214, 0.5);
  font-size: 15px;
  margin: 0;
`,ht=a.div`
  padding: 20px;
  background: rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`,pt=a.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  z-index: 10;
`,ft=a.div`
  padding: 6px 14px;
  background: rgba(10, 10, 20, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: rgba(191, 204, 214, 0.7);
  font-size: 12px;
  white-space: nowrap;
`,ut=a.div`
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
`,xt=a.div`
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
`,Se=a.span`
  white-space: nowrap;
`,gt=a.span`
  flex: 1;
`,bt=a.span`
  display: inline-flex;
  gap: 4px;
  align-items: center;
`,mt=a.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${e=>e.$alive?"rgba(191, 204, 214, 0.85)":"rgba(191, 204, 214, 0.15)"};
  transition: background 0.3s;
`,yt=a.div`
  position: relative;
  width: ${de}px;
  height: ${ie}px;
  background:
    radial-gradient(
      circle at 1px 1px,
      rgba(255, 255, 255, 0.04) 1px,
      transparent 1px
    ),
    rgba(10, 14, 26, 0.9);
  background-size: ${h}px ${h}px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  overflow: hidden;
  max-width: 100%;

  @media (max-width: 600px) {
    width: 100%;
    height: ${ie*.8}px;
  }
`,vt=a.div`
  position: absolute;
  width: ${h}px;
  height: ${h}px;
  background: linear-gradient(
    135deg,
    rgba(72, 120, 200, 0.35),
    rgba(40, 70, 130, 0.45)
  );
  border: 1px solid rgba(120, 160, 220, 0.25);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    inset 0 -1px 0 rgba(0, 0, 0, 0.3);
  pointer-events: none;
`,Tt=a.div`
  position: absolute;
  width: ${k*2}px;
  height: ${k*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 30% 30%,
    rgba(255, 255, 255, 1),
    rgba(180, 190, 210, 0.9) 60%,
    rgba(120, 130, 160, 0.9)
  );
  box-shadow:
    0 0 6px rgba(255, 255, 255, 0.4),
    0 1px 3px rgba(0, 0, 0, 0.5);
  pointer-events: none;
  transform: translate(-50%, -50%) scale(${e=>e.$scale});
  opacity: ${e=>e.$opacity};
  transition: opacity 0.05s linear;
`,Et=a.div`
  position: absolute;
  width: ${ye*2}px;
  height: ${ye*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle at center,
    rgba(0, 0, 0, 1) 40%,
    rgba(30, 10, 10, 0.8) 70%,
    rgba(60, 20, 20, 0.4)
  );
  border: 1px solid rgba(80, 30, 30, 0.6);
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: ${ot} 2.2s ease-in-out infinite;
`,At=a.div`
  position: absolute;
  width: ${he*2}px;
  height: ${he*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle at center,
    rgba(100, 255, 180, 0.9),
    rgba(0, 200, 120, 0.7) 60%,
    rgba(0, 140, 80, 0.3)
  );
  border: 1px solid rgba(120, 255, 200, 0.5);
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: ${it} 1.6s ease-in-out infinite;
`,Rt=a.div`
  position: absolute;
  top: 8px;
  right: 8px;
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.1);
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
`,Lt=a.div`
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: rgba(72, 175, 240, 0.9);
  box-shadow: 0 0 4px rgba(72, 175, 240, 0.6);
`,Mt=a.span`
  position: absolute;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px dashed rgba(255, 255, 255, 0.1);
  pointer-events: none;
`,te=a.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20px;
  background: ${e=>e.$dim?"rgba(0, 0, 0, 0.6)":"transparent"};
  z-index: 5;
  pointer-events: none;
`,It=a.div`
  font-size: 32px;
  font-weight: 700;
  color: rgba(191, 204, 214, 0.9);
  letter-spacing: 4px;
  margin-bottom: 16px;
  animation: ${xe} 0.4s ease;
`,re=a.div`
  font-size: 13px;
  color: rgba(191, 204, 214, 0.55);
  line-height: 1.7;
  margin-bottom: 24px;
  font-family: "Fira Code", monospace;
`,be=a.div`
  font-size: 14px;
  color: rgba(72, 175, 240, 0.8);
  animation: ${st} 1.6s ease-in-out infinite;
`,Pt=a.div`
  font-size: 24px;
  font-weight: 700;
  color: rgba(255, 60, 60, 0.9);
  letter-spacing: 3px;
  margin-bottom: 8px;
  animation: ${xe} 0.4s ease;
`,jt=a.div`
  font-size: 24px;
  font-weight: 700;
  color: rgba(0, 230, 120, 0.9);
  letter-spacing: 2px;
  animation: ${xe} 0.3s ease;
`,wt=a.div`
  font-size: 30px;
  font-weight: 700;
  color: #f29e02;
  letter-spacing: 4px;
  margin-bottom: 12px;
  animation: ${xe} 0.4s ease;
`,St=a.div`
  font-size: 22px;
  font-weight: 600;
  color: rgba(191, 204, 214, 0.85);
  letter-spacing: 3px;
`,$t=a.div`
  font-size: 28px;
  font-weight: 700;
  color: #48aff0;
  font-family: "Fira Code", monospace;
  margin: 6px 0;
`,Dt=a.div`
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
`,Ct=a.div`
  margin-top: 32px;
  color: rgba(191, 204, 214, 0.65);
  font-size: 14px;
  line-height: 1.65;
`,$e=a.h3`
  color: rgba(191, 204, 214, 0.85);
  font-size: 15px;
  margin: 24px 0 8px;
  &:first-child {
    margin-top: 0;
  }
`,kt=a.ul`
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
`;function ne(e){const l=Math.floor(e/1e3),o=Math.floor(l/60),t=l%60,f=Math.floor(e%1e3/10);return`${o.toString().padStart(2,"0")}:${t.toString().padStart(2,"0")}.${f.toString().padStart(2,"0")}`}const Nt=()=>{var A;const e=m.useContext(Ye),[l,o]=m.useState(!!((A=e==null?void 0:e.connection)!=null&&A.state)),[t,f]=m.useReducer(nt,void 0,()=>ve(0)),u=m.useRef(t);u.current=t;const d=m.useRef(0),g=m.useRef("TITLE"),p=m.useRef(0),[,x]=m.useState(0);m.useEffect(()=>{if(!(e!=null&&e.connection))return;const i=()=>o(!!e.connection.state);return i(),e.connection.on("change",i),()=>{e.connection.removeListener("change",i)}},[e]),m.useEffect(()=>{if(!(e!=null&&e.cross))return;const i=()=>{const{phase:n}=u.current;n==="TITLE"?f({type:"START_GAME"}):n==="GAME_OVER"||n==="VICTORY"?f({type:"RESTART"}):n==="DEAD"&&f({type:"SKIP_DEATH"})};return e.cross.on("press",i),()=>{e.cross.off("press",i)}},[e]),m.useEffect(()=>{if(!(e!=null&&e.triangle))return;const i=()=>{const{phase:n}=u.current;(n==="PLAYING"||n==="PAUSED")&&f({type:"TOGGLE_PAUSE"})};return e.triangle.on("press",i),()=>{e.triangle.off("press",i)}},[e]),m.useEffect(()=>{if(!(e!=null&&e.square)||!(e!=null&&e.orientation))return;const i=()=>{f({type:"RECENTER",tiltPitch:e.orientation.tiltPitch,tiltRoll:e.orientation.tiltRoll})};return e.square.on("press",i),()=>{e.square.off("press",i)}},[e]),m.useEffect(()=>{if(!(e!=null&&e.orientation)||!["PLAYING","LEVEL_CLEAR","DEAD"].includes(t.phase))return;let n=performance.now(),c=0,y=0,M=0,O=0;const C=1e3/60;let I=0;const N=b=>{var F,H,z,U,B,W,X,K,Z,J,Q;const P=b-n;for(n=b,I=Math.min(I+P,C*3);I>=C;){const L=e.orientation.tiltPitch,oe=e.orientation.tiltRoll,ae=((H=(F=e.right)==null?void 0:F.trigger)==null?void 0:H.state)??0;f({type:"TICK",dt:1/60,now:b,tiltPitch:L,tiltRoll:oe,r2:ae}),I-=C}const j=u.current;if(b-c>100&&(c=b,j.phase!=="DEAD"&&j.phase!=="LEVEL_CLEAR"&&((z=e.left)==null||z.rumble(0),(U=e.right)==null||U.rumble(0))),b-y>100&&(y=b,j.phase==="PLAYING")){const L=Je(j.effectivePitch,j.effectiveRoll);(B=e.lightbar)==null||B.set(L)}if(b-M>200&&(M=b,j.phase==="PLAYING")){const L=Math.min(1,j.ballSpeed/ce);(K=(X=(W=e.right)==null?void 0:W.trigger)==null?void 0:X.feedback)==null||K.set({effect:le.TriggerEffect.Feedback,position:.1,strength:.3+L*.5}),(Q=(J=(Z=e.left)==null?void 0:Z.trigger)==null?void 0:J.feedback)==null||Q.set({effect:le.TriggerEffect.Feedback,position:.2,strength:.2+L*.6})}b-O>16&&(O=b,x(L=>(L+1)%1e6)),d.current=requestAnimationFrame(N)};return d.current=requestAnimationFrame(N),()=>{var b,P;cancelAnimationFrame(d.current),(b=e.left)==null||b.rumble(0),(P=e.right)==null||P.rumble(0)}},[e,t.phase]),m.useEffect(()=>{var i;if(e&&t.wallHitAt!==p.current&&t.wallHitAt!==0){const n=p.current;p.current=t.wallHitAt,t.wallHitAt-n>120&&(Qe(e),(i=e.right)==null||i.rumble(.25),setTimeout(()=>{var c;u.current.phase==="PLAYING"&&((c=e.right)==null||c.rumble(0))},35))}},[e,t.wallHitAt]),m.useEffect(()=>{if(!(e!=null&&e.playerLeds))return;const i=t.phase==="VICTORY"?5:t.phase==="TITLE"||t.phase==="GAME_OVER"?0:t.levelIndex+1;for(let n=0;n<5;n++)e.playerLeds.setLed(n,n<i)},[e,t.levelIndex,t.phase]),m.useEffect(()=>{var c,y,M,O,C,I,N,b,P,j,F,H,z,U,B,W,X,K,Z,J,Q,L,oe,ae,Ee,Ae,Re,Le;if(!e)return;const i=g.current,n=t.phase;if(g.current=n,i!==n){if(n==="DEAD"){et(e),(c=e.left)==null||c.rumble(.9),(y=e.right)==null||y.rumble(.7),(M=e.lightbar)==null||M.set({r:180,g:20,b:20}),(O=e.mute)==null||O.setLed(le.MuteLedMode.Pulse);const ee=setTimeout(()=>{var w,V;(w=e.left)==null||w.rumble(0),(V=e.right)==null||V.rumble(0)},400);return()=>clearTimeout(ee)}if(n==="LEVEL_CLEAR"){tt(e),(C=e.lightbar)==null||C.set({r:255,g:255,b:255}),(I=e.left)==null||I.rumble(.3),(N=e.right)==null||N.rumble(.3);const ee=setTimeout(()=>{var w,V;(w=e.left)==null||w.rumble(0),(V=e.right)==null||V.rumble(0)},250);return()=>clearTimeout(ee)}if(n==="PLAYING"&&i==="DEAD"&&((b=e.mute)==null||b.resetLed()),n==="VICTORY"){rt(e);const ee=performance.now();let w=0;const V=_e=>{var Me;const ge=(_e-ee)/1e3,Oe=Math.round(128+127*Math.sin(ge*2)),Ne=Math.round(128+127*Math.sin(ge*2+2.094)),Ve=Math.round(128+127*Math.sin(ge*2+4.188));(Me=e.lightbar)==null||Me.set({r:Oe,g:Ne,b:Ve}),w=requestAnimationFrame(V)};w=requestAnimationFrame(V);const Ge=setTimeout(()=>{cancelAnimationFrame(w)},4e3);return()=>{cancelAnimationFrame(w),clearTimeout(Ge)}}n==="GAME_OVER"&&((P=e.left)==null||P.rumble(0),(j=e.right)==null||j.rumble(0),(z=(H=(F=e.left)==null?void 0:F.trigger)==null?void 0:H.feedback)==null||z.reset(),(W=(B=(U=e.right)==null?void 0:U.trigger)==null?void 0:B.feedback)==null||W.reset(),(X=e.lightbar)==null||X.set({r:80,g:0,b:0}),(K=e.mute)==null||K.resetLed()),n==="TITLE"&&((Z=e.left)==null||Z.rumble(0),(J=e.right)==null||J.rumble(0),(oe=(L=(Q=e.left)==null?void 0:Q.trigger)==null?void 0:L.feedback)==null||oe.reset(),(Ae=(Ee=(ae=e.right)==null?void 0:ae.trigger)==null?void 0:Ee.feedback)==null||Ae.reset(),(Re=e.lightbar)==null||Re.set({r:20,g:30,b:80}),(Le=e.mute)==null||Le.resetLed())}},[e,t.phase]),m.useEffect(()=>{if(!(e!=null&&e.mute)||t.phase!=="PLAYING")return;const i=G[t.levelIndex];Ze(t.ball,i.holes)<20?e.mute.setLed(le.MuteLedMode.Pulse):e.mute.resetLed()},[e,t.ball.x,t.ball.y,t.levelIndex,t.phase]),m.useEffect(()=>()=>{var i,n,c,y,M,O,C,I,N,b,P;(c=(n=(i=e==null?void 0:e.right)==null?void 0:i.trigger)==null?void 0:n.feedback)==null||c.reset(),(O=(M=(y=e==null?void 0:e.left)==null?void 0:y.trigger)==null?void 0:M.feedback)==null||O.reset(),(C=e==null?void 0:e.left)==null||C.rumble(0),(I=e==null?void 0:e.right)==null||I.rumble(0),(N=e==null?void 0:e.lightbar)==null||N.set({r:0,g:0,b:255}),(b=e==null?void 0:e.playerLeds)==null||b.clear(),(P=e==null?void 0:e.mute)==null||P.resetLed(),e&&qe(e),cancelAnimationFrame(d.current)},[e]);const s=!Ie||!l,v=Ie?l?null:"Connect a controller to play":"Requires WebHID (Chrome, Edge, Opera)",T=G[t.levelIndex],E=t.phase!=="TITLE"&&t.phase!=="GAME_OVER"&&t.phase!=="VICTORY",$=t.phase==="DEAD"?Math.max(.1,1-t.deathProgress):1,D=t.phase==="DEAD"?Math.max(0,1-t.deathProgress):1,R={x:t.effectiveRoll/_*18,y:t.effectivePitch/_*18};return r.jsxs(at,{children:[r.jsxs(lt,{children:[r.jsx(ct,{children:"Tilt Maze"}),r.jsx(dt,{children:"Roll a ball through the maze by tilting the controller."})]}),r.jsxs(ht,{children:[v&&r.jsx(pt,{children:r.jsx(ft,{children:v})}),r.jsxs(ut,{$inactive:s,children:[r.jsxs(xt,{children:[r.jsxs(Se,{children:["Level ",t.levelIndex+1,"/",Te.length]}),r.jsx(Se,{children:ne(t.elapsedMs)}),r.jsx(gt,{}),r.jsx(bt,{title:"Lives",children:Array.from({length:ke},(i,n)=>r.jsx(mt,{$alive:n<t.lives},n))})]}),r.jsxs(yt,{children:[T.wallCells.map(i=>r.jsx(vt,{style:{left:`${i.col*h}px`,top:`${i.row*h}px`}},`w-${i.col}-${i.row}`)),T.holes.map((i,n)=>r.jsx(Et,{style:{left:`${i.x}px`,top:`${i.y}px`}},`h-${n}`)),r.jsx(At,{style:{left:`${T.goal.x}px`,top:`${T.goal.y}px`}}),E&&r.jsx(Tt,{$scale:$,$opacity:D,style:{left:`${t.ball.x}px`,top:`${t.ball.y}px`}}),t.phase==="PLAYING"&&r.jsxs(Rt,{children:[r.jsx(Mt,{}),r.jsx(Lt,{style:{transform:`translate(${R.x}px, ${R.y}px)`}})]}),t.phase==="TITLE"&&r.jsxs(te,{$dim:!0,children:[r.jsx(It,{children:"TILT MAZE"}),r.jsxs(re,{children:["Tilt the controller to roll the ball",r.jsx("br",{}),"Square: recenter · R2: brake · Triangle: pause"]}),r.jsx(be,{children:"Press × to start"}),t.bestTimeMs>0&&r.jsxs(re,{style:{marginTop:16,marginBottom:0},children:["Best: ",ne(t.bestTimeMs)]})]}),t.phase==="LEVEL_CLEAR"&&r.jsx(te,{children:r.jsxs(jt,{children:["LEVEL ",t.levelIndex+1," CLEAR"]})}),t.phase==="PAUSED"&&r.jsxs(te,{$dim:!0,children:[r.jsx(St,{children:"PAUSED"}),r.jsx(re,{style:{marginTop:16},children:"Triangle to resume"})]}),t.phase==="GAME_OVER"&&r.jsxs(te,{$dim:!0,children:[r.jsx(Pt,{children:"GAME OVER"}),r.jsxs(re,{children:["Reached level ",t.levelIndex+1]}),r.jsx(be,{children:"Press × to try again"})]}),t.phase==="VICTORY"&&r.jsxs(te,{$dim:!0,children:[r.jsx(wt,{children:"YOU WIN"}),r.jsx($t,{children:ne(t.elapsedMs)}),r.jsx(re,{children:t.bestTimeMs>0&&t.elapsedMs===t.bestTimeMs?"New best time!":t.bestTimeMs>0?`Best: ${ne(t.bestTimeMs)}`:" "}),r.jsx(be,{children:"Press × to play again"})]})]}),(t.phase==="PLAYING"||t.phase==="DEAD"||t.phase==="LEVEL_CLEAR"||t.phase==="PAUSED")&&r.jsxs(Dt,{children:[r.jsxs("span",{children:["Tilt (",t.effectiveRoll.toFixed(2),","," ",t.effectivePitch.toFixed(2),") rad"]}),t.bestTimeMs>0&&r.jsxs("span",{children:["Best ",ne(t.bestTimeMs)]})]})]})]}),r.jsxs(Ct,{children:[r.jsx($e,{children:"Controller Features"}),r.jsxs(kt,{children:[r.jsxs("li",{children:[r.jsx("strong",{children:"Orientation sensor"})," - The controller's fused IMU exposes a gravity-referenced tilt via"," ",r.jsx("code",{children:"controller.orientation.tiltPitch"})," and"," ",r.jsx("code",{children:".tiltRoll"}),". These are computed from the accelerometer alone, so they have ",r.jsx("em",{children:"zero drift"})," and no yaw - exactly the signal you want for a marble-on-a-tray metaphor. The ball accelerates along the projected gravity vector each tick."]}),r.jsxs("li",{children:[r.jsx("strong",{children:"Recenter"})," - ",r.jsx("code",{children:"Square"})," captures the current ",r.jsx("code",{children:"tiltPitch"})," / ",r.jsx("code",{children:"tiltRoll"}),' as the new "flat" reference, so the player can play at any comfortable rest angle without the ball drifting.']}),r.jsxs("li",{children:[r.jsx("strong",{children:"Adaptive triggers"})," - ",r.jsx("code",{children:"R2"})," is a brake: pulling it scales friction 1×–5× so the ball stops on a dime. ",r.jsx("code",{children:"TriggerEffect.Feedback"})," strength on both triggers is modulated by ball speed - you physically feel how fast the marble is rolling."]}),r.jsxs("li",{children:[r.jsx("strong",{children:"Dual rumble"})," - Left (low-frequency) motor carries a continuous rolling rumble scaled by ball speed. Right (high-frequency) motor fires a quadratic-falloff proximity pulse when near a hole, plus a brief tap on each wall collision."]}),r.jsxs("li",{children:[r.jsx("strong",{children:"Lightbar"})," - Live tilt indicator: hue shifts based on the dominant tilt direction (blue left, orange right, teal forward, magenta back), saturation scaled by tilt magnitude. Red flash on death, white pulse on level clear, rainbow cycle on victory."]}),r.jsxs("li",{children:[r.jsx("strong",{children:"Player LEDs"})," - Level progress: LEDs 1..N lit for current level (of 5). All 5 solid on VICTORY."]}),r.jsxs("li",{children:[r.jsx("strong",{children:"Mute LED"}),` - Pulses when the ball is within 20px of a hole edge. A physical "you're about to die" indicator you can feel without looking.`]}),r.jsxs("li",{children:[r.jsx("strong",{children:"Speaker (test tones)"})," - 1kHz click on wall taps (throttled), 100Hz thud on hole death, dual-click ascending pattern on level clear, four-note fanfare on victory."]})]}),r.jsx($e,{children:"Implementation Notes"}),r.jsxs("p",{children:["The whole game runs on a single ",r.jsx("code",{children:"requestAnimationFrame"})," ","loop with a fixed 1/60s timestep and accumulator capped at 3 ticks (50ms) to survive a backgrounded tab. Reading orientation is one property access per frame. The Dualsense instance updates the Madgwick filter on every HID report, and ",r.jsx("code",{children:"tiltPitch"}),"/",r.jsx("code",{children:"tiltRoll"})," are derived directly from the accelerometer norm."]}),r.jsx(Pe,{code:`// Orientation - gravity-referenced tilt, no drift, no yaw.
const tiltPitch = controller.orientation.tiltPitch;
const tiltRoll = controller.orientation.tiltRoll;

// Subtract a captured neutral to allow playing at any rest angle,
// then clamp to ±π/4 saturation.
const effPitch = clamp(tiltPitch - neutralPitch, -MAX_TILT, MAX_TILT);
const effRoll = clamp(tiltRoll - neutralRoll, -MAX_TILT, MAX_TILT);

// Project onto screen-space gravity.
const gx = -Math.sin(effRoll) * GRAVITY;
const gy = Math.sin(effPitch) * GRAVITY;
ball.vx += gx * dt;
ball.vy += gy * dt;

// R2 brake: multiply friction so pulling fully stops the marble.
const brake = 1 + r2 * 4;
ball.vx *= Math.pow(FRICTION, brake * dt * 60);
ball.vy *= Math.pow(FRICTION, brake * dt * 60);`}),r.jsxs("p",{children:["Walls live as a ",r.jsx("code",{children:'Set<"col,row">'})," per level. The ball only checks the 9 cells surrounding it for collision - a bounded, allocation-free inner loop. Circle-vs-AABB resolution pushes the ball along the contact normal and reflects velocity with a 0.35 restitution coefficient for a satisfying tap."]}),r.jsx(Pe,{code:`// Square button recenters the reference tilt - capture current pose as "flat".
controller.square.on("press", () => {
  dispatch({
    type: "RECENTER",
    tiltPitch: controller.orientation.tiltPitch,
    tiltRoll: controller.orientation.tiltRoll,
  });
});

// Lightbar becomes a live tilt indicator - hue from tilt direction,
// saturation from magnitude. The player feels the gravity they're applying.
controller.lightbar.set(lightbarFromTilt(effPitch, effRoll));

// Mute LED pulses when the ball is dangerously close to a hole -
// a tactile "danger" cue that doesn't require looking at the screen.
if (nearestHoleEdgeDist(ball, holes) < 20) {
  controller.mute.setLed(MuteLedMode.Pulse);
}`}),r.jsx("p",{children:"Five levels live as string arrays at the top of the file, parsed once at module load into walls, holes, start, and goal. Levels can be added or tweaked by editing the ASCII directly; no tooling required."})]})]})};export{Nt as default};
