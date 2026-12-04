import{a as w,C as _t,d as He,j as n,b as f,h as ht,g as Dt,_ as Pe}from"./index-CdZC0n4g.js";import{C as Je}from"./CodeBlock-VMGC-fhH.js";import{s as Ft,p as fe,t as qe,c as z,r as ye}from"./tones-XrapPnfT.js";const D=520,C=400,h=40,ft=D/h,ut=C/h,je=5,j=10,Nt=220,Bt=.5,Yt=180,xt=.25,Ut=.2,Et=.6,Ge=1,Ht=3,gt=3,wt=.8,Gt=.42,Ve=70,mt=3,bt=1,yt=50,tt=4,nt=5,vt=450,zt=200,Kt=1.2,Wt=3,Vt=2,Xt=6,qt=.2,Zt=.6,Jt=.18,Qt=.3,pe=48,kt=50,en=.25,tn=2.4,he={fly:{hp:1,radius:9,speed:140,color:"#b077ff"},shooter:{hp:2,radius:11,speed:90,color:"#ff6060"},turret:{hp:4,radius:14,speed:0,color:"#a0a0b0"},charger:{hp:3,radius:12,speed:400,color:"#ff9940"},boss:{hp:40,radius:26,speed:60,color:"#ff33aa"}},Oe={heart:{label:"Heart",desc:"+1 max HP · full heal",color:"#ff4d6d",glyph:"♥"},damage:{label:"Damage Up",desc:"+1 damage per shot",color:"#f29e02",glyph:"◆"},rapid:{label:"Rapid",desc:"Fire rate × 1.5",color:"#48aff0",glyph:"»"},speed:{label:"Speed",desc:"+40 px/s movement",color:"#4fffc5",glyph:"➤"},homing:{label:"Homing",desc:"Bullets track enemies",color:"#a5f3fc",glyph:"◎"},pierce:{label:"Pierce",desc:"Bullets pass through",color:"#c084fc",glyph:"⇒"}},rt=[["fly","fly","fly","shooter","shooter","turret"],["fly","shooter","shooter","turret","charger","fly"],["shooter","turret","charger","charger","fly","shooter"]],nn=[40,60,90];function Ie(e,s,o){return Math.max(s,Math.min(o,e))}function H(e,s){return e+Math.random()*(s-e)}function Fe(e,s){return Math.floor(H(e,s+1))}function Se(e,s,o,t){return Math.atan2(t-s,o-e)}function ne(e,s,o,t){const d=e-o,x=s-t;return d*d+x*x}function st(e,s,o,t){return Math.sqrt(ne(e,s,o,t))}function Mt(e){return e==="N"?"S":e==="S"?"N":e==="E"?"W":"E"}function Xe(e){switch(e){case"N":return{dc:0,dr:-1};case"S":return{dc:0,dr:1};case"E":return{dc:1,dr:0};case"W":return{dc:-1,dr:0}}}function ve(e,s){return`${e},${s}`}function $t(e,s,o,t,d,x,m){const $=Ie(e,t,t+x),E=Ie(s,d,d+m),b=e-$,R=s-E,y=b*b+R*R;if(y>=o*o)return{x:e,y:s,hit:!1,normalX:0,normalY:0};const p=Math.sqrt(y)||1e-4,v=b/p,l=R/p;return{x:$+v*o,y:E+l*o,hit:!0,normalX:v,normalY:l}}function Tt(e){const s=6+e+Fe(0,2),o=new Map,t=new Map,d=0,x=Math.floor(je/2),m=ve(d,x);o.set(m,{col:d,row:x}),t.set(m,new Set);let $={col:d,row:x},E=0;for(;o.size<s&&E<500;){E++;const A=["N","S","E","W"];A.sort(()=>Math.random()-.5);let u=!1;for(const _ of A){const{dc:K,dr:Q}=Xe(_),Y=$.col+K,W=$.row+Q;if(Y<0||Y>=je||W<0||W>=je)continue;const G=ve(Y,W),Le=ve($.col,$.row);if(!o.has(G)){o.set(G,{col:Y,row:W}),t.set(G,new Set),t.get(Le).add(_),t.get(G).add(Mt(_)),$={col:Y,row:W},u=!0;break}}if(!u){const _=Array.from(o.keys()),K=_[Math.floor(Math.random()*_.length)],[Q,Y]=K.split(",").map(Number);$={col:Q,row:Y}}}const b=new Map;b.set(m,0);const R=[m];for(;R.length;){const A=R.shift(),u=b.get(A),_=o.get(A),K=t.get(A);for(const Q of K){const{dc:Y,dr:W}=Xe(Q),G=ve(_.col+Y,_.row+W);b.has(G)||(b.set(G,u+1),R.push(G))}}let y=m,p=-1;for(const[A,u]of b)u>p&&(p=u,y=A);const v=Array.from(o.keys()).filter(A=>A!==m&&A!==y),l=v.length>0?v[Math.floor(Math.random()*v.length)]:null,q=new Map;for(const[A,u]of o){const _=A===m?"START":A===y?"BOSS":A===l?"TREASURE":"COMBAT";q.set(A,{col:u.col,row:u.row,type:_,neighbors:t.get(A),pillars:rn(_),cleared:_==="START",visited:A===m,enemies:[],bullets:[],pickups:[],bombs:[],particles:[],popups:[],pickupSpawned:!1})}return{rooms:q,currentKey:m}}function rn(e,s){if(e==="START"||e==="TREASURE")return[];const o=Fe(1,3),t=[],d=30;for(let x=0;x<o;x++)for(let m=0;m<d;m++){const $=Fe(2,ft-3),E=Fe(2,ut-3);if(!(Math.abs($-ft/2)<1&&Math.abs(E-ut/2)<1)&&!t.some(b=>Math.abs(b.x-$)+Math.abs(b.y-E)<2)){t.push({x:$,y:E});break}}return t}function sn(e,s,o){if(s.type==="START"||s.type==="TREASURE")return{enemies:[],nextId:o};if(s.type==="BOSS"){const b=nn[e];return{enemies:[{id:o,kind:"boss",x:D/2,y:C/2,vx:0,vy:0,hp:b,maxHp:b,radius:he.boss.radius,timer:0,subtimer:0,phase:0,jitter:0,targetX:D/2,targetY:C/2,flash:0}],nextId:o+1}}const t=rt[e]??rt[0],d=2+Fe(1,2)+Math.floor(e/2),x=[];let m=o;const $=[];for(const b of s.neighbors)$.push(jt(b));const E=140;for(let b=0;b<d;b++){const R=t[Math.floor(Math.random()*t.length)],y=he[R];let p=0,v=0,l=!1;for(let q=0;q<30;q++)if(p=H(h*2,D-h*2),v=H(h*2,C-h*2),!s.pillars.some(A=>st(p,v,A.x*h+h/2,A.y*h+h/2)<h+y.radius)&&!$.some(A=>st(p,v,A.x,A.y)<E)){l=!0;break}l||(p=D/2+H(-60,60),v=C/2+H(-60,60)),x.push({id:m++,kind:R,x:p,y:v,vx:0,vy:0,hp:y.hp,maxHp:y.hp,radius:y.radius,timer:H(0,2),subtimer:0,phase:0,jitter:H(0,Math.PI*2),targetX:p,targetY:v,flash:0})}return{enemies:x,nextId:m}}function It(e,s,o,t){return{id:s,x:o,y:t,kind:e,bob:H(0,Math.PI*2)}}function Rt(){const e=["heart","damage","rapid","speed","homing","pierce"];return e[Math.floor(Math.random()*e.length)]}function ot(e){switch(e){case"N":return{x:D/2-pe/2,y:0,w:pe,h};case"S":return{x:D/2-pe/2,y:C-h,w:pe,h};case"W":return{x:0,y:C/2-pe/2,w:h,h:pe};case"E":return{x:D-h,y:C/2-pe/2,w:h,h:pe}}}function jt(e){const s=ot(e);return{x:s.x+s.w/2,y:s.y+s.h/2}}function on(e){const s=jt(e);switch(e){case"N":return{x:s.x,y:s.y+h*.8};case"S":return{x:s.x,y:s.y-h*.8};case"E":return{x:s.x-h*.8,y:s.y};case"W":return{x:s.x+h*.8,y:s.y}}}function an(e,s){const{player:o,dt:t}=s;e.jitter+=t*3;const d=Math.sin(e.jitter*1.7)*.4,x=Math.cos(e.jitter*2.1)*.4,m=Se(e.x,e.y,o.x,o.y),$=Math.cos(m)+d,E=Math.sin(m)+x,b=Math.hypot($,E)||1,R=he.fly.speed;return e.vx=$/b*R,e.vy=E/b*R,e.x+=e.vx*t,e.y+=e.vy*t,e}function ln(e,s){const{player:o,dt:t}=s;e.timer-=t;const d=Se(e.x,e.y,o.x,o.y),x=d+Math.PI/2;if(e.subtimer>0)e.subtimer-=t,e.vx=0,e.vy=0,e.subtimer<=0&&e.phase<3?(s.nextBullets.push(Re(s.nextId++,e.x,e.y,d,1)),e.phase++,e.subtimer=.15):e.phase>=3&&(e.phase=0,e.subtimer=0,e.timer=H(2,3));else if(e.timer<=0)e.subtimer=.01,e.phase=0;else{const m=Math.cos(x)*(e.jitter>Math.PI?1:-1),$=Math.sin(x)*(e.jitter>Math.PI?1:-1),E=he.shooter.speed;e.vx=m*E,e.vy=$*E,e.x+=e.vx*t,e.y+=e.vy*t,e.jitter+=t*.5,e.jitter>Math.PI*2&&(e.jitter=0)}return e}function cn(e,s){const{dt:o}=s;if(e.timer-=o,e.timer<=0){for(let d=0;d<8;d++){const x=d/8*Math.PI*2+e.jitter;s.nextBullets.push(Re(s.nextId++,e.x,e.y,x,.9))}e.jitter+=.2,e.timer=3}return e}function dn(e,s){const{player:o,dt:t}=s;if(e.phase===0){const d=Se(e.x,e.y,o.x,o.y),x=120;e.vx=Math.cos(d)*x,e.vy=Math.sin(d)*x,e.x+=e.vx*t,e.y+=e.vy*t,st(e.x,e.y,o.x,o.y)<160&&(e.phase=1,e.timer=.85,e.targetX=o.x,e.targetY=o.y)}else if(e.phase===1){if(e.timer-=t,e.flash=1-e.timer/.85,e.vx=0,e.vy=0,e.timer<=0){const d=Se(e.x,e.y,e.targetX,e.targetY),x=he.charger.speed;e.vx=Math.cos(d)*x,e.vy=Math.sin(d)*x,e.phase=2,e.timer=.3,e.flash=1}}else e.phase===2?(e.timer-=t,e.x+=e.vx*t,e.y+=e.vy*t,e.flash=Math.max(0,e.timer/.3),e.timer<=0&&(e.phase=3,e.timer=.6,e.flash=0)):(e.timer-=t,e.vx=0,e.vy=0,e.timer<=0&&(e.phase=0));return e}function pn(e,s){const{player:o,dt:t}=s,d=e.subtimer+=t,x=D/2,m=C/2-30,$=Math.sin(d*.6)*80,E=Math.sin(d*1.2)*40;e.vx=(x+$-e.x)*1.5,e.vy=(m+E-e.y)*1.5,e.x+=e.vx*t,e.y+=e.vy*t;const b=e.hp/e.maxHp,R=b>.66?0:b>.33?1:2;if(R!==e.phase&&(e.phase=R,e.timer=0,e.flash=1),e.timer+=t,e.phase===0){if(e.timer>1.6){e.timer=0;const y=10;e.jitter+=.3;for(let p=0;p<y;p++){const v=p/y*Math.PI*2+e.jitter;s.nextBullets.push(Re(s.nextId++,e.x,e.y,v,.85))}}}else if(e.phase===1){if(e.timer>1){e.timer=0;const y=Se(e.x,e.y,o.x,o.y);for(let p=-1;p<=1;p++){const v=y+p*.22;s.nextBullets.push(Re(s.nextId++,e.x,e.y,v,1.1))}}if(Math.floor(d)!==Math.floor(d-t)&&Math.floor(d)%2===0){e.jitter+=.3;for(let p=0;p<12;p++){const v=p/12*Math.PI*2+e.jitter;s.nextBullets.push(Re(s.nextId++,e.x,e.y,v,.8))}}}else{if(e.timer>.7){e.timer=0;const y=Se(e.x,e.y,o.x,o.y);for(let p=-2;p<=2;p++){const v=y+p*.2;s.nextBullets.push(Re(s.nextId++,e.x,e.y,v,1.2))}}if(Math.floor(d*1.5)!==Math.floor((d-t)*1.5)){e.jitter-=.25;for(let p=0;p<14;p++){const v=p/14*Math.PI*2+e.jitter;s.nextBullets.push(Re(s.nextId++,e.x,e.y,v,.95))}}}return e}function Re(e,s,o,t,d){const x=zt*d;return{id:e,x:s,y:o,vx:Math.cos(t)*x,vy:Math.sin(t)*x,ttl:Wt,damage:1,friendly:!1,pierce:!1,homing:!1,hitIds:[]}}function hn(e,s){switch(e.flash=Math.max(0,e.flash-s.dt*6),e.kind){case"fly":return an(e,s);case"shooter":return ln(e,s);case"turret":return cn(e,s);case"charger":return dn(e,s);case"boss":return pn(e,s)}}function fn(e){return{damage:1+(e.items.damage??0),speed:Nt+40*(e.items.speed??0),fireRateMult:Math.pow(1.5,e.items.rapid??0),homing:(e.items.homing??0)>0,pierce:(e.items.pierce??0)>0}}function St(){return{x:kt,y:C/2,aimAngle:0,invuln:0,dashT:0,dashVx:0,dashVy:0,dashCooldown:0,fireCooldown:0,hp:gt,maxHp:gt,bombs:Ht,items:{heart:0,damage:0,rapid:0,speed:0,homing:0,pierce:0}}}function Pt(){return{phase:"TITLE",prevPhase:"TITLE",floorIndex:0,floor:null,player:St(),transitionDir:null,transitionT:0,pendingPickup:null,phaseTimer:0,runStats:{roomsCleared:0,kills:0,damageTaken:0,startedAt:0},hitAt:0,killAt:0,pickupAt:0,bombAt:0,explosionAt:0,doorClearedAt:0,elapsedMs:0,nextId:1,aimLast:0,moveAngle:0,moveMag:0,l2:0,lightbarFlash:null,showMap:!1,showInventory:!1}}function ze(){const e=Pt(),s=Tt(0);return e.floor=s,e.phase="PLAYING",e.runStats.startedAt=performance.now(),e.player=St(),e}function un(e,s){const o=Tt(s),t=e.player;return t.x=kt,t.y=C/2,t.dashT=0,t.dashCooldown=0,t.invuln=.5,{...e,phase:"PLAYING",floorIndex:s,floor:o,transitionDir:null,transitionT:0,player:t}}function it(e){return e.floor?e.floor.rooms.get(e.floor.currentKey)??null:null}function at(e,s){if(!e.floor)return e;const o=new Map(e.floor.rooms);return o.set(ve(s.col,s.row),s),{...e,floor:{...e.floor,rooms:o}}}function _e(e){const s=it(e);if(!s||s.cleared||s.enemies.length>0)return e;const{enemies:o,nextId:t}=sn(e.floorIndex,s,e.nextId);let d={...s,enemies:o},x=t;return s.type==="TREASURE"&&s.pickups.length===0&&(d={...d,pickups:[It(Rt(),t,D/2,C/2)]},x=t+1),{...at(e,d),nextId:x}}function xn(e,s){switch(s.type){case"START_RUN":return _e(ze());case"RESTART":return _e(ze());case"TOGGLE_PAUSE":return e.phase==="PLAYING"?{...e,phase:"PAUSED",prevPhase:"PLAYING"}:e.phase==="PAUSED"?{...e,phase:e.prevPhase}:e;case"TOGGLE_MAP":return e.phase!=="PLAYING"&&e.phase!=="PAUSED"?e:{...e,showMap:!e.showMap};case"TOGGLE_INVENTORY":return e.phase!=="PLAYING"&&e.phase!=="PAUSED"?e:{...e,showInventory:!e.showInventory};case"DASH":{if(e.phase!=="PLAYING")return e;const o=e.player;if(o.dashT>0||o.dashCooldown>0)return e;const t=e.moveMag>.1?e.moveAngle:o.aimAngle,d=Yt/xt,x={...o,dashT:xt,dashVx:Math.cos(t)*d,dashVy:Math.sin(t)*d,dashCooldown:Et,invuln:Math.max(o.invuln,Ut)};return{...e,player:x}}case"BOMB":{if(e.phase!=="PLAYING")return e;const o=it(e);if(!o)return e;const t=e.player;if(t.bombs<=0)return e;const d={id:e.nextId,x:t.x,y:t.y,fuse:wt,exploding:0};return{...at(e,{...o,bombs:[...o.bombs,d]}),nextId:e.nextId+1,player:{...t,bombs:t.bombs-1},bombAt:performance.now()}}case"CONFIRM":{if(e.phase==="TITLE"||e.phase==="DEAD"||e.phase==="VICTORY")return _e(ze());if(e.phase==="ITEM_PICKUP")return e.pendingPickup?gn(e,e.pendingPickup):{...e,phase:"PLAYING"};if(e.phase==="FLOOR_CLEAR"){const o=e.floorIndex+1;return o>=rt.length?{...e,phase:"VICTORY"}:_e(un(e,o))}return e}case"TICK":return mn(e,s);default:return e}}function gn(e,s){const o={...e.player,items:{...e.player.items}};o.items[s.kind]=(o.items[s.kind]??0)+1,s.kind==="heart"&&(o.maxHp=o.maxHp+1,o.hp=o.maxHp);const t=it(e);return{...t?at(e,{...t,pickups:t.pickups.filter(x=>x.id!==s.id)}):e,phase:"PLAYING",player:o,pendingPickup:null,pickupAt:performance.now(),lightbarFlash:{r:200,g:80,b:255,at:performance.now()}}}function mn(e,s){if(e.phase==="TITLE"||e.phase==="PAUSED"||e.phase==="DEAD"||e.phase==="VICTORY"||e.phase==="ITEM_PICKUP")return e;const{dt:o,now:t,aimAngle:d,aimMag:x,r2:m,l2:$,dpad:E,moveAngle:b,moveMag:R}=s;if(e.phase==="ROOM_TRANSITION"){const a=e.transitionT-o;return a<=0?{...e,phase:"PLAYING",transitionT:0,transitionDir:null}:{...e,transitionT:a}}if(e.phase==="FLOOR_CLEAR"){const a=e.phaseTimer-o;return{...e,phaseTimer:a}}const y=e.floor;if(!y)return e;const p=y.rooms.get(y.currentKey);if(!p)return e;const v=fn(e.player);let l={...e.player};l.dashT=Math.max(0,l.dashT-o),l.dashCooldown=Math.max(0,l.dashCooldown-o),l.invuln=Math.max(0,l.invuln-o),l.fireCooldown=Math.max(0,l.fireCooldown-o);let q=0,A=0;if(l.dashT>0)q=l.dashVx*o,A=l.dashVy*o;else{const a=$>.25,i=v.speed*(a?Bt:1);R>0&&(q=Math.cos(b)*i*o*R,A=Math.sin(b)*i*o*R)}const u=p.cleared,_=pe/2-j,K=Math.abs(l.x-D/2)<=_,Q=Math.abs(l.y-C/2)<=_,Y=u&&p.neighbors.has("W")&&Q,W=u&&p.neighbors.has("E")&&Q,G=u&&p.neighbors.has("N")&&K,Le=u&&p.neighbors.has("S")&&K,Be=Y?j:h+j,Ye=W?D-j:D-h-j,Ue=G?j:h+j,r=Le?C-j:C-h-j;l.x=Ie(l.x+q,Be,Ye),l.y=Ie(l.y+A,Ue,r);for(const a of p.pillars){const i=$t(l.x,l.y,j,a.x*h,a.y*h,h,h);i.hit&&(l.x=i.x,l.y=i.y)}let c=l.aimAngle;if(x>0)c=d;else{let a=0,i=0;E.up&&(i-=1),E.down&&(i+=1),E.left&&(a-=1),E.right&&(a+=1),a!==0||i!==0?c=Math.atan2(i,a):c=e.aimLast}l.aimAngle=c;const T=m>Zt?Xt*v.fireRateMult:m>qt?Vt*v.fireRateMult:0,I=[...p.bullets];T>0&&l.fireCooldown<=0&&(I.push({id:e.nextId,x:l.x+Math.cos(c)*(j+2),y:l.y+Math.sin(c)*(j+2),vx:Math.cos(c)*vt,vy:Math.sin(c)*vt,ttl:Kt,damage:v.damage,friendly:!0,pierce:v.pierce,homing:v.homing,hitIds:[]}),l.fireCooldown=1/T);let g=e.nextId;I.length!==p.bullets.length&&(g+=1);const O=[],F={player:l,dt:o,nextId:g,nextBullets:O},P=p.enemies.map(a=>{const i={...a};return hn(i,F)});g=F.nextId;for(const a of P){a.x=Ie(a.x,h+a.radius,D-h-a.radius),a.y=Ie(a.y,h+a.radius,C-h-a.radius);for(const i of p.pillars){const S=$t(a.x,a.y,a.radius,i.x*h,i.y*h,h,h);S.hit&&(a.x=S.x,a.y=S.y)}}const V=[...I,...O],k=[];let N=e.hitAt,L=e.killAt;const B=[...p.particles],re=[...p.popups];let Z=e.runStats.damageTaken,se=e.runStats.kills;for(const a of V){const i={...a,x:a.x+a.vx*o,y:a.y+a.vy*o,ttl:a.ttl-o,hitIds:a.hitIds.slice()};if(i.ttl<=0)continue;if(i.x<h||i.x>D-h||i.y<h||i.y>C-h){de(B,i.x,i.y,i.friendly?"#48aff0":"#ff6060",3,g),g+=3;continue}let S=!1;for(const U of p.pillars)if(i.x>=U.x*h&&i.x<=U.x*h+h&&i.y>=U.y*h&&i.y<=U.y*h+h){de(B,i.x,i.y,i.friendly?"#48aff0":"#ff6060",3,g),g+=3,S=!0;break}if(!S)if(i.friendly){if(i.homing&&P.length>0){let M=P[0],be=ne(i.x,i.y,M.x,M.y);for(const Ze of P){const pt=ne(i.x,i.y,Ze.x,Ze.y);pt<be&&(be=pt,M=Ze)}const Ot=Se(i.x,i.y,M.x,M.y),lt=Math.atan2(i.vy,i.vx);let De=Ot-lt;for(;De>Math.PI;)De-=Math.PI*2;for(;De<-Math.PI;)De+=Math.PI*2;const Ct=Ie(De,-4*o,4*o),ct=lt+Ct,dt=Math.hypot(i.vx,i.vy);i.vx=Math.cos(ct)*dt,i.vy=Math.sin(ct)*dt}let U=!1;for(const M of P){if(M.hp<=0||i.hitIds.includes(M.id))continue;const be=M.radius+tt;if(ne(i.x,i.y,M.x,M.y)<be*be)if(M.hp-=i.damage,M.flash=1,de(B,i.x,i.y,"#fff",4,g),g+=4,re.push({id:g++,x:M.x+H(-6,6),y:M.y-M.radius,vy:-40,life:.55,maxLife:.55,value:i.damage,kind:M.hp<=0?"kill":"hit"}),M.hp<=0&&(se+=1,L=t,de(B,M.x,M.y,he[M.kind].color,8,g),g+=8),i.pierce)i.hitIds.push(M.id);else{U=!0;break}}U||k.push(i)}else{if(l.invuln<=0){const U=j+nt;if(ne(i.x,i.y,l.x,l.y)<U*U){l.hp-=i.damage,N=t,l.invuln=Ge,Z+=i.damage,de(B,l.x,l.y,"#ff4d6d",6,g),g+=6;continue}}k.push(i)}}if(l.invuln<=0)for(const a of P){if(a.hp<=0||a.kind==="shooter"||a.kind==="turret")continue;const i=a.radius+j;if(ne(l.x,l.y,a.x,a.y)<i*i){l.hp-=1,N=t,l.invuln=Ge,Z+=1,de(B,l.x,l.y,"#ff4d6d",6,g),g+=6;break}}if(l.invuln<=0)for(const a of P){if(a.kind!=="boss"||a.hp<=0)continue;const i=a.radius+j;if(ne(l.x,l.y,a.x,a.y)<i*i){l.hp-=2,N=t,l.invuln=Ge,Z+=2,de(B,l.x,l.y,"#ff4d6d",8,g),g+=8;break}}const ue=P.filter(a=>a.hp>0),xe=[];let ge=e.explosionAt;for(const a of p.bombs){const i={...a};if(i.exploding===0){if(i.fuse-=o,i.fuse<=0){i.exploding=Gt,ge=t;for(const S of ue)ne(i.x,i.y,S.x,S.y)<Ve*Ve&&(S.hp-=mt,S.flash=1,re.push({id:g++,x:S.x+H(-6,6),y:S.y-S.radius,vy:-40,life:.55,maxLife:.55,value:mt,kind:S.hp<=0?"kill":"hit"}),S.hp<=0&&(se+=1,L=t,de(B,S.x,S.y,he[S.kind].color,8,g),g+=8));l.invuln<=0&&ne(i.x,i.y,l.x,l.y)<yt*yt&&(l.hp-=bt,N=t,l.invuln=Ge,Z+=bt),de(B,i.x,i.y,"#ffb040",16,g),g+=16}}else if(i.exploding-=o,i.exploding<=0)continue;xe.push(i)}const oe=ue;let ee=e.pendingPickup,ie=e.phase;const ae=[];for(const a of p.pickups){const i=j+14;ne(l.x,l.y,a.x,a.y)<i*i?(ee=a,ie="ITEM_PICKUP",ae.push({...a,bob:a.bob+o*4})):ae.push({...a,bob:a.bob+o*4})}const $e=[];for(const a of B){const i=a.life-o;i<=0||$e.push({...a,x:a.x+a.vx*o,y:a.y+a.vy*o,life:i})}const le=[];for(const a of re){const i=a.life-o;i<=0||le.push({...a,y:a.y+a.vy*o,life:i})}let ce=p.cleared,Ae=e.doorClearedAt,Ee=e.runStats.roomsCleared,me=ae;!ce&&oe.length===0&&p.type!=="START"&&(ce=!0,Ae=t,Ee+=1,p.type==="COMBAT"&&!p.pickupSpawned&&Math.random()<.28&&(me=[...ae,It(Rt(),g,D/2,C/2)],g+=1));let we=y.currentKey,X=null,J=y;if(ce)for(const a of p.neighbors){const i=ot(a);if(l.x>i.x-2&&l.x<i.x+i.w+2&&l.y>i.y-2&&l.y<i.y+i.h+2){const{dc:S,dr:U}=Xe(a),M=ve(p.col+S,p.row+U);if(y.rooms.has(M)){we=M,X=a;const be=on(Mt(a));l.x=be.x,l.y=be.y,l.invuln=Math.max(l.invuln,.3),ie="ROOM_TRANSITION";break}}}const te={...p,bullets:X?[]:k,enemies:oe,bombs:X?[]:xe,pickups:me,particles:X?[]:$e,popups:X?[]:le,cleared:ce},ke=new Map(y.rooms);if(ke.set(y.currentKey,te),X){const a=ke.get(we);ke.set(we,{...a,visited:!0,bullets:[],bombs:[],particles:[],popups:[]})}J={...y,rooms:ke,currentKey:we};let Me={...e,player:l,floor:J,phase:ie,transitionDir:X,transitionT:X?en:0,pendingPickup:ee,hitAt:N,killAt:L,doorClearedAt:Ae,explosionAt:ge,aimLast:l.aimAngle,moveAngle:b,moveMag:R,l2:s.l2,elapsedMs:e.elapsedMs+o*1e3,nextId:g,runStats:{...e.runStats,kills:se,damageTaken:Z,roomsCleared:Ee}};return X&&(Me=_e(Me)),l.hp<=0?{...Me,phase:"DEAD",phaseTimer:0}:te.type==="BOSS"&&te.cleared&&te.enemies.length===0?{...Me,phase:"FLOOR_CLEAR",phaseTimer:tn}:Me}function de(e,s,o,t,d,x){for(let m=0;m<d;m++){const $=Math.random()*Math.PI*2,E=H(60,180);e.push({id:x+m,x:s,y:o,vx:Math.cos($)*E,vy:Math.sin($)*E,life:H(.15,.4),maxLife:.4,color:t,size:H(2,3.5)})}}function bn(e){fe(e,[qe(80)])}function yn(e){fe(e,[z(25)])}function vn(e){fe(e,[z(50),ye(50),z(60)])}function $n(e){fe(e,[qe(30)])}function An(e){fe(e,[qe(160)])}function Qe(e){const s=e%1100;return s<140?.06:s<280?0:s<380?.035:0}function En(e){fe(e,[z(45)])}function wn(e){fe(e,[z(70),ye(20),z(70),ye(20),z(70),ye(30),z(220)])}function kn(e){fe(e,[qe(500)])}function Mn(e){fe(e,[z(100),ye(40),z(100),ye(40),z(100),ye(40),z(100),ye(80),z(300)])}const Tn=Pe`
  0%, 100% { opacity: 0.55; }
  50% { opacity: 1; }
`,Ne=Pe`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`,In=Pe`
  0%, 100% { transform: translate(-50%, calc(-50% - 2px)); }
  50% { transform: translate(-50%, calc(-50% + 2px)); }
`;Pe`
  0%, 100% { box-shadow: 0 0 12px rgba(255, 100, 220, 0.5); }
  50% { box-shadow: 0 0 24px rgba(255, 100, 220, 0.9); }
`;const Rn=Pe`
  0%, 100% { box-shadow: 0 0 18px rgba(255, 80, 170, 0.6); }
  50% { box-shadow: 0 0 36px rgba(255, 80, 170, 1); }
`,jn=Pe`
  0%, 100% { background: rgba(255, 60, 60, 0); }
  50% { background: rgba(255, 60, 60, 0.2); }
`,Sn=f.div`
  max-width: 640px;
  margin: 0 auto;
  padding: 40px 24px 80px;
`,Pn=f.div`
  margin-bottom: 24px;
`,Ln=f.h1`
  margin-bottom: 4px;
`,On=f.p`
  color: rgba(191, 204, 214, 0.5);
  font-size: 15px;
  margin: 0;
`,Cn=f.div`
  padding: 20px;
  background: rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
`,_n=f.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  z-index: 10;
`,Dn=f.div`
  padding: 6px 14px;
  background: rgba(10, 10, 20, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  color: rgba(191, 204, 214, 0.7);
  font-size: 12px;
  white-space: nowrap;
`,Fn=f.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  opacity: ${e=>e.$inactive?.3:1};
  filter: ${e=>e.$inactive?"grayscale(0.8)":"none"};
  pointer-events: ${e=>e.$inactive?"none":"auto"};
  transition: opacity 0.2s, filter 0.2s;
`,Nn=f.div`
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 0 0 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 13px;
  font-family: "Fira Code", monospace;
  color: rgba(191, 204, 214, 0.7);
`,Ke=f.span`
  white-space: nowrap;
`,Bn=f.span`
  display: inline-flex;
  gap: 4px;
  align-items: center;
`,Yn=f.span`
  font-size: 14px;
  color: ${e=>e.$alive?e.$low?"rgba(255, 80, 80, 0.95)":"rgba(255, 80, 120, 0.95)":"rgba(191, 204, 214, 0.2)"};
  text-shadow: ${e=>e.$alive&&e.$low?"0 0 5px rgba(255, 80, 80, 0.7)":"none"};
  transition: color 0.2s, text-shadow 0.2s;
`,Un=f.span`
  flex: 1;
`,Hn=f.div`
  position: relative;
  width: ${D}px;
  height: ${C}px;
  border: 1px solid rgba(255, 255, 255, 0.07);
  background:
    radial-gradient(circle at 20% 20%, rgba(60, 40, 80, 0.22) 0%, transparent 55%),
    radial-gradient(circle at 80% 70%, rgba(40, 60, 90, 0.18) 0%, transparent 55%),
    linear-gradient(135deg, #10141e 0%, #0a0c16 100%);
  overflow: hidden;
  max-width: 100%;
  will-change: transform;

  @media (max-width: 600px) {
    width: 100%;
    height: auto;
    aspect-ratio: ${D} / ${C};
  }
`,Gn=Pe`
  0%, 100% { opacity: 0.35; }
  50% { opacity: 0.7; }
`,zn=f.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    ellipse at center,
    transparent 45%,
    rgba(180, 30, 50, 0.35) 80%,
    rgba(180, 30, 50, 0.6) 100%
  );
  animation: ${Gn} 1.1s ease-in-out infinite;
  z-index: 50;
