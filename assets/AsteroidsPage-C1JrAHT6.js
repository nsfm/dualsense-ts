import{a as b,C as Ue,d as le,j as s,b as c,h as Se,g as pe,_ as ye}from"./index-CdZC0n4g.js";import{C as Re}from"./CodeBlock-VMGC-fhH.js";import{s as He,p as ve,t as Ne,r as Oe,c as xe}from"./tones-XrapPnfT.js";const Y=552,W=400,Be=1200,qe=.92,ue=400,Ke=12,Pe=.15,Xe=.25,me=.5,ce=600,De=1,Ze=3,Je=150,Qe=24,et=500,tt=[-Math.PI/5,-Math.PI/7.5,-Math.PI/15,0,Math.PI/15,Math.PI/7.5,Math.PI/5],ke=2,st=1.5,rt=2,Ee={large:{radius:35,speedMin:30,speedMax:80,points:20},medium:{radius:20,speedMin:50,speedMax:120,points:50},small:{radius:10,speedMin:80,speedMax:160,points:100}},We=5,it=3,Ve=5;function de(e,f,n){const t=n-f;let o=e;for(;o<f;)o+=t;for(;o>=n;)o-=t;return o}function nt(){const e=7+Math.floor(Math.random()*4),f=[];for(let n=0;n<e;n++){const t=n/e*Math.PI*2,o=.7+Math.random()*.3,d=50+Math.cos(t)*o*50,h=50+Math.sin(t)*o*50;f.push(`${d.toFixed(1)}% ${h.toFixed(1)}%`)}return`polygon(${f.join(", ")})`}function be(e,f,n,t,o,d){const h=Ee[t];let A,m;if(o!==void 0&&d!==void 0)A=o,m=d;else{const _=h.speedMin+Math.random()*(h.speedMax-h.speedMin),y=Math.random()*Math.PI*2;A=Math.cos(y)*_,m=Math.sin(y)*_}return{id:e,x:f,y:n,vx:A,vy:m,size:t,radius:h.radius,rotation:Math.random()*360,rotationSpeed:(Math.random()-.5)*60,shape:nt()}}function $e(e,f,n,t="large"){let o=0,d=0,h=0;for(;h<8;){const N=Math.floor(Math.random()*4);N===0?(o=Math.random()*Y,d=-20):N===1?(o=Y+20,d=Math.random()*W):N===2?(o=Math.random()*Y,d=W+20):(o=-20,d=Math.random()*W);const O=o-f,D=d-n;if(O*O+D*D>22500)break;h++}const A=Y/2-o,m=W/2-d,y=Math.atan2(m,A)+(Math.random()-.5)*(Math.PI/2),L=Ee[t],S=L.speedMin+Math.random()*(L.speedMax-L.speedMin);return be(e,o,d,t,Math.cos(y)*S,Math.sin(y)*S)}function _e(e,f,n,t){const o=Math.min(3+e,12),d=Math.floor(Math.max(0,e-3)/2),h=[];let A=t;for(let m=0;m<o;m++)h.push($e(A++,f,n,"large"));for(let m=0;m<d;m++)h.push($e(A++,f,n,"medium"));return{asteroids:h,nextId:A}}function at(e){return e>=5?{r:0,g:150,b:30}:e===4?{r:80,g:180,b:0}:e===3?{r:200,g:200,b:0}:e===2?{r:220,g:100,b:0}:{r:255,g:20,b:20}}function Ce(e,f,n,t){const o=[];let d=e;for(let h=0;h<t;h++){const A=Math.random()*Math.PI*2,m=100+Math.random()*150,_=.25+Math.random()*.2;o.push({id:d++,x:f,y:n,vx:Math.cos(A)*m,vy:Math.sin(A)*m,ttl:_,life:_})}return{particles:o,nextId:d}}function ot(e,f){if(e.size==="small")return[];const n=e.size==="large"?"medium":"small",t=Math.sqrt(e.vx*e.vx+e.vy*e.vy),o=Math.atan2(e.vy,e.vx),d=Math.PI/4+Math.random()*(Math.PI/4),h=t*(1.2+Math.random()*.3),A=o+d,m=o-d;return[be(f,e.x,e.y,n,Math.cos(A)*h,Math.sin(A)*h),be(f+1,e.x,e.y,n,Math.cos(m)*h,Math.sin(m)*h)]}function lt(e){ve(e,[Ne(25)])}function ct(e){ve(e,[Ne(60),Oe(30),xe(20)])}function dt(e){ve(e,[xe(40),Oe(20),xe(40)])}function ge(){return{x:Y/2,y:W/2,vx:0,vy:0,angle:-Math.PI/2,invulnerable:0}}function Ae(e){return{phase:"TITLE",prevPhase:"TITLE",ship:ge(),bullets:[],asteroids:[],particles:[],score:0,highScore:e,lives:We,wave:1,spreadAmmo:it,lastFireAt:0,lastSpreadAt:0,phaseTimer:0,destroyed:0,nextId:1,fireFlashAt:0,destroyFlashAt:0,prevL2:0}}function ht(e,f){switch(f.type){case"START_GAME":{const n=ge(),t=_e(1,n.x,n.y,1);return{...Ae(e.highScore),phase:"PLAYING",ship:n,asteroids:t.asteroids,nextId:t.nextId}}case"RESTART":return{...Ae(Math.max(e.highScore,e.score)),phase:"TITLE"};case"TOGGLE_PAUSE":return e.phase==="PLAYING"?{...e,phase:"PAUSED",prevPhase:"PLAYING"}:e.phase==="PAUSED"?{...e,phase:e.prevPhase,prevPhase:"PLAYING"}:e;case"SKIP_DEATH":return e.phase!=="DEAD"?e:e.lives<=0?{...e,phase:"GAME_OVER",highScore:Math.max(e.highScore,e.score),phaseTimer:0}:{...e,phase:"PLAYING",phaseTimer:0,ship:{...ge(),invulnerable:ke}};case"TICK":{if(e.phase==="TITLE"||e.phase==="GAME_OVER"||e.phase==="PAUSED")return e;const{dt:n,now:t,moveAngle:o,moveMag:d,aimAngle:h,aimMag:A,r2:m,l2:_}=f;let y=e.nextId;if(e.phase==="WAVE_CLEAR"&&e.phaseTimer-n<=0){const l=e.wave+1,x=_e(l,e.ship.x,e.ship.y,y);return{...e,phase:"PLAYING",wave:l,asteroids:x.asteroids,nextId:x.nextId,phaseTimer:0,spreadAmmo:Math.min(Ve,e.spreadAmmo+1)}}if(e.phase==="DEAD"&&e.phaseTimer-n<=0)return e.lives<=0?{...e,phase:"GAME_OVER",highScore:Math.max(e.highScore,e.score),phaseTimer:0}:{...e,phase:"PLAYING",phaseTimer:0,ship:{...ge(),invulnerable:ke}};let{vx:L,vy:S,angle:N,invulnerable:O}=e.ship,{x:D,y:V}=e.ship;if(e.phase==="PLAYING"){if(d>0){const x=d*Be*n;L+=Math.cos(o)*x,S+=Math.sin(o)*x}const r=Math.pow(qe,n*60);L*=r,S*=r;const l=Math.sqrt(L*L+S*S);l>ue&&(L=L/l*ue,S=S/l*ue),D=de(D+L*n,0,Y),V=de(V+S*n,0,W),A>0&&(N=h),O=Math.max(0,O-n)}let C=[];for(const r of e.bullets){const l=r.ttl-n;if(l<=0)continue;const x=r.x+r.vx*n,j=r.y+r.vy*n;x<0||x>Y||j<0||j>W||C.push({...r,x,y:j,ttl:l})}let K=e.fireFlashAt,i=e.lastFireAt,a=e.spreadAmmo,M=e.lastSpreadAt;if(e.phase==="PLAYING"){if(m>me&&t-e.lastFireAt>Je&&C.length<Qe){const r=N;C.push({id:y++,x:D+Math.cos(r)*18,y:V+Math.sin(r)*18,vx:Math.cos(r)*ce,vy:Math.sin(r)*ce,ttl:De}),i=t,K=t}if(e.prevL2<me&&_>=me&&a>0&&t-e.lastSpreadAt>=et){for(const r of tt){const l=N+r;C.push({id:y++,x:D+Math.cos(l)*18,y:V+Math.sin(l)*18,vx:Math.cos(l)*ce,vy:Math.sin(l)*ce,ttl:De})}a-=1,M=t,K=t}}let u=e.asteroids.map(r=>({...r,x:de(r.x+r.vx*n,-r.radius,Y+r.radius),y:de(r.y+r.vy*n,-r.radius,W+r.radius),rotation:r.rotation+r.rotationSpeed*n}));const v=[];for(const r of e.particles){const l=r.ttl-n;l<=0||v.push({...r,x:r.x+r.vx*n,y:r.y+r.vy*n,vx:r.vx*.95,vy:r.vy*.95,ttl:l})}let E=e.score,R=e.destroyed,T=e.destroyFlashAt;const P=new Set,I=new Set,$=[];for(const r of C)if(!I.has(r.id))for(const l of u){if(P.has(l.id))continue;const x=l.x-r.x,j=l.y-r.y,G=l.radius+Ze;if(x*x+j*j<G*G){I.add(r.id),P.add(l.id),E+=Ee[l.size].points,R+=1,T=t;const U=ot(l,y);y+=U.length,$.push(...U);const H=Ce(y,l.x,l.y,6);y=H.nextId,v.push(...H.particles);break}}I.size>0&&(C=C.filter(r=>!I.has(r.id))),P.size>0&&(u=u.filter(r=>!P.has(r.id))),$.length>0&&(u=[...u,...$]);let p=e.phase,F=e.lives,g=e.phaseTimer;if(p==="DEAD"&&(g-=n),p==="WAVE_CLEAR"&&(g-=n),p==="PLAYING"&&O<=0)for(const r of u){const l=r.x-D,x=r.y-V,j=r.radius+Ke;if(l*l+x*x<j*j){p="DEAD",g=st,F=Math.max(0,F-1);const G=Ce(y,D,V,10);y=G.nextId,v.push(...G.particles);break}}return p==="PLAYING"&&u.length===0&&(p="WAVE_CLEAR",g=rt,E+=200*e.wave),{...e,phase:p,phaseTimer:g,lives:F,ship:{x:D,y:V,vx:L,vy:S,angle:N,invulnerable:O},bullets:C,asteroids:u,particles:v,score:E,destroyed:R,nextId:y,lastFireAt:i,lastSpreadAt:M,spreadAmmo:a,fireFlashAt:K,destroyFlashAt:T,prevL2:_}}default:return e}}const pt=ye`
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
`,Me=ye`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`,gt=ye`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
`,ft=c.div`
  max-width: 600px;
  margin: 0 auto;
  padding: 40px 24px 80px;
`,ut=c.div`
  margin-bottom: 24px;
`,mt=c.h1`
  margin-bottom: 4px;
`,xt=c.p`
  color: rgba(191, 204, 214, 0.5);
  font-size: 15px;
  margin: 0;
`,bt=c.div`
  padding: 20px;
  background: rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`,At=c.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  z-index: 10;
`,yt=c.div`
  padding: 6px 14px;
  background: rgba(10, 10, 20, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: rgba(191, 204, 214, 0.7);
  font-size: 12px;
  white-space: nowrap;
`,vt=c.div`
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
`,Et=c.div`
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
`,Fe=c.span`
  white-space: nowrap;
`,Mt=c.span`
  flex: 1;
`,Lt=c.span`
  display: inline-flex;
  gap: 4px;
  align-items: center;
`,Tt=c.span`
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-bottom: 9px solid
    ${e=>e.$alive?"rgba(191, 204, 214, 0.85)":"rgba(191, 204, 214, 0.15)"};
  transition: border-bottom-color 0.3s;
`,It=c.span`
  display: inline-flex;
  gap: 4px;
  align-items: center;
`,jt=c.span`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${e=>e.$active?"rgba(242, 158, 2, 0.85)":"rgba(255, 255, 255, 0.1)"};
  transition: background 0.2s;
`,wt=c.div`
  position: relative;
  width: ${Y}px;
  height: ${W}px;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  overflow: hidden;
  max-width: 100%;

  @media (max-width: 600px) {
    width: 100%;
    height: ${W*.8}px;
  }
`,St=c.div`
  position: absolute;
  width: 18px;
  height: 20px;
  left: 0;
  top: 0;
  pointer-events: none;
  opacity: ${e=>e.$blink?.35:1};
  transition: opacity 0.05s linear;

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    clip-path: polygon(100% 50%, 0% 0%, 25% 50%, 0% 100%);
    background: rgba(191, 204, 214, 0.18);
    border: 0;
  }

  &::after {
    content: "";
    position: absolute;
    inset: 0;
    clip-path: polygon(
      100% 50%,
      0% 0%,
      25% 50%,
      0% 100%,
      100% 50%,
      96% 50%,
      22% 8%,
      22% 92%,
      96% 50%
    );
    background: rgba(72, 175, 240, 0.9);
  }

  ${e=>e.$thrusting&&pe`
      filter: drop-shadow(0 0 4px rgba(72, 175, 240, 0.35));
    `}