`;f.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  &::before,
  &::after,
  span {
    position: absolute;
    background: linear-gradient(180deg, #26334a, #1a2234);
    box-shadow: inset 0 0 8px rgba(0, 0, 0, 0.35);
  }
`;const Kn=f.div`
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: ${h}px;
  background: linear-gradient(180deg, #26334a, #1a2234);
  box-shadow: inset 0 -2px 3px rgba(0, 0, 0, 0.4);
  pointer-events: none;
`,Wn=f.div`
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: ${h}px;
  background: linear-gradient(0deg, #26334a, #1a2234);
  box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.4);
  pointer-events: none;
`,Vn=f.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: ${h}px;
  background: linear-gradient(90deg, #26334a, #1a2234);
  box-shadow: inset -2px 0 3px rgba(0, 0, 0, 0.4);
  pointer-events: none;
`,Xn=f.div`
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: ${h}px;
  background: linear-gradient(-90deg, #26334a, #1a2234);
  box-shadow: inset 2px 0 3px rgba(0, 0, 0, 0.4);
  pointer-events: none;
`,qn=f.div`
  position: absolute;
  width: ${h}px;
  height: ${h}px;
  background: linear-gradient(135deg, #3a4866, #1f2738);
  border: 1px solid rgba(120, 140, 180, 0.25);
  border-radius: 4px;
  box-shadow:
    inset 2px 2px 2px rgba(255, 255, 255, 0.05),
    inset -2px -2px 3px rgba(0, 0, 0, 0.5);
  pointer-events: none;
`,Zn=f.div`
  position: absolute;
  background: ${e=>e.$open?e.$kind==="BOSS"?"linear-gradient(180deg, rgba(255, 50, 120, 0.45), rgba(160, 20, 70, 0.35))":e.$kind==="TREASURE"?"linear-gradient(180deg, rgba(255, 200, 60, 0.45), rgba(180, 120, 20, 0.35))":"linear-gradient(180deg, rgba(60, 240, 140, 0.4), rgba(20, 160, 80, 0.25))":"linear-gradient(180deg, rgba(200, 60, 60, 0.55), rgba(120, 20, 20, 0.4))"};
  border: 1px solid
    ${e=>e.$open?e.$kind==="BOSS"?"rgba(255, 120, 180, 0.7)":e.$kind==="TREASURE"?"rgba(255, 220, 120, 0.7)":"rgba(120, 255, 180, 0.55)":"rgba(255, 120, 120, 0.55)"};
  box-shadow: 0 0 10px
    ${e=>e.$open?e.$kind==="BOSS"?"rgba(255, 80, 160, 0.6)":e.$kind==="TREASURE"?"rgba(255, 200, 80, 0.55)":"rgba(60, 220, 140, 0.5)":"rgba(220, 80, 80, 0.5)"};
  pointer-events: none;
  transition: all 0.25s ease;
`,et=f.div`
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 700;
  text-shadow: 0 0 4px rgba(0, 0, 0, 0.7);
`,Jn=f.div`
  position: absolute;
  width: ${j*2}px;
  height: ${j*2}px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 35% 35%,
    #f0f4ff,
    #a0b0d8 70%,
    #6070a0
  );
  border: 1px solid rgba(255, 255, 255, 0.35);
  box-shadow:
    0 0 8px rgba(180, 200, 255, 0.4),
    inset 1px 1px 2px rgba(255, 255, 255, 0.5);
  pointer-events: none;
  transform: translate(-50%, -50%);
  opacity: ${e=>e.$invuln?.55:1};
  filter: ${e=>e.$dashing?"brightness(1.3) blur(0.4px)":"none"};
  transition: opacity 0.08s;
`,Qn=f.div`
  position: absolute;
  width: ${(j+5)*2}px;
  height: ${(j+5)*2}px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  -webkit-mask: radial-gradient(
    circle,
    transparent ${j+2}px,
    black ${j+3}px
  );
  mask: radial-gradient(
    circle,
    transparent ${j+2}px,
    black ${j+3}px
  );
`,er=f.div`
  position: absolute;
  height: 1px;
  background: linear-gradient(
    90deg,
    rgba(120, 200, 255, 0.55),
    rgba(120, 200, 255, 0)
  );
  transform-origin: 0 50%;
  pointer-events: none;
`,tr=f.div`
  position: absolute;
  width: 24px;
  height: 2px;
  background: linear-gradient(
    90deg,
    rgba(180, 220, 255, 0.15),
    rgba(180, 220, 255, 0.75)
  );
  transform-origin: 0 50%;
  pointer-events: none;
  border-radius: 2px;
`,Lt=f.div`
  position: absolute;
  width: ${e=>e.$radius*2}px;
  height: ${e=>e.$radius*2}px;
  border-radius: ${e=>e.$kind==="turret"?"20%":"50%"};
  background: ${e=>{const s=he[e.$kind].color;return`radial-gradient(circle at 30% 30%, ${s}dd, ${s}88 65%, ${s}55)`}};
  border: 1px solid rgba(0, 0, 0, 0.4);
  pointer-events: none;
  transform: translate(-50%, -50%);
  box-shadow:
    ${e=>e.$flash>0?`0 0 ${8+e.$flash*14}px rgba(255, 60, 60, ${.3+e.$flash*.6})`:`0 0 6px ${he[e.$kind].color}55`};
  filter: ${e=>e.$flash>0?`brightness(${1+e.$flash*1.2}) saturate(${1+e.$flash*.6})`:"none"};
`,nr=f(Lt)`
  animation: ${Rn} 1.6s ease-in-out infinite;
`,rr=f.div`
  position: absolute;
  width: ${e=>e.$friendly?tt*2:nt*2}px;
  height: ${e=>e.$friendly?tt*2:nt*2}px;
  border-radius: 50%;
  background: ${e=>e.$friendly?"radial-gradient(circle, #ffffff, #f0d060 55%, #c08020 90%)":"radial-gradient(circle, #ffe0e0, #ff6060 55%, #a02020)"};
  box-shadow: 0 0 ${e=>e.$friendly?6:7}px
    ${e=>e.$friendly?"rgba(255, 200, 80, 0.75)":"rgba(255, 100, 100, 0.7)"};
  pointer-events: none;
  transform: translate(-50%, -50%);
`,sr=f.div`
  position: absolute;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: radial-gradient(
    circle,
    ${e=>e.$color}ee,
    ${e=>e.$color}55 70%,
    transparent
  );
  border: 1.5px solid ${e=>e.$color};
  box-shadow: 0 0 10px ${e=>e.$color}aa;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 0 3px rgba(0, 0, 0, 0.8);
  animation: ${In} 1.4s ease-in-out infinite;
`,or=f.div`
  position: absolute;
  width: ${e=>e.$exploding?Ve*2:18}px;
  height: ${e=>e.$exploding?Ve*2:18}px;
  border-radius: 50%;
  background: ${e=>e.$exploding?"radial-gradient(circle, rgba(255, 220, 160, 0.9), rgba(255, 120, 40, 0.5) 55%, transparent)":"radial-gradient(circle, #1a1a1a, #0a0a0a 60%, #000)"};
  border: ${e=>e.$exploding?"none":"1.5px solid rgba(255, 150, 60, 0.85)"};
  box-shadow: ${e=>e.$exploding?"0 0 40px rgba(255, 180, 80, 0.6)":`0 0 ${4+(1-e.$fuse/wt)*10}px rgba(255, 120, 40, 0.6)`};
  pointer-events: none;
  transform: translate(-50%, -50%);
  transition: width 0.08s, height 0.08s;
`,ir=f.div`
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  transform: translate(-50%, -50%);
`,ar=f.div`
  position: absolute;
  pointer-events: none;
  transform: translate(-50%, -50%);
  font-weight: 800;
  font-size: ${e=>e.$kind==="kill"?"15px":"12px"};
  color: ${e=>e.$kind==="kill"?"#ffd060":"#ffffff"};
  text-shadow:
    0 0 3px rgba(0, 0, 0, 0.9),
    0 1px 2px rgba(0, 0, 0, 0.8);
  letter-spacing: 0.5px;
  white-space: nowrap;
`,Ce=f.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20px;
  background: ${e=>e.$dim?"rgba(0, 0, 0, 0.65)":"transparent"};
  z-index: 5;
  pointer-events: none;
`,lr=f.div`
  font-size: 36px;
  font-weight: 700;
  color: rgba(255, 200, 220, 0.92);
  letter-spacing: 6px;
  margin-bottom: 16px;
  animation: ${Ne} 0.4s ease;
  text-shadow: 0 0 16px rgba(255, 100, 180, 0.45);
`,Te=f.div`
  font-size: 13px;
  color: rgba(191, 204, 214, 0.55);
  line-height: 1.7;
  margin-bottom: 24px;
  font-family: "Fira Code", monospace;
`,We=f.div`
  font-size: 14px;
  color: rgba(72, 175, 240, 0.8);
  animation: ${Tn} 1.6s ease-in-out infinite;
`,cr=f.div`
  font-size: 30px;
  font-weight: 700;
  color: rgba(255, 80, 80, 0.92);
  letter-spacing: 4px;
  margin-bottom: 8px;
  animation: ${Ne} 0.4s ease;
`,dr=f.div`
  font-size: 26px;
  font-weight: 700;
  color: rgba(255, 200, 80, 0.95);
  letter-spacing: 3px;
  animation: ${Ne} 0.3s ease;
`,pr=f.div`
  font-size: 34px;
  font-weight: 700;
  color: #ffc44f;
  letter-spacing: 5px;
  margin-bottom: 12px;
  animation: ${Ne} 0.4s ease;
`,hr=f.div`
  font-size: 24px;
  font-weight: 600;
  color: rgba(191, 204, 214, 0.85);
  letter-spacing: 3px;
`,fr=f.div`
  font-size: 22px;
  font-weight: 700;
  color: rgba(200, 160, 255, 0.95);
  letter-spacing: 2px;
  margin-bottom: 8px;
  animation: ${Ne} 0.3s ease;
`,ur=f.div`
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
`,xr=f.div`
  position: absolute;
  top: ${h+4}px;
  right: ${h+4}px;
  display: grid;
  grid-template-columns: repeat(${je}, 14px);
  grid-template-rows: repeat(${je}, 14px);
  gap: 2px;
  padding: 6px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 4px;
  pointer-events: none;
`,gr=f.div`
  width: 14px;
  height: 14px;
  border-radius: 2px;
  background: ${e=>e.$state==="empty"?"transparent":e.$state==="current"?e.$type==="BOSS"?"rgba(255, 100, 180, 0.95)":e.$type==="TREASURE"?"rgba(255, 200, 80, 0.95)":"rgba(120, 200, 255, 0.95)":e.$state==="visited"?e.$type==="BOSS"?"rgba(160, 50, 100, 0.6)":e.$type==="TREASURE"?"rgba(180, 140, 40, 0.6)":"rgba(80, 120, 180, 0.5)":e.$type==="BOSS"?"rgba(100, 30, 70, 0.3)":e.$type==="TREASURE"?"rgba(130, 100, 30, 0.3)":"rgba(50, 70, 100, 0.25)"};
  border: ${e=>e.$state==="current"?"1px solid rgba(255, 255, 255, 0.85)":e.$state==="empty"?"none":"1px solid rgba(255, 255, 255, 0.1)"};
  position: relative;

  &::after {
    content: ${e=>e.$state==="empty"?"''":e.$type==="BOSS"?"'!'":e.$type==="TREASURE"?"'?'":"''"};
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 9px;
    font-weight: 700;
    color: rgba(255, 255, 255, 0.9);
  }
`,mr=f.div`
  position: absolute;
  top: ${h+4}px;
  left: ${h+4}px;
  right: ${h+120}px;
  height: 8px;
  background: rgba(0, 0, 0, 0.55);
  border: 1px solid rgba(255, 120, 180, 0.4);
  border-radius: 3px;
  overflow: hidden;
  pointer-events: none;
`,br=f.div`
  height: 100%;
  width: ${e=>e.$ratio*100}%;
  background: linear-gradient(90deg, #ff3380, #ff77aa);
  box-shadow: 0 0 6px rgba(255, 100, 180, 0.5);
  transition: width 0.15s;
`,yr=f.div`
  position: absolute;
  inset: 0;
  background: rgba(6, 8, 16, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 6;
`,vr=f.div`
  font-size: 18px;
  color: rgba(191, 204, 214, 0.9);
  letter-spacing: 3px;
  margin-bottom: 16px;
  font-family: "Fira Code", monospace;
`,$r=f.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 24px;
  width: 100%;
  max-width: 380px;
`,Ar=f.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 8px;
  border-radius: 4px;
  background: ${e=>e.$owned?"rgba(255, 255, 255, 0.04)":"transparent"};
  opacity: ${e=>e.$owned?1:.4};
  font-size: 12px;
  font-family: "Fira Code", monospace;
`,Er=f.div`
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: ${e=>e.$color}cc;
  border: 1px solid ${e=>e.$color};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  color: #fff;
  font-size: 12px;
  flex-shrink: 0;
  box-shadow: 0 0 4px ${e=>e.$color}88;
`,wr=f.div`
  flex: 1;
  color: rgba(191, 204, 214, 0.9);
`,kr=f.div`
  color: rgba(72, 175, 240, 0.9);
  font-weight: 700;
`,Mr=f.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  opacity: ${e=>e.$on?1:0};
  animation: ${e=>e.$on?Dt`
          ${jn} 0.28s ease-out 1
        `:"none"};
`,Tr=f.div`
  margin-top: 32px;
  color: rgba(191, 204, 214, 0.65);
  font-size: 14px;
  line-height: 1.65;
`,At=f.h3`
  color: rgba(191, 204, 214, 0.85);
  font-size: 15px;
  margin: 24px 0 8px;
  &:first-child {
    margin-top: 0;
  }
`,Ir=f.ul`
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
`,Pr=()=>{var W,G,Le,Be,Ye,Ue;const e=w.useContext(_t),[s,o]=w.useState(!!((W=e==null?void 0:e.connection)!=null&&W.state)),[t,d]=w.useReducer(xn,void 0,()=>Pt()),x=w.useRef(t);x.current=t;const m=w.useRef(0),$=w.useRef("TITLE"),E=w.useRef(0),b=w.useRef(0),R=w.useRef(0),y=w.useRef(0),p=w.useRef(0),v=w.useRef(0),[,l]=w.useState(0);w.useEffect(()=>{if(!(e!=null&&e.connection))return;const r=()=>o(!!e.connection.state);return r(),e.connection.on("change",r),()=>{e.connection.removeListener("change",r)}},[e]),w.useEffect(()=>{if(!(e!=null&&e.cross))return;const r=()=>{const{phase:c}=x.current;c==="TITLE"||c==="DEAD"||c==="VICTORY"||c==="ITEM_PICKUP"||c==="FLOOR_CLEAR"?d({type:"CONFIRM"}):c==="PLAYING"&&d({type:"DASH"})};return e.cross.on("press",r),()=>{e.cross.off("press",r)}},[e]),w.useEffect(()=>{if(!(e!=null&&e.square))return;const r=()=>d({type:"BOMB"});return e.square.on("press",r),()=>{e.square.off("press",r)}},[e]),w.useEffect(()=>{if(!(e!=null&&e.triangle))return;const r=()=>d({type:"TOGGLE_PAUSE"});return e.triangle.on("press",r),()=>{e.triangle.off("press",r)}},[e]),w.useEffect(()=>{if(!(e!=null&&e.circle))return;const r=()=>d({type:"TOGGLE_INVENTORY"});return e.circle.on("press",r),()=>{e.circle.off("press",r)}},[e]),w.useEffect(()=>{var c;if(!((c=e==null?void 0:e.dpad)!=null&&c.up))return;const r=()=>d({type:"TOGGLE_MAP"});return e.dpad.up.on("press",r),()=>{e.dpad.up.off("press",r)}},[e]),w.useEffect(()=>{if(!e||!["PLAYING","ROOM_TRANSITION","FLOOR_CLEAR"].includes(t.phase))return;let c=performance.now(),T=0,I=0,g=0,O=0;const F=1e3/60;let P=0;const V=k=>{var B,re,Z,se,ue,xe,ge,oe,ee,ie,ae,$e,le,ce,Ae,Ee,me,we,X;const N=k-c;for(c=k,P=Math.min(P+N,F*3);P>=F;){const J=e.left.analog,te=e.right.analog,ke=J.magnitude>Jt?J.magnitude:0,Me=ke>0?-J.angle:0,a=te.magnitude>Qt?te.magnitude:0,i=a>0?-te.angle:0,S=e.right.trigger.state??0,U=e.left.trigger.state??0,M={up:!!((re=(B=e.dpad)==null?void 0:B.up)!=null&&re.active),down:!!((se=(Z=e.dpad)==null?void 0:Z.down)!=null&&se.active),left:!!((xe=(ue=e.dpad)==null?void 0:ue.left)!=null&&xe.active),right:!!((oe=(ge=e.dpad)==null?void 0:ge.right)!=null&&oe.active)};d({type:"TICK",dt:1/60,now:k,moveAngle:Me,moveMag:ke,aimAngle:i,aimMag:a,r2:S,l2:U,dpad:M}),P-=F}const L=x.current;if(k-T>100&&(T=k,L.phase==="PLAYING"&&L.player.hp===1?e.left.rumble(Qe(k)):e.left.rumble(0)),k-I>100){if(I=k,L.lightbarFlash&&k-L.lightbarFlash.at<260)(ee=e.lightbar)==null||ee.set({r:L.lightbarFlash.r,g:L.lightbarFlash.g,b:L.lightbarFlash.b});else if(L.phase==="PLAYING"||L.phase==="ROOM_TRANSITION"){const J=L.player.hp/Math.max(1,L.player.maxHp);if(J>.6)(ie=e.lightbar)==null||ie.set({r:20,g:200,b:80});else if(J>.3)(ae=e.lightbar)==null||ae.set({r:220,g:160,b:0});else if(L.player.hp>1)($e=e.lightbar)==null||$e.set({r:220,g:60,b:30});else{const te=Math.floor(k/180)%2;(le=e.lightbar)==null||le.set(te===0?{r:255,g:0,b:0}:{r:50,g:0,b:0})}}}k-g>200&&(g=k,(L.phase==="PLAYING"||L.phase==="ROOM_TRANSITION")&&((Ee=(Ae=(ce=e.right)==null?void 0:ce.trigger)==null?void 0:Ae.feedback)==null||Ee.set({effect:He.TriggerEffect.Weapon,start:.18,end:.5,strength:.75}),(X=(we=(me=e.left)==null?void 0:me.trigger)==null?void 0:we.feedback)==null||X.set({effect:He.TriggerEffect.Feedback,position:.25,strength:.5}))),k-O>16&&(O=k,l(J=>(J+1)%1e6)),m.current=requestAnimationFrame(V)};return m.current=requestAnimationFrame(V),()=>{var k,N;cancelAnimationFrame(m.current),(k=e.left)==null||k.rumble(0),(N=e.right)==null||N.rumble(0)}},[e,t.phase]),w.useEffect(()=>{if(!e||t.hitAt===0||t.hitAt===E.current)return;E.current=t.hitAt,bn(e),e.left.rumble(.8);const r=setTimeout(()=>{x.current.phase==="PLAYING"&&e.left.rumble(x.current.player.hp===1?Qe(performance.now()):0)},250);return()=>clearTimeout(r)},[e,t.hitAt]),w.useEffect(()=>{if(!e||t.killAt===0||t.killAt===b.current)return;const r=b.current;if(b.current=t.killAt,t.killAt-r<45)return;yn(e),e.right.rumble(.4);const c=setTimeout(()=>{e.right.rumble(0)},60);return()=>clearTimeout(c)},[e,t.killAt]),w.useEffect(()=>{e&&(t.pickupAt===0||t.pickupAt===R.current||(R.current=t.pickupAt,vn(e)))},[e,t.pickupAt]),w.useEffect(()=>{e&&(t.bombAt===0||t.bombAt===y.current||(y.current=t.bombAt,$n(e)))},[e,t.bombAt]),w.useEffect(()=>{if(!e||t.explosionAt===0||t.explosionAt===p.current)return;p.current=t.explosionAt,An(e),e.left.rumble(.6),e.right.rumble(.8);const r=setTimeout(()=>{e.left.rumble(x.current.player.hp===1?Qe(performance.now()):0),e.right.rumble(0)},220);return()=>clearTimeout(r)},[e,t.explosionAt]),w.useEffect(()=>{if(!e||t.doorClearedAt===0||t.doorClearedAt===v.current)return;v.current=t.doorClearedAt,En(e),e.right.rumble(.3);const r=setTimeout(()=>{e.right.rumble(0)},120);return()=>clearTimeout(r)},[e,t.doorClearedAt]),w.useEffect(()=>{if(e!=null&&e.playerLeds){if(t.phase==="VICTORY"){for(let r=0;r<5;r++)e.playerLeds.setLed(r,!0);return}if(t.phase==="TITLE"||t.phase==="DEAD"){e.playerLeds.clear();return}for(let r=0;r<5;r++)e.playerLeds.setLed(r,r<t.floorIndex+1)}},[e,t.floorIndex,t.phase]),w.useEffect(()=>{var c;if(!(e!=null&&e.mute))return;if(t.phase==="PAUSED"){e.mute.setLed(He.MuteLedMode.Pulse);return}if(t.phase!=="PLAYING"&&t.phase!=="ROOM_TRANSITION"){e.mute.resetLed();return}const r=(c=t.floor)==null?void 0:c.rooms.get(t.floor.currentKey);r&&!r.cleared?e.mute.setLed(He.MuteLedMode.On):e.mute.resetLed()},[e,t.phase,(G=t.floor)==null?void 0:G.currentKey,t.floor]),w.useEffect(()=>{var T,I,g,O,F,P,V,k,N,L,B,re,Z,se,ue,xe,ge;if(!e)return;const r=$.current,c=t.phase;if($.current=c,r!==c){if(c==="FLOOR_CLEAR"){wn(e),(T=e.lightbar)==null||T.set({r:255,g:255,b:255}),e.right.rumble(.4);const oe=setTimeout(()=>{e.right.rumble(0)},280);return()=>clearTimeout(oe)}if(c==="VICTORY"){Mn(e);const oe=performance.now();let ee=0;const ie=$e=>{var me;const le=($e-oe)/1e3,ce=Math.round(128+127*Math.sin(le*2.2)),Ae=Math.round(128+127*Math.sin(le*2.2+2.094)),Ee=Math.round(128+127*Math.sin(le*2.2+4.188));(me=e.lightbar)==null||me.set({r:ce,g:Ae,b:Ee}),ee=requestAnimationFrame(ie)};ee=requestAnimationFrame(ie);const ae=setTimeout(()=>cancelAnimationFrame(ee),6e3);return()=>{cancelAnimationFrame(ee),clearTimeout(ae)}}c==="DEAD"&&(kn(e),(I=e.lightbar)==null||I.set({r:120,g:0,b:0}),e.left.rumble(0),e.right.rumble(0),(F=(O=(g=e.right)==null?void 0:g.trigger)==null?void 0:O.feedback)==null||F.reset(),(k=(V=(P=e.left)==null?void 0:P.trigger)==null?void 0:V.feedback)==null||k.reset(),(N=e.mute)==null||N.resetLed()),c==="TITLE"&&(e.left.rumble(0),e.right.rumble(0),(re=(B=(L=e.right)==null?void 0:L.trigger)==null?void 0:B.feedback)==null||re.reset(),(ue=(se=(Z=e.left)==null?void 0:Z.trigger)==null?void 0:se.feedback)==null||ue.reset(),(xe=e.lightbar)==null||xe.set({r:30,g:20,b:60}),(ge=e.mute)==null||ge.resetLed()),c==="ITEM_PICKUP"&&(e.left.rumble(0),e.right.rumble(0))}},[e,t.phase]),w.useEffect(()=>()=>{var r,c,T,I,g,O,F,P,V,k,N;(r=e==null?void 0:e.left)==null||r.rumble(0),(c=e==null?void 0:e.right)==null||c.rumble(0),(g=(I=(T=e==null?void 0:e.right)==null?void 0:T.trigger)==null?void 0:I.feedback)==null||g.reset(),(P=(F=(O=e==null?void 0:e.left)==null?void 0:O.trigger)==null?void 0:F.feedback)==null||P.reset(),(V=e==null?void 0:e.lightbar)==null||V.set({r:0,g:0,b:255}),(k=e==null?void 0:e.playerLeds)==null||k.clear(),(N=e==null?void 0:e.mute)==null||N.resetLed(),e&&Ft(e),cancelAnimationFrame(m.current)},[e]);const q=!ht||!s,A=ht?s?null:"Connect a controller to play":"Requires WebHID (Chrome, Edge, Opera)",u=((Le=t.floor)==null?void 0:Le.rooms.get(t.floor.currentKey))??null,_=(u==null?void 0:u.type)==="BOSS",K=_?u==null?void 0:u.enemies.find(r=>r.kind==="boss"):null,Q=t.hitAt!==0&&performance.now()-t.hitAt<260,Y=[];for(let r=0;r<je;r++)for(let c=0;c<je;c++){const T=ve(c,r),I=(Be=t.floor)==null?void 0:Be.rooms.get(T),g=((Ye=t.floor)==null?void 0:Ye.currentKey)===T,O=I?g?"current":I.visited?"visited":"unvisited":"empty",F=(I==null?void 0:I.type)??"empty";Y.push(n.jsx(gr,{$state:O,$type:F},`mm-${T}`))}return n.jsxs(Sn,{children:[n.jsxs(Pn,{children:[n.jsx(Ln,{children:"Descent"}),n.jsx(On,{children:"Procedural roguelite. Twin-stick shoot, dodge-dash, and descend three floors of boss-gated rooms."})]}),n.jsxs(Cn,{children:[A&&n.jsx(_n,{children:n.jsx(Dn,{children:A})}),n.jsxs(Fn,{$inactive:q,children:[n.jsxs(Nn,{children:[n.jsx(Bn,{title:"HP",children:Array.from({length:t.player.maxHp},(r,c)=>n.jsx(Yn,{$alive:c<t.player.hp,$low:t.player.hp<=1&&c<t.player.hp,children:"♥"},c))}),n.jsxs(Ke,{children:["💣 ",t.player.bombs]}),n.jsxs(Ke,{children:["Floor ",t.floorIndex+1,"/3"]}),n.jsx(Un,{}),n.jsxs(Ke,{children:["Kills ",t.runStats.kills]}),n.jsxs(Ke,{children:["Rooms ",t.runStats.roomsCleared]})]}),n.jsxs(Hn,{style:{transform:(()=>{const r=performance.now();let c=0;const T=r-t.hitAt,I=r-t.explosionAt;if(t.hitAt>0&&T<250&&(c=Math.max(c,5*(1-T/250))),t.explosionAt>0&&I<400&&(c=Math.max(c,10*(1-I/400))),c<.1)return"none";const g=(Math.random()-.5)*c*2,O=(Math.random()-.5)*c*2;return`translate(${g.toFixed(1)}px, ${O.toFixed(1)}px)`})()},children:[n.jsx(Kn,{}),n.jsx(Wn,{}),n.jsx(Vn,{}),n.jsx(Xn,{}),u==null?void 0:u.pillars.map((r,c)=>n.jsx(qn,{style:{left:`${r.x*h}px`,top:`${r.y*h}px`}},`pil-${c}`)),u&&Array.from(u.neighbors).map(r=>{var F;const c=(()=>{const{dc:P,dr:V}=Xe(r);return ve(u.col+P,u.row+V)})(),T=(F=t.floor)==null?void 0:F.rooms.get(c),I=(T==null?void 0:T.type)??"COMBAT",g=ot(r),O=u.cleared;return n.jsxs(Zn,{$open:O,$kind:I,style:{left:`${g.x}px`,top:`${g.y}px`,width:`${g.w}px`,height:`${g.h}px`},children:[O&&I==="BOSS"&&n.jsx(et,{children:"!"}),O&&I==="TREASURE"&&n.jsx(et,{children:"?"}),!O&&n.jsx(et,{children:"✕"})]},`door-${r}`)}),u==null?void 0:u.pickups.map(r=>{const c=Oe[r.kind];return n.jsx(sr,{$color:c.color,style:{left:`${r.x-13}px`,top:`${r.y-13}px`},title:c.label,children:c.glyph},`pu-${r.id}`)}),u==null?void 0:u.bombs.map(r=>n.jsx(or,{$fuse:r.fuse,$exploding:r.exploding>0,style:{left:`${r.x}px`,top:`${r.y}px`}},`b-${r.id}`)),u==null?void 0:u.bullets.map(r=>n.jsx(rr,{$friendly:r.friendly,style:{left:`${r.x}px`,top:`${r.y}px`}},`bu-${r.id}`)),u==null?void 0:u.enemies.map(r=>r.kind==="boss"?n.jsx(nr,{$kind:r.kind,$radius:r.radius,$flash:r.flash,style:{left:`${r.x}px`,top:`${r.y}px`}},`en-${r.id}`):n.jsx(Lt,{$kind:r.kind,$radius:r.radius,$flash:r.flash,style:{left:`${r.x}px`,top:`${r.y}px`}},`en-${r.id}`)),u==null?void 0:u.particles.map(r=>n.jsx(ir,{style:{left:`${r.x}px`,top:`${r.y}px`,width:`${r.size}px`,height:`${r.size}px`,background:r.color,opacity:Math.max(0,r.life/r.maxLife)}},`pt-${r.id}`)),u==null?void 0:u.popups.map(r=>{const c=r.life/r.maxLife;return n.jsx(ar,{$kind:r.kind,style:{left:`${r.x}px`,top:`${r.y}px`,opacity:Math.min(1,c*2),transform:`translate(-50%, -50%) scale(${r.kind==="kill"?1+(1-c)*.3:1})`},children:r.value},`pp-${r.id}`)}),t.phase!=="TITLE"&&t.phase!=="DEAD"&&n.jsxs(n.Fragment,{children:[t.l2>.15&&n.jsx(er,{style:{left:`${t.player.x}px`,top:`${t.player.y}px`,width:`${120+t.l2*120}px`,transform:`rotate(${t.player.aimAngle}rad)`,opacity:Math.min(1,(t.l2-.15)*2)}}),n.jsx(Jn,{$invuln:t.player.invuln>.05,$dashing:t.player.dashT>0,style:{left:`${t.player.x}px`,top:`${t.player.y}px`}}),t.player.dashCooldown>0&&n.jsx(Qn,{style:{left:`${t.player.x}px`,top:`${t.player.y}px`,background:`conic-gradient(from -90deg, rgba(120, 220, 255, 0.75) ${((1-t.player.dashCooldown/Et)*360).toFixed(1)}deg, transparent 0)`}}),n.jsx(tr,{style:{left:`${t.player.x}px`,top:`${t.player.y}px`,transform:`rotate(${t.player.aimAngle}rad)`}})]}),n.jsx(Mr,{$on:Q}),t.phase==="PLAYING"&&t.player.hp===1&&n.jsx(zn,{}),t.floor&&n.jsx(xr,{children:Y}),_&&K&&n.jsx(mr,{children:n.jsx(br,{$ratio:K.hp/K.maxHp})}),t.phase==="TITLE"&&n.jsxs(Ce,{$dim:!0,children:[n.jsx(lr,{children:"DESCENT"}),n.jsxs(Te,{children:["Twin-stick. R2 fires. L2 focuses.",n.jsx("br",{}),"× to dash · □ for a bomb · △ pauses · ○ inventory",n.jsx("br",{}),"Clear three floors. Don't die."]}),n.jsx(We,{children:"Press × to begin"})]}),t.phase==="PAUSED"&&!t.showInventory&&n.jsxs(Ce,{$dim:!0,children:[n.jsx(hr,{children:"PAUSED"}),n.jsx(Te,{style:{marginTop:16},children:"△ to resume"})]}),t.phase==="ITEM_PICKUP"&&t.pendingPickup&&n.jsxs(Ce,{$dim:!0,children:[n.jsxs(fr,{children:[Oe[t.pendingPickup.kind].glyph," ",Oe[t.pendingPickup.kind].label.toUpperCase()]}),n.jsx(Te,{children:Oe[t.pendingPickup.kind].desc}),n.jsx(We,{children:"× to pick up"})]}),t.phase==="FLOOR_CLEAR"&&n.jsxs(Ce,{$dim:!0,children:[n.jsxs(dr,{children:["FLOOR ",t.floorIndex+1," CLEAR"]}),n.jsx(Te,{style:{marginTop:16},children:"× to descend"})]}),t.phase==="DEAD"&&n.jsxs(Ce,{$dim:!0,children:[n.jsx(cr,{children:"YOU DIED"}),n.jsxs(Te,{children:["Floor ",t.floorIndex+1," ·"," ",t.runStats.roomsCleared," rooms ·"," ",t.runStats.kills," kills"]}),n.jsx(We,{children:"× to try again"})]}),t.phase==="VICTORY"&&n.jsxs(Ce,{$dim:!0,children:[n.jsx(pr,{children:"ASCENDED"}),n.jsxs(Te,{children:[t.runStats.kills," kills · ",t.runStats.roomsCleared," ","rooms cleared",n.jsx("br",{}),"Items: ",Object.values(t.player.items).reduce((r,c)=>r+c,0)]}),n.jsx(We,{children:"× to descend again"})]}),t.showInventory&&t.phase!=="TITLE"&&n.jsxs(yr,{children:[n.jsx(vr,{children:"INVENTORY"}),n.jsx($r,{children:Object.keys(Oe).map(r=>{const c=Oe[r],T=t.player.items[r]??0;return n.jsxs(Ar,{$owned:T>0,children:[n.jsx(Er,{$color:c.color,children:c.glyph}),n.jsxs(wr,{children:[c.label,n.jsx("div",{style:{fontSize:10,color:"rgba(191,204,214,0.5)"},children:c.desc})]}),n.jsxs(kr,{children:["×",T]})]},r)})}),n.jsx(Te,{style:{marginTop:20},children:"○ to close"})]})]}),(t.phase==="PLAYING"||t.phase==="ROOM_TRANSITION"||t.phase==="PAUSED"||t.phase==="ITEM_PICKUP")&&n.jsxs(ur,{children:[n.jsxs("span",{children:["Room ",((Ue=t.floor)==null?void 0:Ue.currentKey)??"-"," ",u!=null&&u.cleared?"· cleared":`· ${(u==null?void 0:u.enemies.length)??0} enemies`]}),n.jsxs("span",{children:["Dash ",t.player.dashCooldown>0?"cd":"ready"]}),n.jsxs("span",{children:["Items"," ",Object.values(t.player.items).reduce((r,c)=>r+c,0)]})]})]})]}),n.jsxs(Tr,{children:[n.jsx(At,{children:"Controller Features"}),n.jsxs(Ir,{children:[n.jsxs("li",{children:[n.jsx("strong",{children:"Twin-stick"})," - ",n.jsx("code",{children:"left.analog"})," moves,"," ",n.jsx("code",{children:"right.analog"})," aims. If the right stick is dead, the D-pad takes over as cardinal aim - showing off"," ",n.jsx("code",{children:"Momentary.active"})," as a readable boolean."]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Analog fire rate"})," - ",n.jsx("code",{children:"R2"}),"'s"," ",n.jsx("code",{children:".state"})," maps to two fire-rate tiers: a slow trickle past 20% pull, full auto past 60%. Trigger uses"," ",n.jsx("code",{children:"TriggerEffect.Weapon"})," for a click-stop feel so both tiers are physically distinguishable."]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Focus trigger"})," - ",n.jsx("code",{children:"L2"})," halves movement speed (for precise weaving) with a mild resistance via"," ",n.jsx("code",{children:"TriggerEffect.Feedback"}),' - an always-on "hold this for a benefit" button.']}),n.jsxs("li",{children:[n.jsx("strong",{children:"Cross - dash"})," with iframes. Press direction +"," ",n.jsx("code",{children:"×"})," to phase through a bullet wall or close a gap. The iframes end mid-dash, so it's reactive, not a panic button."]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Square - bomb"}),", Circle - inventory, Triangle - pause, D-pad Up - full map toggle."]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Left rumble"}),` - continuous low heartbeat when HP drops to 1, and a strong pulse whenever you take damage. Two channels of meaning on one motor: a peripheral "you're hurting" cue and an acute "you got hit" cue.`]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Right rumble"})," - short tap on each enemy kill, tighter tap on door-unlock when a room clears, and a heavy dual-motor thump on bomb detonation (the only moment both motors fire together)."]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Lightbar"})," - HP color: green → yellow → red, flashing red at 1 HP. Purple burst on item pickup, white on floor clear, rainbow on final victory."]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Player LEDs"})," - current floor (1-3) with all five lit on victory."]}),n.jsxs("li",{children:[n.jsx("strong",{children:"Mute LED"}),' - solid when the current room still has enemies; dark once cleared. A glanceable "can I leave?" indicator. Pulses during pause.']}),n.jsxs("li",{children:[n.jsx("strong",{children:"Speaker"})," - short 1kHz click on enemy kills, 100Hz hit thump, ascending arpeggio on item pickup, low thud on bomb detonation, four-note floor clear, five-note ascended fanfare."]})]}),n.jsx(At,{children:"Implementation Notes"}),n.jsx("p",{children:"Procedural floor generation is a random walk on a 5×5 logical grid. Pick a start cell on the left edge, walk to random unvisited neighbors until we have 6-9 rooms, then run BFS from start to find the farthest reachable cell and tag it as the boss. A random non-start, non-boss cell becomes the treasure room. All of it runs in a few hundred lines; no dungeon generator libraries needed."}),n.jsx(Je,{code:`function generateFloor(floorIndex) {
  const target = 6 + floorIndex + randInt(0, 2);
  const visited = new Map();
  const conns = new Map();
  let cursor = { col: 0, row: 2 };
  visited.set(key(cursor), cursor);
  conns.set(key(cursor), new Set());

  while (visited.size < target) {
    const dirs = shuffle(["N", "S", "E", "W"]);
    for (const d of dirs) {
      const next = step(cursor, d);
      if (inBounds(next) && !visited.has(key(next))) {
        visited.set(key(next), next);
        conns.set(key(next), new Set([oppositeDir(d)]));
        conns.get(key(cursor)).add(d);
        cursor = next;
        break;
      }
    }
  }

  // BFS from start to pick farthest cell as boss.
  const dists = bfs(key(start), conns);
  const bossKey = argmax(dists);
  return { visited, conns, bossKey };
}`}),n.jsxs("p",{children:["Enemy AI is four pure per-tick functions:"," ",n.jsx("code",{children:"updateFly"}),", ",n.jsx("code",{children:"updateShooter"}),","," ",n.jsx("code",{children:"updateTurret"}),", ",n.jsx("code",{children:"updateCharger"}),", plus a phased ",n.jsx("code",{children:"updateBoss"}),". Each takes an enemy and a context (player, dt, bullet sink) and returns the next enemy. No side effects: testable in isolation, composable, easy to add a fifth type."]}),n.jsx(Je,{code:`function updateCharger(e, ctx) {
  // 0 = pursue, 1 = windup (locked-on), 2 = charge, 3 = rest
  if (e.phase === 0) {
    const a = angleTo(e, ctx.player);
    e.vx = Math.cos(a) * 120;
    e.vy = Math.sin(a) * 120;
    if (dist(e, ctx.player) < 160) {
      e.phase = 1;
      e.timer = 0.85;
      e.targetX = ctx.player.x;
      e.targetY = ctx.player.y;
    }
  } else if (e.phase === 1) {
    e.timer -= ctx.dt;
    e.flash = 1 - e.timer / 0.85;
    if (e.timer <= 0) {
      const a = angleTo(e, { x: e.targetX, y: e.targetY });
      e.vx = Math.cos(a) * 400;
      e.vy = Math.sin(a) * 400;
      e.phase = 2;
      e.timer = 0.3;
    }
  }
  // ... phases 2 & 3
  return e;
}`}),n.jsxs("p",{children:["Items stack as typed counters on the player. Firing reads a computed stats object (",n.jsx("code",{children:"damage"}),", ",n.jsx("code",{children:"fireRateMult"}),", ",n.jsx("code",{children:"homing"}),", ",n.jsx("code",{children:"pierce"}),") so the bullet-spawn code doesn't care whether you have zero items or thirty. Adding a seventh item is one entry in the ",n.jsx("code",{children:"ITEM_DEFS"})," table plus a few lines in ",n.jsx("code",{children:"computePlayerStats"}),"."]}),n.jsx(Je,{code:`function computePlayerStats(p) {
  return {
    damage: 1 + (p.items.damage ?? 0),
    speed: 220 + 40 * (p.items.speed ?? 0),
    fireRateMult: Math.pow(1.5, p.items.rapid ?? 0),
    homing: (p.items.homing ?? 0) > 0,
    pierce: (p.items.pierce ?? 0) > 0,
  };
}`}),n.jsxs("p",{children:["The whole game is a single reducer over one ",n.jsx("code",{children:"GameState"})," ","tree, fixed 60fps accumulator, no mutation in the hot path. The rendering layer is styled-components with ",n.jsx("code",{children:"left"}),"/",n.jsx("code",{children:"top"})," inline styles on each entity - not canvas. For a few hundred entities it's fine and diff'd by key cheaply."]})]})]})};export{Pr as default};