`,Rt=c.div`
  position: absolute;
  width: 8px;
  height: 6px;
  background: rgba(255, 160, 40, 0.8);
  clip-path: polygon(0% 50%, 100% 0%, 75% 50%, 100% 100%);
  pointer-events: none;
  filter: drop-shadow(0 0 3px rgba(255, 120, 20, 0.6));
`,Pt=c.div`
  position: absolute;
  pointer-events: none;
  border-radius: 0;

  ${e=>e.$size==="large"&&pe`
      width: 70px;
      height: 70px;
    `}
  ${e=>e.$size==="medium"&&pe`
      width: 40px;
      height: 40px;
    `}
  ${e=>e.$size==="small"&&pe`
      width: 20px;
      height: 20px;
    `}

  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background: rgba(191, 204, 214, 0.06);
  }

  &::after {
    content: "";
    position: absolute;
    inset: 1px;
    background: rgba(0, 0, 0, 0.85);
  }
`,Dt=c.div`
  position: absolute;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(72, 175, 240, 0.95);
  box-shadow: 0 0 5px rgba(72, 175, 240, 0.6);
  pointer-events: none;
  transform: translate(-50%, -50%);
`,kt=c.div`
  position: absolute;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgba(255, 180, 60, 0.9);
  pointer-events: none;
  transform: translate(-50%, -50%);
`,he=c.div`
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
`,$t=c.div`
  font-size: 32px;
  font-weight: 700;
  color: rgba(191, 204, 214, 0.9);
  letter-spacing: 4px;
  margin-bottom: 16px;
  animation: ${Me} 0.4s ease;
`,ie=c.div`
  font-size: 13px;
  color: rgba(191, 204, 214, 0.55);
  line-height: 1.7;
  margin-bottom: 24px;
  font-family: "Fira Code", monospace;
`,Ge=c.div`
  font-size: 14px;
  color: rgba(72, 175, 240, 0.8);
  animation: ${pt} 1.6s ease-in-out infinite;
`,_t=c.div`
  font-size: 36px;
  font-weight: 700;
  color: #f29e02;
  font-family: "Fira Code", monospace;
  margin: 8px 0;
`,Ct=c.div`
  font-size: 24px;
  font-weight: 700;
  color: rgba(255, 60, 60, 0.9);
  letter-spacing: 3px;
  margin-bottom: 8px;
  animation: ${Me} 0.4s ease;
`,Ft=c.div`
  font-size: 24px;
  font-weight: 700;
  color: rgba(0, 230, 120, 0.9);
  letter-spacing: 2px;
  animation: ${Me} 0.3s ease, ${gt} 1s ease infinite;
`,Gt=c.div`
  font-size: 22px;
  font-weight: 600;
  color: rgba(191, 204, 214, 0.85);
  letter-spacing: 3px;
`,zt=c.div`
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
`,Nt=c.div`
  margin-top: 32px;
  color: rgba(191, 204, 214, 0.65);
  font-size: 14px;
  line-height: 1.65;
`,ze=c.h3`
  color: rgba(191, 204, 214, 0.85);
  font-size: 15px;
  margin: 24px 0 8px;
  &:first-child {
    margin-top: 0;
  }
`,Ot=c.ul`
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
`,Ut=()=>{var K;const e=b.useContext(Ue),[f,n]=b.useState(!!((K=e==null?void 0:e.connection)!=null&&K.state)),[t,o]=b.useReducer(ht,void 0,()=>Ae(0)),d=b.useRef(t);d.current=t;const h=b.useRef(0),A=b.useRef("TITLE"),m=b.useRef(0),[,_]=b.useState(0);b.useEffect(()=>{if(!(e!=null&&e.connection))return;const i=()=>n(!!e.connection.state);return i(),e.connection.on("change",i),()=>{e.connection.removeListener("change",i)}},[e]),b.useEffect(()=>{var v,E;const i=(v=e==null?void 0:e.left)==null?void 0:v.analog,a=(E=e==null?void 0:e.right)==null?void 0:E.analog;if(!i||!a)return;const M=i.deadzone,u=a.deadzone;return i.deadzone=Pe,a.deadzone=Xe,()=>{i.deadzone=M,a.deadzone=u}},[e]),b.useEffect(()=>{if(!(e!=null&&e.cross))return;const i=()=>{const{phase:a}=d.current;a==="TITLE"?o({type:"START_GAME"}):a==="GAME_OVER"?o({type:"RESTART"}):a==="DEAD"&&o({type:"SKIP_DEATH"})};return e.cross.on("press",i),()=>{e.cross.off("press",i)}},[e]),b.useEffect(()=>{if(!(e!=null&&e.triangle))return;const i=()=>{const{phase:a}=d.current;(a==="PLAYING"||a==="PAUSED")&&o({type:"TOGGLE_PAUSE"})};return e.triangle.on("press",i),()=>{e.triangle.off("press",i)}},[e]),b.useEffect(()=>{if(!e||!["PLAYING","WAVE_CLEAR","DEAD"].includes(t.phase))return;let a=performance.now(),M=0,u=0,v=0,E=0,R=0,T=!0;const P=1e3/60;let I=0;const $=p=>{var r,l,x,j,G,U,H,X,Z,J,Q,ee,te,se,B,z,q,Le,Te,Ie,je,we;const F=p-a;for(a=p,I=Math.min(I+F,P*3);I>=P;){const w=(r=e.left)==null?void 0:r.analog,k=(l=e.right)==null?void 0:l.analog,fe=(w==null?void 0:w.magnitude)??0,re=-((w==null?void 0:w.angle)??0),ne=(k==null?void 0:k.magnitude)??0,ae=-((k==null?void 0:k.angle)??0),oe=((j=(x=e.right)==null?void 0:x.trigger)==null?void 0:j.state)??0,Ye=((U=(G=e.left)==null?void 0:G.trigger)==null?void 0:U.state)??0;o({type:"TICK",dt:1/60,now:p,moveAngle:re,moveMag:fe,aimAngle:ae,aimMag:ne,r2:oe,l2:Ye}),I-=P}const g=d.current;if(p-M>100)if(M=p,g.phase==="PLAYING"){let w=1/0;for(const re of g.asteroids){const ne=re.x-g.ship.x,ae=re.y-g.ship.y,oe=Math.sqrt(ne*ne+ae*ae)-re.radius;oe<w&&(w=oe)}const k=Math.max(0,Math.min(1,1-w/70)),fe=k*k*.45;(H=e.right)==null||H.rumble(fe)}else g.phase==="DEAD"?(X=e.right)==null||X.rumble(0):(Z=e.right)==null||Z.rumble(0);if(p-u>100)if(u=p,g.phase==="PLAYING"||g.phase==="DEAD"){const w=at(g.lives);if(g.lives<=1&&g.lives>0&&g.phase==="PLAYING")p-R>300&&(R=p,T=!T),(J=e.lightbar)==null||J.set(T?w:{r:20,g:0,b:0});else if(g.ship.invulnerable>0&&g.phase==="PLAYING"){const k=.5+Math.sin(p/80)*.5;(Q=e.lightbar)==null||Q.set({r:Math.round(120+k*80),g:Math.round(120+k*80),b:Math.round(180+k*60)})}else(ee=e.lightbar)==null||ee.set(w)}else g.phase==="WAVE_CLEAR"&&((te=e.lightbar)==null||te.set({r:255,g:255,b:255}));p-v>200&&(v=p,g.phase==="PLAYING"&&((z=(B=(se=e.right)==null?void 0:se.trigger)==null?void 0:B.feedback)==null||z.set({effect:le.TriggerEffect.Weapon,start:.15,end:.45,strength:.7}),g.spreadAmmo>0?(Te=(Le=(q=e.left)==null?void 0:q.trigger)==null?void 0:Le.feedback)==null||Te.set({effect:le.TriggerEffect.Weapon,start:.2,end:.5,strength:.9}):(we=(je=(Ie=e.left)==null?void 0:Ie.trigger)==null?void 0:je.feedback)==null||we.reset())),p-E>16&&(E=p,m.current++,_(w=>(w+1)%1e6)),h.current=requestAnimationFrame($)};return h.current=requestAnimationFrame($),()=>{var p,F;cancelAnimationFrame(h.current),(p=e.left)==null||p.rumble(0),(F=e.right)==null||F.rumble(0)}},[e,t.phase]),b.useEffect(()=>{if(e!=null&&e.playerLeds)for(let i=0;i<5;i++)e.playerLeds.setLed(i,i<t.lives)},[e,t.lives]),b.useEffect(()=>{var M,u,v,E,R,T,P,I,$,p,F,g,r,l,x,j,G,U,H,X,Z,J,Q,ee,te,se;if(!e)return;const i=A.current,a=t.phase;if(A.current=a,i!==a){if(a==="DEAD"){(M=e.left)==null||M.rumble(1),(u=e.right)==null||u.rumble(.6),(v=e.mute)==null||v.setLed(le.MuteLedMode.Pulse),ct(e);const B=setTimeout(()=>{var z,q;(z=e.left)==null||z.rumble(0),(q=e.right)==null||q.rumble(0)},300);return()=>{clearTimeout(B)}}if(a==="WAVE_CLEAR"){dt(e),(E=e.right)==null||E.rumble(.35),(R=e.left)==null||R.rumble(.35);const B=setTimeout(()=>{var z,q;(z=e.left)==null||z.rumble(0),(q=e.right)==null||q.rumble(0)},250);return()=>clearTimeout(B)}if(a==="PLAYING"&&i==="DEAD"){(T=e.mute)==null||T.setLed(le.MuteLedMode.On);const B=setTimeout(()=>{var z;return(z=e.mute)==null?void 0:z.resetLed()},2e3);return()=>clearTimeout(B)}a==="GAME_OVER"&&((P=e.left)==null||P.rumble(0),(I=e.right)==null||I.rumble(0),(F=(p=($=e.right)==null?void 0:$.trigger)==null?void 0:p.feedback)==null||F.reset(),(l=(r=(g=e.left)==null?void 0:g.trigger)==null?void 0:r.feedback)==null||l.reset(),(x=e.lightbar)==null||x.set({r:80,g:0,b:0}),(j=e.mute)==null||j.resetLed()),a==="TITLE"&&((G=e.left)==null||G.rumble(0),(U=e.right)==null||U.rumble(0),(Z=(X=(H=e.right)==null?void 0:H.trigger)==null?void 0:X.feedback)==null||Z.reset(),(ee=(Q=(J=e.left)==null?void 0:J.trigger)==null?void 0:Q.feedback)==null||ee.reset(),(te=e.lightbar)==null||te.set({r:0,g:30,b:80}),(se=e.mute)==null||se.resetLed())}},[e,t.phase]);const y=b.useRef(0),L=b.useRef(0);b.useEffect(()=>{e&&(t.fireFlashAt!==y.current&&t.fireFlashAt!==0&&(y.current,y.current=t.fireFlashAt),t.destroyFlashAt!==L.current&&t.destroyFlashAt!==0&&(L.current=t.destroyFlashAt,lt(e)))},[e,t.fireFlashAt,t.destroyFlashAt,t.phase]);const S=b.useRef(0);b.useEffect(()=>{e&&t.lastSpreadAt!==S.current&&t.lastSpreadAt!==0&&(S.current=t.lastSpreadAt)},[e,t.lastSpreadAt]),b.useEffect(()=>()=>{var i,a,M,u,v,E,R,T,P,I,$;(M=(a=(i=e==null?void 0:e.right)==null?void 0:i.trigger)==null?void 0:a.feedback)==null||M.reset(),(E=(v=(u=e==null?void 0:e.left)==null?void 0:u.trigger)==null?void 0:v.feedback)==null||E.reset(),(R=e==null?void 0:e.left)==null||R.rumble(0),(T=e==null?void 0:e.right)==null||T.rumble(0),(P=e==null?void 0:e.lightbar)==null||P.set({r:0,g:0,b:255}),(I=e==null?void 0:e.playerLeds)==null||I.clear(),($=e==null?void 0:e.mute)==null||$.resetLed(),e&&He(e),cancelAnimationFrame(h.current)},[e]);const N=!Se||!f,O=Se?f?null:"Connect a controller to play":"Requires WebHID (Chrome, Edge, Opera)",D=(()=>{var M,u,v,E,R,T;if(t.phase!=="PLAYING"||!e)return!1;const i=((v=(u=(M=e.left)==null?void 0:M.analog)==null?void 0:u.x)==null?void 0:v.state)??0,a=((T=(R=(E=e.left)==null?void 0:E.analog)==null?void 0:R.y)==null?void 0:T.state)??0;return Math.sqrt(i*i+a*a)>Pe})(),V=t.phase==="DEAD"?Math.floor(performance.now()/80)%2===0:t.ship.invulnerable>0?Math.floor(performance.now()/100)%2===0:!1,C=t.phase!=="TITLE"&&t.phase!=="GAME_OVER";return s.jsxs(ft,{children:[s.jsxs(ut,{children:[s.jsx(mt,{children:"Asteroids"}),s.jsx(xt,{children:"Twin-stick arcade shooter."})]}),s.jsxs(bt,{children:[O&&s.jsx(At,{children:s.jsx(yt,{children:O})}),s.jsxs(vt,{$inactive:N,children:[s.jsxs(Et,{children:[s.jsxs(Fe,{children:["Score ",t.score]}),s.jsxs(Fe,{children:["Wave ",t.wave]}),s.jsx(Mt,{}),s.jsx(Lt,{title:"Lives",children:Array.from({length:We},(i,a)=>s.jsx(Tt,{$alive:a<t.lives},a))}),s.jsx(It,{title:"Spread ammo",children:Array.from({length:Ve},(i,a)=>s.jsx(jt,{$active:a<t.spreadAmmo},a))})]}),s.jsxs(wt,{children:[t.asteroids.map(i=>s.jsx(Pt,{$size:i.size,style:{left:`${i.x-i.radius}px`,top:`${i.y-i.radius}px`,clipPath:i.shape,transform:`rotate(${i.rotation}deg)`}},i.id)),t.bullets.map(i=>s.jsx(Dt,{style:{left:`${i.x}px`,top:`${i.y}px`}},i.id)),t.particles.map(i=>s.jsx(kt,{style:{left:`${i.x}px`,top:`${i.y}px`,opacity:i.ttl/i.life}},i.id)),D&&C&&t.phase==="PLAYING"&&s.jsx(Rt,{style:{left:`${t.ship.x-Math.cos(t.ship.angle)*14-4}px`,top:`${t.ship.y-Math.sin(t.ship.angle)*14-3}px`,transform:`rotate(${t.ship.angle*180/Math.PI+180}deg)`}}),C&&s.jsx(St,{$thrusting:D,$blink:V,style:{left:`${t.ship.x-9}px`,top:`${t.ship.y-10}px`,transform:`rotate(${t.ship.angle}rad)`}}),t.phase==="TITLE"&&s.jsxs(he,{$dim:!0,children:[s.jsx($t,{children:"ASTEROIDS"}),s.jsxs(ie,{children:["Left stick to fly · Right stick to aim",s.jsx("br",{}),"R2: fire · L2: spread shot · Triangle: pause"]}),s.jsx(Ge,{children:"Press × to start"}),t.highScore>0&&s.jsxs(ie,{style:{marginTop:16,marginBottom:0},children:["Best: ",t.highScore]})]}),t.phase==="WAVE_CLEAR"&&s.jsxs(he,{children:[s.jsxs(Ft,{children:["WAVE ",t.wave," CLEAR"]}),s.jsxs(ie,{style:{marginTop:8},children:["+",200*t.wave," bonus"]})]}),t.phase==="PAUSED"&&s.jsxs(he,{$dim:!0,children:[s.jsx(Gt,{children:"PAUSED"}),s.jsx(ie,{style:{marginTop:16},children:"Triangle to resume"})]}),t.phase==="GAME_OVER"&&s.jsxs(he,{$dim:!0,children:[s.jsx(Ct,{children:"GAME OVER"}),s.jsx(_t,{children:t.score}),s.jsxs(ie,{children:["Wave ",t.wave," · ",t.destroyed," destroyed",t.score===t.highScore&&t.score>0&&" — new best!"]}),s.jsx(Ge,{children:"Press × to try again"})]})]}),(t.phase==="PLAYING"||t.phase==="DEAD"||t.phase==="WAVE_CLEAR"||t.phase==="PAUSED")&&s.jsxs(zt,{children:[s.jsxs("span",{children:["Destroyed ",t.destroyed]}),t.highScore>0&&s.jsxs("span",{children:["Best ",t.highScore]})]})]})]}),s.jsxs(Nt,{children:[s.jsx(ze,{children:"Controller Features"}),s.jsxs(Ot,{children:[s.jsxs("li",{children:[s.jsx("strong",{children:"Dual analog sticks"})," - Left stick controls ship movement with acceleration and friction physics. Right stick sets aim direction. Each stick is read via ",s.jsx("code",{children:".angle"})," and ",s.jsx("code",{children:".magnitude"}),", which apply the stick's configured ",s.jsx("code",{children:".deadzone"})," and rescale the live range to 0..1. Movement uses a 0.15 deadzone, aim uses 0.25 - set at mount and restored on unmount."]}),s.jsxs("li",{children:[s.jsx("strong",{children:"Adaptive triggers"})," - ",s.jsx("code",{children:"R2"})," fires the primary weapon (one bullet per 150ms while held past the click-stop). ",s.jsx("code",{children:"L2"})," fires a seven-bullet spread on each pull - the trigger uses ",s.jsx("code",{children:"TriggerEffect.Weapon"})," when spread ammo is available and resets when empty, giving you a physical sense of the remaining charges."]}),s.jsxs("li",{children:[s.jsx("strong",{children:"Face buttons"})," - ",s.jsx("code",{children:"Cross"})," to start / restart / skip death, ",s.jsx("code",{children:"Triangle"})," to pause. Discrete actions via ",s.jsx("code",{children:'.on("press", ...)'}),"."]}),s.jsxs("li",{children:[s.jsx("strong",{children:"Rumble"})," - Right (high-frequency) motor carries a proximity alert proportional to the nearest asteroid's edge distance, with a quadratic falloff over 70px so it only kicks in on near misses. Written from the rAF loop at 10Hz to stay within HID bandwidth. Both motors also fire coordinated bursts during death, wave clear, and spread shots via phase transitions."]}),s.jsxs("li",{children:[s.jsx("strong",{children:"Lightbar"})," - Maps to remaining lives: green→yellow→red. Flashes on last life, pulses white during respawn invulnerability, bright white on wave clear."]}),s.jsxs("li",{children:[s.jsx("strong",{children:"Player LEDs"})," - 5 LEDs = 5 lives. Turn off right-to-left as lives are lost. Reset on restart."]}),s.jsxs("li",{children:[s.jsx("strong",{children:"Mute LED"})," - ",s.jsx("code",{children:"MuteLedMode.Pulse"})," during death animation, ",s.jsx("code",{children:"On"})," during post-respawn invulnerability, off otherwise."]}),s.jsxs("li",{children:[s.jsx("strong",{children:"Speaker (test tones)"})," - Short 1kHz chirps on fire, 100Hz thuds on asteroid destruction, dual-tone patterns on death and wave clear via ",s.jsx("code",{children:"startTestTone"})," / ",s.jsx("code",{children:"stopTestTone"}),"."]})]}),s.jsx(ze,{children:"Implementation Notes"}),s.jsxs("p",{children:["The game runs on a consolidated ",s.jsx("code",{children:"requestAnimationFrame"})," loop using a fixed-timestep physics update (1/60s) with an accumulator capped to prevent runaway after a backgrounded tab. All rapid HID writes (rumble, lightbar, trigger effects) live in this same loop, throttled independently to avoid flooding the USB connection."]}),s.jsx(Re,{code:`// Per-stick deadzones - set once at mount, restored on unmount.
controller.left.analog.deadzone = 0.15;   // movement
controller.right.analog.deadzone = 0.25;  // aim

// .magnitude applies the deadzone and rescales to 0..1.
// .angle is atan2(y, x) in stick-space (y positive up); negate
// for screen-space math (y positive down).
const moveMag = controller.left.analog.magnitude;
const moveAngle = -controller.left.analog.angle;
const aimMag = controller.right.analog.magnitude;
const aimAngle = -controller.right.analog.angle;

// Left stick → acceleration along stick direction
if (moveMag > 0) {
  vx += Math.cos(moveAngle) * moveMag * ACCEL * dt;
  vy += Math.sin(moveAngle) * moveMag * ACCEL * dt;
}

// Right stick → aim
if (aimMag > 0) ship.angle = aimAngle;

// R2 held → primary fire (rate limited)
// L2 edge-triggered → spread shot
if (r2 > 0.5 && timeSinceLastFire > 150) spawnBullet();
if (prevL2 < 0.5 && l2 >= 0.5 && spreadAmmo > 0) fireSpread();`}),s.jsxs("p",{children:["Entity positions use inline ",s.jsx("code",{children:"style"})," rather than styled-component props. The reducer stores arrays of bullets, asteroids, and particles; each tick filters out expired entities and appends new ones (splits, particles, fresh bullets). Asteroid clip-path polygons are generated once at spawn time and stored on the entity so their irregular shape is cached."]}),s.jsx(Re,{code:`// R2 is primary fire - a click-stop keeps the break point tactile.
controller.right.trigger.feedback.set({
  effect: TriggerEffect.Weapon,
  start: 0.15, end: 0.45, strength: 0.7,
});

// L2 fires the spread. Weapon effect while ammo remains, so the
// trigger physically signals when you're out of charges.
if (spreadAmmo > 0) {
  controller.left.trigger.feedback.set({
    effect: TriggerEffect.Weapon,
    start: 0.2, end: 0.5, strength: 0.9,
  });
} else {
  controller.left.trigger.feedback.reset();
}`}),s.jsx("p",{children:"Asteroids split on hit: large → two medium, medium → two small, small → destroyed. Child velocities are the parent velocity rotated ±45–90° and scaled up, producing the classic spreading pattern. Wave generation adds more large asteroids with each wave and introduces medium asteroids from wave 4 onward."})]})]})};export{Ut as default};
