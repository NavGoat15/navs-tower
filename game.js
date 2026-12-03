(()=>{
'use strict';
/* ============================ constants ============================ */
const W=390;let H=844,VH=844,OY=0; // VH: visible height (follows the phone), H: world height, OY: world rows cropped off the top on short phones
const CX=195,CY=540;                 // tower / player (low on screen so enemies have room to march)
const WL=85,WR=305,WT=430,WB=650;    // compound outer rect
const WALL_T=16,GATE_HALF=26,TOWER_R=32;
const HUD_COIN=[36,42];
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
const lerpAng=(a,b,t)=>a+angDiff(a,b)*t;
const fmt=n=>n>=10000?Math.round(n/1000)+'k':String(Math.floor(n));

/* ============================ data ============================ */
const WEAPONS={
  pistol  :{tier:0,name:'Pistol',          desc:'Reliable sidearm.',                          cost:0,   dmg:10, rate:3,   range:250,pellets:1,spread:.03,speed:720, pierce:0, len:17,hand:6, fsz:18},
  dual    :{tier:1,name:'Dual Pistols',    desc:'Two guns blazing. Twice the lead.',          cost:90,  dmg:9,  rate:3.6, range:250,pellets:2,spread:.05,speed:740, pierce:0, len:17,hand:6, fsz:18,dual:true},
  shotgun :{tier:1,name:'Shotgun',         desc:'Spread shot — shreds up close.',             cost:150, dmg:7,  rate:1.2, range:180,pellets:6,spread:.42,speed:620, pierce:0, len:26,hand:14,fsz:26,shake:2.2,shell:'#d6453a',cs:3.6},
  smg     :{tier:2,name:'Submachine Gun',  desc:'A storm of light, fast rounds.',             cost:240, dmg:5,  rate:13,  range:230,pellets:1,spread:.11,speed:800, pierce:0, len:23,hand:13,fsz:14,fl:.05},
  cryo    :{tier:2,name:'Cryo Blaster',    desc:'Icy shards pierce and slow everything hit.', cost:280, dmg:7,  rate:6,   range:220,pellets:1,spread:.06,speed:700, pierce:2, len:28,hand:15,fsz:0, kind:'ice',nocase:true,slow:1.2},
  ar      :{tier:2,name:'Assault Rifle',   desc:'Rapid fire, long reach.',                    cost:320, dmg:8,  rate:9,   range:280,pellets:1,spread:.07,speed:880, pierce:0, len:30,hand:16,fsz:16,fl:.05},
  crossbow:{tier:3,name:'Repeater Crossbow',desc:'Heavy bolts punch through whole lines.',    cost:450, dmg:55, rate:1.5, range:340,pellets:1,spread:.01,speed:1100,pierce:4, len:30,hand:14,fsz:0, kind:'arrow',nocase:true},
  sniper  :{tier:3,name:'Sniper Rifle',    desc:'Huge damage, pierces enemies.',              cost:600, dmg:85, rate:.9,  range:520,pellets:1,spread:0,  speed:1500,pierce:3, len:44,hand:14,fsz:30,shake:3,bul:{glow:'rgba(120,200,255,.6)',core:'#eaf7ff',w:2.2,tl:.05}},
  flame   :{tier:4,name:'Flamethrower',    desc:'Roasts everything in front of you.',         cost:800, dmg:5,  rate:24,  range:150,pellets:1,spread:.22,speed:360, pierce:99,len:31,hand:17,fsz:22,fl:.05,kind:'flame',nocase:true},
  minigun :{tier:4,name:'Minigun',         desc:'Bullet hose. Melts everything.',             cost:1200,dmg:7,  rate:18,  range:310,pellets:1,spread:.13,speed:920, pierce:0, len:34,hand:19,fsz:15,fl:.05},
  rocket  :{tier:5,name:'Rocket Launcher', desc:'Explosive rockets with a huge blast.',       cost:1800,dmg:150,rate:1.1, range:340,pellets:1,spread:.02,speed:520, pierce:0, len:36,hand:16,fsz:30,shake:3.5,splash:62,kind:'rocket',nocase:true},
  arc     :{tier:5,name:'Arc Caster',      desc:'Lightning leaps between up to 5 enemies.',   cost:2200,dmg:70, rate:2.2, range:300,pellets:1,spread:0,  speed:0,   pierce:0, len:30,hand:16,fsz:0, kind:'arc',nocase:true,chain:5},
  laser   :{tier:6,name:'Laser Rifle',     desc:'Searing beams slice through whole ranks.',   cost:2600,dmg:24, rate:8,   range:360,pellets:1,spread:.01,speed:2400,pierce:5, len:32,hand:17,fsz:16,fl:.05,nocase:true,bul:{glow:'rgba(255,60,90,.6)',core:'#ffd0d8',w:2.4,tl:.03}},
  railgun :{tier:7,name:'Railgun',         desc:'One shot tears through everything.',         cost:3800,dmg:480,rate:.6,  range:600,pellets:1,spread:0,  speed:3000,pierce:99,len:46,hand:18,fsz:34,shake:4,nocase:true,bul:{glow:'rgba(110,230,255,.65)',core:'#ffffff',w:3.4,tl:.08}},
  plasma  :{tier:8,name:'Plasma Cannon',   desc:'Blazing orbs that detonate on impact.',      cost:5500,dmg:240,rate:1.8, range:330,pellets:1,spread:.03,speed:640, pierce:0, len:38,hand:18,fsz:28,shake:3,splash:85,kind:'plasma',nocase:true},
  void    :{tier:9,name:'Void Reaper',     desc:'Tears reality apart. The ultimate weapon.',  cost:8000,dmg:75, rate:4,   range:440,pellets:3,spread:.3, speed:1100,pierce:4, len:40,hand:18,fsz:30,shake:2.5,nocase:true,bul:{glow:'rgba(176,100,255,.65)',core:'#f3d9ff',w:3,tl:.05}}
};
const MUZ={};for(const k in WEAPONS)MUZ[k]=10+WEAPONS[k].len;
const ET={
  soldier:{hp:30, spd:42,dmg:7, rate:1.0,r:9, coin:10,color:'#c23a2e',pad:'#8f241c',helm:'#aab3bd'},
  scout  :{hp:18, spd:82,dmg:4, rate:.7, r:8, coin:8, color:'#3f8f4a',pad:'#2b6334',helm:'#2f7a3c'},
  knight :{hp:110,spd:32,dmg:14,rate:1.1,r:11,coin:24,color:'#6f7a8c',pad:'#4d5666',helm:'#c8d0da'},
  brute  :{hp:650,spd:24,dmg:42,rate:1.7,r:18,coin:130,color:'#5a3068',pad:'#3a1d45',helm:'#35383f'},
  slinger:{hp:26, spd:40,dmg:9, rate:.5, r:9, coin:14,color:'#a8742a',pad:'#6b4a1c',helm:'#c8a46a',ranged:130},   // stops short and lobs rocks at the gate
  bomber :{hp:22, spd:66,dmg:45,rate:1,  r:9, coin:14,color:'#3a3a40',pad:'#222228',helm:'#e2514b',bomb:true},   // runs at the gate and blows up; shot down, it blasts its friends
  shaman :{hp:45, spd:34,dmg:5, rate:1,  r:10,coin:22,color:'#2f8f8a',pad:'#1f5f5c',helm:'#7affc8',heal:true},   // heals everyone near it: kill it first
  boss   :{hp:1000,spd:20,dmg:55,rate:1.5,r:25,coin:400,color:'#4a1a10',pad:'#6a2a14',helm:'#2a2a30'}
};
const chHard=()=>CH.idx>=3?CH.idx-2:0;
const chPow=()=>(1+.2*(CH.idx-1))*CH.hp*(1+.15*chHard());       // enemy toughness at the start of this chapter
const hpMul=w=>chPow()*(1+Math.min(.8,WAVEHP+WAVEHPC*CH.idx)*(w-1));   // climbs every wave: gently in early chapters, steeply later
const dmgMul=w=>(1+.12*(CH.idx-1))*(1+.1*chHard())*(1+.07*(w-1));   // enemy damage at wave w
const lag=()=>1/(1+LAG*Math.pow(CH.idx-1,LEXP));   // your defences grow a little slower than the enemy every chapter: hero upgrades close the gap
const LEXP=1.6,LAG=.025,COINW=.03,COINC=.01,WAVEHP=.1,WAVEHPC=.02,COINM=.5;   // balance (tuned with the playtest bot): defence lag, coin growth per wave/chapter, enemy HP growth per wave, coins per kill
const lvMul=()=>chPow()/.6*lag()*(1+.02*haveLv());   // chapter power (1 in chapter 1) for hero, towers and abilities; hero upgrades add 2% each
const WALLS=[
  {name:'Wood Palisade',  hp:160, cost:0,   c1:'#8a5a2b',c2:'#5e3b1a',c3:'#b3813f',thorn:0},
  {name:'Stone Wall',     hp:380, cost:120, c1:'#8f9298',c2:'#5d6066',c3:'#b9bcc2',thorn:0},
  {name:'Iron-Banded Wall',hp:800,cost:320, c1:'#62676f',c2:'#3a3e45',c3:'#8b919b',thorn:3},
  {name:'Steel Bastion',  hp:1500,cost:750, c1:'#6f8aa5',c2:'#42576c',c3:'#a9c3dc',thorn:6},
  {name:'Royal Fortress', hp:2600,cost:1600,c1:'#b9a35a',c2:'#7a6730',c3:'#ecd98f',thorn:12}
];
const ARCHER_SLOTS=[
  {name:'Gate · Left',        x:CX-GATE_HALF-17,y:WT+6},
  {name:'Gate · Right',       x:CX+GATE_HALF+17,y:WT+6},
  {name:'Corner · Top-Left',  x:WL+3, y:WT+3},
  {name:'Corner · Top-Right', x:WR-3, y:WT+3},
  {name:'Corner · Bottom-Left', x:WL+3,y:WB-3},
  {name:'Corner · Bottom-Right',x:WR-3,y:WB-3}
];
const CANNON_SLOTS=[
  {name:'West Wall',  x:WL+4,y:CY,def:Math.PI},
  {name:'East Wall',  x:WR-4,y:CY,def:0},
  {name:'South Wall', x:CX,  y:WB-4,def:Math.PI/2}
];
const archerStat=l=>({dmg:12*(1+.55*(l-1))*lvMul(),rate:1.1+.18*(l-1),range:175+14*(l-1)});
const cannonStat=l=>({dmg:50*(1+.6*(l-1))*lvMul(),rate:.42+.04*(l-1),range:275+10*(l-1),splash:38+5*(l-1)});
const frostStat=l=>({dmg:6*(1+.5*(l-1))*lvMul(),rate:.9+.12*(l-1),range:165+12*(l-1),slow:1.4+.3*(l-1),splash:28+4*(l-1)});
const teslaStat=l=>({dmg:30*(1+.55*(l-1))*lvMul(),rate:.6+.07*(l-1),range:210+10*(l-1),chain:2+l});
// each slot can hold one of two tower kinds, picked when it is built
const KINDS={archer:{name:'Archer Tower',ic:'bow',stat:archerStat,desc:'Fast arrows. Great against scouts and soldiers.'},
  frost:{name:'Frost Tower',ic:'frost',stat:frostStat,desc:'Ice shards slow a whole group. Pairs with cannons.'},
  cannon:{name:'Cannon',ic:'bomb',stat:cannonStat,desc:'Slow, heavy shells with splash damage on crowds.'},
  tesla:{name:'Tesla Coil',ic:'bolt',stat:teslaStat,desc:'Lightning chains through several enemies at once.'}};
const archerCost=l=>l===0?90:Math.round(80*Math.pow(1.7,l-1)/10)*10;
const cannonCost=l=>l===0?220:Math.round(150*Math.pow(1.8,l-1)/10)*10;
const upCost=l=>Math.round(50*Math.pow(1.55,l)/10)*10;
const abCost=l=>Math.round(200*Math.pow(1.9,l)/10)*10;      // ability upgrades (this battle only)
const spikeCost=l=>Math.round(250*Math.pow(1.9,l)/10)*10;
const spikeDps=l=>10*(1+.7*(l-1))*lvMul();                   // per second, to every enemy hacking at the gate
const towerCost=l=>Math.round(100*Math.pow(1.8,l)/10)*10;
const MAXUP=12,MAXTUR=8,MAXTOWER=5,MAXAB=5,MAXSPIKE=5;

/* ============================ run state ============================ */
const Acc=()=>App.A;
const wup=()=>Acc().hup||{};   // permanent hero upgrades bought in the Hero tab: they apply to every weapon
const haveLv=()=>{const a=wup();return (a.dmg||0)+(a.rate||0)+(a.range||0)+(a.crit||0)};
const save=()=>App.save();
let CH=App.chapter(0);
let HARD=0;   // 0..1: how far the weapon's permanent upgrades fall short of what this chapter expects (set when a battle starts)
const hd=()=>HARD*Math.min(1,P.wave/3);   // the penalty ramps in over the first 3 waves, so there is time to build before it bites
function newRun(consume){
  const a=Acc(),sw=a.weapons[a.startWeapon]?a.startWeapon:'pistol',cons=consume?App.takeConsumables():{};
  return {coins:150+10*(CH.idx-1)+(cons.head?200:0),weapon:sw,owned:{[sw]:true},up:{dmg:0,rate:0,range:0},abl:[0,0,0],spike:0,wall:1,tower:0,archers:[0,0,0,0,0,0],cannons:[0,0,0],akind:ARCHER_SLOTS.map(()=>'archer'),ckind:CANNON_SLOTS.map(()=>'cannon'),wave:1,shield:!!cons.shield};
}
let P=newRun(false);
// walls and keep grow with the chapter's enemy damage, so late chapters are not lost before the first wave
const gateMax=()=>Math.round(WALLS[P.wall-1].hp*dmgMul(1));
const towerMax=()=>Math.round((300+250*P.tower)*(P.shield?1.25:1)*dmgMul(1));
const upOf=()=>P.up;   // battle training works with whichever weapon the hero holds
// battle training and hero upgrades ADD together (they used to multiply and snowball); range grows slowly (+1% a level, +35% at most) so the hero cannot shoot enemies the moment they appear
const wstats=()=>{const w=WEAPONS[P.weapon],u=upOf(),a=wup(),pw=chPow()/.6*lag();return{dmg:w.dmg*pw*(1+.15*u.dmg+.08*(a.dmg||0))*(1+(App.skinBonus().dmg||0)),rate:w.rate*(1+.08*u.rate+.06*(a.rate||0)),range:w.range*Math.min(1.35,1+.01*u.range+.01*(a.range||0))}};

/* ============================ state ============================ */
const S={};
function resetRuntime(){
  Object.assign(S,{
    state:'break',timer:10,gateHp:gateMax(),towerHp:towerMax(),paused:false,shopOpen:false,shake:0,time:0,
    enemies:[],bullets:[],balls:[],rocks:[],parts:[],coins:[],corpses:[],decals:[],spawnQ:[],spawnT:0,waveTotal:0,waveKilled:0,combo:0,comboT:0,rush:false,boss:null,
    pl:{ang:-Math.PI/2,recoil:0,flash:0,cool:0,spin:0,spinV:0},run:{kills:0,coins:0,gold:0,gems:0,crits:0,t:0},ab:[30,40,45].map(m=>({cd:0,max:m})),meteors:[],amb:S.amb||[],speed:1,
    banner:null,gateFlash:0,towerFlash:0,breached:false,
    ar:ARCHER_SLOTS.map(()=>({ang:-Math.PI/2,cd:rand(0,.6),draw:0})),
    cn:CANNON_SLOTS.map(s=>({ang:s.def,cd:rand(0,1),rec:0}))
  });
}
resetRuntime();
let T=0;               // real-time clock for ambient animation
const ptr={down:false,x:CX,y:0,ui:false};

/* ============================ dom / layout ============================ */
const cv=document.getElementById('cv'),ctx=cv.getContext('2d'),frame=document.getElementById('frame');
const $=id=>document.getElementById(id);
let dpr=1,kScale=1;
function resize(){
  // iPhone home-screen apps report innerHeight short by the status bar, leaving a gap at the bottom: use the real screen size there
  const sa=navigator.standalone===true; // iOS-only flag
  const vw=sa?Math.min(screen.width,screen.height):innerWidth,vh=sa?Math.max(screen.width,screen.height):innerHeight;let w,h;
  const desktop=vw/vh>.62;
  if(desktop){VH=844;h=Math.min(vh-28,920);w=h*W/VH;frame.classList.add('phone')}
  // fill the phone: width stays 390 units, height stretches to the screen (clamped so the layout still fits)
  else{frame.classList.remove('phone');VH=Math.round(Math.min(1000,Math.max(640,W*vh/vw)));w=vw;h=w*VH/W;if(h>vh){h=vh;w=h*W/VH}}
  // iOS home-screen apps only paint up to the short innerHeight, so stretch the page itself to the real screen
  if(sa)for(const el of[document.documentElement,document.body])el.style.height=vh+'px';
  H=Math.max(VH,840);OY=H-VH; // short phones: crop empty grass off the top so the castle keeps clear of the bottom buttons
  document.documentElement.style.setProperty('--H',VH+'px');
  frame.style.width=w+'px';frame.style.height=h+'px';
  if(desktop)frame.style.position=frame.style.left=frame.style.top='';else Object.assign(frame.style,{position:'fixed',top:'0px',left:(vw-w)/2+'px'}); // pin to the top-left so nothing centers it off-screen
  kScale=w/W;document.documentElement.style.setProperty('--u',kScale+'px');frame.style.setProperty('--k',kScale);
  dpr=Math.min(window.devicePixelRatio||1,3);
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  buildBg();wallC.length=0;
}
addEventListener('resize',resize);

/* ============================ audio ============================ */
let AC=null,muted=false,noiseBuf=null;const lastSfx={};
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume()}
function tone(f,d,type='square',v=.08,slide=0,delay=0){
  if(!AC||muted)return;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02);
}
function noise(d,v=.15,fq=800,type='highpass'){
  if(!AC||muted)return;
  if(!noiseBuf){noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const a=noiseBuf.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noiseBuf;f.type=type;f.frequency.value=fq;
  g.gain.setValueAtTime(v,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);s.connect(f);f.connect(g);g.connect(AC.destination);s.start(0,Math.random()*.5,d+.05);
}
const LIM={shot:35,arrow:60,hit:55,coin:40,die:60,gate:120,tower:150,boom:80};
function sfx(n,a){
  if(!AC||muted)return;const now=performance.now();if(LIM[n]&&lastSfx[n]&&now-lastSfx[n]<LIM[n])return;lastSfx[n]=now;
  switch(n){
    case'shot':
      if(a==='shotgun'){noise(.25,.35,300);tone(140,.18,'sawtooth',.12,-90)}
      else if(a==='sniper'){noise(.35,.4,200);tone(300,.3,'sawtooth',.14,-250)}
      else if(a==='smg'){noise(.06,.15,1100);tone(300,.05,'square',.04,-160)}
      else if(a==='crossbow'){noise(.06,.1,1500);tone(520,.12,'triangle',.07,-320)}
      else if(a==='flame'){noise(.14,.2,450,'bandpass')}
      else if(a==='rocket'){noise(.3,.35,250,'lowpass');tone(110,.25,'sawtooth',.1,-60)}
      else if(a==='laser'){tone(1500,.1,'sawtooth',.05,-1100)}
      else if(a==='railgun'){noise(.3,.3,2500);tone(2000,.25,'sawtooth',.08,-1700)}
      else if(a==='plasma'){tone(320,.2,'sine',.1,220);tone(120,.25,'sawtooth',.07,-60)}
      else if(a==='void'){noise(.2,.2,400);tone(90,.3,'sawtooth',.1,-40);tone(700,.18,'square',.05,-500)}
      else if(a==='minigun'){noise(.07,.12,900);tone(220,.05,'square',.04,-120)}
      else if(a==='cryo'){noise(.08,.12,2500);tone(1200,.08,'sine',.05,600)}
      else if(a==='arc'){noise(.12,.25,3000);tone(1800,.1,'sawtooth',.05,-1400);tone(90,.12,'square',.05,-30)}
      else if(a==='ar'){noise(.09,.2,700);tone(260,.07,'square',.05,-160)}
      else{noise(.1,.22,900);tone(380,.09,'square',.06,-280)}break;
    case'arrow':tone(900,.1,'triangle',.05,-500);break;
    case'hit':tone(210,.06,'triangle',.05,-100);break;
    case'die':tone(320,.18,'triangle',.07,-250);break;
    case'coin':tone(1250,.07,'sine',.06,300);tone(1650,.09,'sine',.05,200,.05);break;
    case'cannon':noise(.4,.45,150,'lowpass');tone(120,.3,'sawtooth',.15,-90);break;
    case'boom':noise(.5,.4,250,'lowpass');tone(80,.35,'sine',.2,-50);break;
    case'gate':noise(.12,.2,200,'lowpass');tone(95,.1,'square',.07,-40);break;
    case'tower':noise(.2,.3,200,'lowpass');tone(70,.2,'sawtooth',.1,-30);break;
    case'buy':tone(660,.1,'square',.06);tone(880,.1,'square',.06,0,.08);tone(1320,.14,'square',.06,0,.16);break;
    case'no':tone(160,.18,'sawtooth',.07,-60);break;
    case'wave':tone(196,.4,'sawtooth',.08);tone(294,.5,'sawtooth',.08,0,.2);break;
    case'clear':tone(523,.12,'square',.06);tone(659,.12,'square',.06,0,.1);tone(784,.25,'square',.06,0,.2);break;
    case'over':tone(300,.6,'sawtooth',.1,-250);tone(200,.8,'sawtooth',.1,-150,.3);break;
  }
}

/* ============================ drawing helpers ============================ */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fillRR(c,x,y,w,h,r,f){rr(c,x,y,w,h,r);c.fillStyle=f;c.fill()}
function circ(c,x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
function ell(c,x,y,rx,ry,f,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fillStyle=f;c.fill()}
function bar(c,x,y,w,h,f,col,bg='rgba(0,0,0,.55)'){fillRR(c,x-w/2-1.5,y-1.5,w+3,h+3,(h+3)/2,bg);if(f>0)fillRR(c,x-w/2,y,Math.max(h,w*f),h,h/2,col)}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- guns (origin at hand grip, facing +x) ---------- */
function drawGun(c,k,spin=0){
  const R=(x,y,w,h,r,f)=>fillRR(c,x,y,w,h,r,f);
  if(k==='pistol'){R(-3,-2.6,15,5.2,1.6,'#2b2f36');R(3,-2,9,2.2,1,'#b5bec8');R(11,-1.3,6,2.6,1,'#4a4f58')}
  else if(k==='dual'){for(const oy of[-4.5,4.5]){R(-3,oy-2.6,15,5.2,1.6,'#2b2f36');R(3,oy-2,9,2.2,1,'#e0b73c');R(11,oy-1.3,6,2.6,1,'#4a4f58')}}
  else if(k==='smg'){R(-8,-3,9,6,2,'#2f343c');R(-2,-3.2,19,6.4,2,'#3a404a');R(4,2,5,10,1.5,'#555d68');R(0,-4.4,10,1.6,.8,'#ff9a3c');R(15,-1.3,8,2.6,1,'#8c929b');R(21,-2.2,2.6,4.4,1,'#555')}
  else if(k==='crossbow'){R(-10,-2.6,12,5.2,2,'#7a4a22');R(0,-2.2,22,4.4,1.5,'#4a2f18');R(15,-12.5,3.2,25,1.6,'#2c3a24');
    c.strokeStyle='#e8dcc0';c.lineWidth=1;c.beginPath();c.moveTo(16.6,-12);c.lineTo(7,0);c.lineTo(16.6,12);c.stroke();
    R(4,-.9,22,1.8,.9,'#cfd5dc');c.fillStyle='#d83a2e';c.beginPath();c.moveTo(30,0);c.lineTo(25,-2.6);c.lineTo(25,2.6);c.fill()}
  else if(k==='shotgun'){R(-12,-3,11,6,2,'#7a4a22');R(-3,-2.4,16,4.8,1.5,'#2b2f36');R(8,-3.6,10,7.2,2.5,'#9a6330');R(12,-1.7,14,3.4,1,'#6c727c');R(12,-1.7,14,1.2,.6,'#a0a8b2')}
  else if(k==='ar'){R(-14,-3,10,6,2,'#3a3f48');R(-6,-3.4,26,6.8,2,'#2d3139');R(6,1.5,6,8,1.5,'#4a4f58');R(8,-4.8,6,2,1,'#ff9a3c');R(20,-1.4,10,2.8,1,'#8c929b');R(28,-2.4,3,4.8,1,'#555');R(-2,-2.4,14,1.6,.8,'#59606b')}
  else if(k==='sniper'){R(-18,-3.2,12,6.4,2.4,'#6b4a2b');R(-8,-2.8,30,5.6,2,'#3b4a3b');R(22,-1.3,22,2.6,1,'#7a808a');R(40,-2.4,4,4.8,1,'#333');R(2,-6.4,16,4,2,'#15181d');circ(c,18,-4.4,2.2,'#7fd0ff');circ(c,2,-4.4,1.8,'#7fd0ff')}
  else if(k==='flame'){circ(c,-9,0,6.5,'#c43b2a');circ(c,-9,0,3.5,'#e8715f');R(-4,-3,24,6,2,'#3a3f48');R(18,-2.4,12,4.8,1.5,'#888');R(28,-3,3,6,1,'#444');circ(c,32,0,2.4,'#ffb347');circ(c,32,0,1.2,'#fff3b0')}
  else if(k==='rocket'){R(-14,-5,16,10,3,'#4a5a2a');R(-4,-5.4,30,10.8,4,'#5a6a38');R(24,-6,8,12,3,'#3a4524');R(8,-7.6,6,3,1,'#2d3139');R(2,-5.4,3,10.8,0,'#ffd54a');circ(c,34,0,3.4,'#e2514b')}
  else if(k==='laser'){R(-10,-3,12,6,2,'#2a3a5a');R(0,-3.4,22,6.8,2.5,'#c8d4e8');R(2,-1,16,2,1,'#ff4d6d');R(20,-2,10,4,1.5,'#5a6a8a');R(6,2,5,8,1.5,'#2a3a5a');circ(c,30,0,2.2,'#ff4d6d')}
  else if(k==='railgun'){R(-14,-3.4,12,6.8,2.4,'#2a2f3a');R(-4,-4,22,8,2,'#3a4a5a');R(16,-4.6,30,2.2,1,'#8fe8ff');R(16,2.4,30,2.2,1,'#8fe8ff');R(16,-1,28,2,1,'#fff');R(8,-5.4,2.6,10.8,1,'#5ef2ff');R(12,-5.4,2.6,10.8,1,'#5ef2ff')}
  else if(k==='plasma'){R(-12,-5,12,10,3,'#3a2a5a');R(-2,-6,22,12,4,'#5a3a9a');R(18,-4,12,8,2,'#2a2040');R(2,-7.4,8,2.4,1,'#7affc8');circ(c,32,0,5,'#7affc8');circ(c,32,0,2.5,'#fff')}
  else if(k==='void'){R(-14,-3,14,6,2.4,'#1a0f2a');R(-2,-3.6,22,7.2,2.4,'#2a1646');R(18,-2.4,18,4.8,1.6,'#4a2a7a');R(4,-5,12,2,1,'#b064ff');R(4,3,12,2,1,'#b064ff');circ(c,8,0,3,'#e0a8ff');c.fillStyle='#b064ff';c.beginPath();c.moveTo(32,-3.4);c.lineTo(43,0);c.lineTo(32,3.4);c.closePath();c.fill()}
  else if(k==='cryo'){R(-10,-3,12,6,2,'#2a4a6a');R(0,-3.6,20,7.2,2.5,'#d8f1ff');R(2,-1,14,2,1,'#5ec8ff');circ(c,-2,-6,3.4,'#8fdcff');R(18,-2.4,8,4.8,1.5,'#4a7aa0');
    c.fillStyle='#bfeaff';c.beginPath();c.moveTo(26,-3.4);c.lineTo(32,0);c.lineTo(26,3.4);c.closePath();c.fill()}
  else if(k==='arc'){R(-10,-3,12,6,2,'#3a3020');R(0,-3.8,18,7.6,2.5,'#6a5a3a');for(let i=0;i<3;i++)R(4+i*5,-5,2.4,10,1,'#c89a3a');R(18,-1.6,8,3.2,1,'#8c929b');
    circ(c,28,0,4,'#bfe9ff');circ(c,28,0,2,'#fff')}
  else if(k==='minigun'){R(-12,-6,11,12,2.5,'#4a5a2a');R(-2,-5.5,13,11,3,'#2d3139');
    for(let i=0;i<3;i++){const y=Math.sin(spin+i*2.094)*3.2;R(10,y-1.2,24,2.4,1.2,i===0?'#c7ccd4':'#8a8f98')}
    R(30,-4.6,3.4,9.2,1.4,'#555');R(14,-5,3,10,1,'#444')}
}

/* ============================ background ============================ */
const bg=document.createElement('canvas'),vigC=document.createElement('canvas');
const THEMES={
  meadow:{g1:'#4f9c42',g2:'#3b8535',tuft:'rgba(20,80,20,.35)',road:'#b99d6a',roadE:'#8f7448',apron:'#a38a5c',apronE:'#836c44',tree:['#2d6a2b','#3a8034','#43903a','#4da043','#5ab34b','#7ccb66'],flowers:['#ffe66b','#ff8fa3','#ffffff','#b19cff'],rock:['#8a8f96','#b0b5bc'],water:['#2f86c8','#7fd0f5'],amb:'leaf',ambc:['#8fd45a','#d6e86a','#b6e07a'],deco:'round'},
  forest:{g1:'#2f6b3a',g2:'#224f2c',tuft:'rgba(10,50,20,.4)',road:'#8a7650',roadE:'#5f5036',apron:'#7d6a47',apronE:'#5a4a30',tree:['#173d25','#1f5232','#27643d','#30784a','#3f9660','#7fd6a0'],flowers:['#d6b3ff','#ff9aa2','#ffffff','#9ae6b4'],rock:['#6f7a72','#98a59c'],water:['#1f6f8a','#6fcfe0'],amb:'firefly',ambc:['#d8ff7a','#ffe27a','#b6ff9a'],deco:'round'},
  dunes:{g1:'#dcbb6c',g2:'#c8a052',tuft:'rgba(120,80,20,.3)',road:'#ead3a0',roadE:'#b39455',apron:'#b8935a',apronE:'#957444',tree:['#4f6a24','#64842d','#789b36','#8db142','#a6c853','#d6e784'],flowers:['#ff8a5b','#ffd36b','#ffffff','#e06b9a'],rock:['#9a7b55','#c4a074'],water:['#2aa6a0','#8ff0e0'],amb:'dust',ambc:['#f3deaa','#e8c98a'],deco:'cactus'},
  frost:{g1:'#e1ecf4',g2:'#c3d6e4',tuft:'rgba(80,110,140,.3)',road:'#9fb4c4',roadE:'#6f879b',apron:'#a9bbc9',apronE:'#7d93a6',tree:['#1d474c','#275a62','#316e78','#4390a0','#79bfcb','#eaf7ff'],flowers:['#ffffff','#bfe6ff','#e8f6ff','#9ad0ff'],rock:['#7e8a98','#aebccb'],water:['#8fd0ee','#e6f8ff'],amb:'snow',ambc:['#ffffff','#e6f4ff'],deco:'pine'},
  crater:{g1:'#4c3b39',g2:'#33282a',tuft:'rgba(255,120,40,.18)',road:'#6e4d3c',roadE:'#3a2a22',apron:'#5c4640',apronE:'#3a2a28',tree:['#171214','#261c1f','#352629','#46323a','#5a4048','#ff6a2a'],flowers:['#ff6a2a','#ffb347','#ffd27a','#ff3b1a'],rock:['#3a3a42','#5e5e6a'],water:['#ff5a1a','#ffd04a'],amb:'ember',ambc:['#ff8a3a','#ffb347','#ff5a2a'],deco:'dead'},
  shadow:{g1:'#4b4068',g2:'#312949',tuft:'rgba(180,140,255,.2)',road:'#7b6f96',roadE:'#4d4366',apron:'#615679',apronE:'#43395a',tree:['#241b3a','#342a55','#443875','#574a8f','#7764b0','#b79cff'],flowers:['#d6a3ff','#7affc8','#ffffff','#ff7ad9'],rock:['#5a5870','#8a88a8'],water:['#6a3fd0','#c8a3ff'],amb:'wisp',ambc:['#c8a3ff','#7affc8','#ff9aef'],deco:'shroom'}
};
const thm=()=>THEMES[CH.theme]||THEMES.meadow;
/* colour helpers */
const hx=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
const shade=(h,p)=>{if(!h||h[0]!=='#')return h;const[r,g,b]=hx(h),t=p<0?0:255,a=Math.abs(p),f=v=>Math.round(v+(t-v)*a);return'rgb('+f(r)+','+f(g)+','+f(b)+')'};
function blob(c,x,y,r,col,o=.28){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,shade(col,o));g.addColorStop(1,col);c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=g;c.fill()}
function drawTree(c,x,y,s,ro,th){
  const t=th.tree,kd=th.deco,sh='rgba(0,10,0,.3)';
  if(kd==='pine'){
    ell(c,x+8*s,y+10*s,18*s,12*s,'rgba(30,50,80,.25)');
    for(let L=0;L<3;L++){const R=(19-L*4.5)*s,pts=9;c.beginPath();for(let i=0;i<pts*2;i++){const a=i/(pts*2)*6.283+ro,rr_=i%2?R*.62:R;c.lineTo(x+Math.cos(a)*rr_,y-L*2.5*s+Math.sin(a)*rr_)}c.closePath();
      c.fillStyle=t[L+1];c.fill();c.strokeStyle=shade(t[0],-.4);c.lineWidth=1.2;c.stroke()}
    blob(c,x,y-7*s,4.5*s,'#ffffff',0);ell(c,x-3*s,y-9*s,5*s,3*s,'rgba(255,255,255,.85)');return}
  if(kd==='cactus'){
    ell(c,x+6*s,y+10*s,14*s,6*s,'rgba(80,50,10,.3)');const cg=t[2],o=shade(t[0],-.4);
    const lim=(x0,y0,w,h)=>{fillRR(c,x0,y0,w,h,w/2,cg);c.strokeStyle=o;c.lineWidth=1.3;rr(c,x0,y0,w,h,w/2);c.stroke();c.strokeStyle='rgba(255,255,255,.2)';c.beginPath();c.moveTo(x0+w*.3,y0+3);c.lineTo(x0+w*.3,y0+h-3);c.stroke()};
    lim(x-12*s,y-8*s,7*s,16*s);lim(x+5*s,y-14*s,7*s,20*s);lim(x-5*s,y-22*s,10*s,32*s);circ(c,x,y-22*s,2.4*s,'#ff7ab0');return}
  if(kd==='dead'){
    ell(c,x+6*s,y+9*s,16*s,8*s,'rgba(0,0,0,.35)');c.strokeStyle='#1b1214';c.lineCap='round';c.lineWidth=5*s;c.beginPath();c.moveTo(x,y+8*s);c.lineTo(x,y-6*s);c.stroke();
    c.lineWidth=2.6*s;for(const[ax,ay]of[[-12,-16],[11,-18],[-8,-4],[9,-3]]){c.beginPath();c.moveTo(x,y-6*s);c.lineTo(x+ax*s,y+ay*s);c.stroke()}
    c.globalCompositeOperation='lighter';circ(c,x,y+8*s,9*s,'rgba(255,90,20,.35)');c.globalCompositeOperation='source-over';return}
  if(kd==='shroom'){
    ell(c,x+6*s,y+10*s,15*s,8*s,'rgba(10,0,30,.35)');fillRR(c,x-4*s,y-2*s,8*s,14*s,3,'#e8dcff');
    c.globalCompositeOperation='lighter';circ(c,x,y-4*s,20*s,'rgba(160,110,255,.18)');c.globalCompositeOperation='source-over';
    ell(c,x,y-6*s,18*s,12*s,t[3]);ell(c,x-3*s,y-9*s,11*s,6*s,t[4]);c.strokeStyle=shade(t[0],-.3);c.lineWidth=1.3;c.beginPath();c.ellipse(x,y-6*s,18*s,12*s,0,0,7);c.stroke();
    for(const[ax,ay,rs]of[[-7,-8,2.6],[5,-10,2],[8,-4,2.4],[-2,-3,1.8]])circ(c,x+ax*s,y+ay*s,rs*s,'rgba(255,255,255,.85)');return}
  ell(c,x+7*s,y+11*s,22*s,14*s,sh);
  circ(c,x,y,20.5*s,shade(t[0],-.35));blob(c,x,y,19*s,t[0],.1);
  for(let i=0;i<8;i++){const a=i/8*6.283+ro*6,d=11*s;blob(c,x+Math.cos(a)*d,y+Math.sin(a)*d,10*s,t[1+i%3]);}
  for(let i=0;i<4;i++){const a=i/4*6.283+ro*3+.6,d=5*s;blob(c,x+Math.cos(a)*d,y+Math.sin(a)*d,8*s,t[3])}
  blob(c,x-5*s,y-6*s,8*s,t[4]);circ(c,x-8*s,y-9*s,3.2*s,t[5]);circ(c,x+2*s,y-11*s,2*s,t[5]);
}
/* props (courtyard / camp) */
const crate=(c,x,y,s=1)=>{ell(c,x+2*s,y+10*s,12*s,5*s,'rgba(0,0,0,.32)');fillRR(c,x-9*s,y-9*s,18*s,18*s,2,'#b4864a');c.strokeStyle='#4e3216';c.lineWidth=1.3;c.strokeRect(x-9*s,y-9*s,18*s,18*s);c.strokeStyle='rgba(78,50,22,.8)';c.beginPath();c.moveTo(x-9*s,y-9*s);c.lineTo(x+9*s,y+9*s);c.moveTo(x+9*s,y-9*s);c.lineTo(x-9*s,y+9*s);c.stroke();fillRR(c,x-9*s,y-9*s,18*s,4*s,1.5,'rgba(255,255,255,.18)')};
const barrel=(c,x,y)=>{ell(c,x+2,y+9,10,4.5,'rgba(0,0,0,.32)');circ(c,x,y,8.4,'#3a2512');blob(c,x,y,7.6,'#8a5a2c');c.strokeStyle='#4a4f58';c.lineWidth=1.4;c.beginPath();c.arc(x,y,5.2,0,7);c.stroke();circ(c,x,y,2.4,'#5a3a1c')};
const hay=(c,x,y,s=1)=>{ell(c,x+2,y+8*s,15*s,5*s,'rgba(0,0,0,.28)');blob(c,x,y,12*s,'#d9b94a',.2);c.strokeStyle='#a98428';c.lineWidth=1;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x+i*3*s,y-10*s);c.lineTo(x+i*3.4*s,y+10*s);c.stroke()}c.strokeStyle='#7a5a20';c.lineWidth=1.6;c.beginPath();c.arc(x,y,12*s,0,7);c.stroke()};
const rack=(c,x,y)=>{ell(c,x+2,y+8,18,4,'rgba(0,0,0,.3)');fillRR(c,x-17,y-3,34,7,2,'#7a4d24');c.strokeStyle='#3a2412';c.lineWidth=1.2;c.strokeRect(x-17,y-3,34,7);for(let i=0;i<5;i++){const px=x-13+i*6.5;c.strokeStyle='#caa46a';c.lineWidth=1.6;c.beginPath();c.moveTo(px,y+3);c.lineTo(px+1.5,y-17);c.stroke();c.fillStyle='#dfe6ee';c.beginPath();c.moveTo(px+1.5,y-22);c.lineTo(px+4,y-16);c.lineTo(px-1,y-16);c.fill()}};
const dummy=(c,x,y)=>{ell(c,x+2,y+11,12,4.5,'rgba(0,0,0,.3)');fillRR(c,x-1.8,y-12,3.6,24,1.5,'#6a4424');fillRR(c,x-12,y-6,24,4.5,2,'#6a4424');blob(c,x,y-1,9.5,'#d8c07a');circ(c,x,y-1,6.5,'#e6e0d0');circ(c,x,y-1,4.2,'#d03a32');circ(c,x,y-1,1.8,'#fff');c.strokeStyle='#5a3a1c';c.lineWidth=1.2;c.beginPath();c.arc(x,y-1,9.5,0,7);c.stroke()};
function buildBg(){
  const th=thm(),W2=W,H2=H;
  bg.width=cv.width;bg.height=Math.round(H*cv.width/W);const c=bg.getContext('2d'),k=bg.width/W;c.setTransform(k,0,0,k,0,0);
  const rnd=mulberry(11+(CH.idx||1)*7);
  /* ground: gradient + soft light/dark patches + crisp grass tufts */
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,shade(th.g1,.07));g.addColorStop(1,shade(th.g2,-.05));c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<54;i++){const x=rnd()*W,y=rnd()*H,r=45+rnd()*95,lt=rnd()<.5,rg=c.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,lt?'rgba(255,255,255,.11)':'rgba(0,0,0,.11)');rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(x-r,y-r,r*2,r*2)}
  const tl=shade(th.g1,.26),td=shade(th.g2,-.32);c.lineCap='round';c.lineWidth=1.15;
  for(let i=0;i<1200;i++){const x=rnd()*W,y=rnd()*H;c.strokeStyle=rnd()<.5?tl:td;c.beginPath();c.moveTo(x,y);c.lineTo(x-2.6,y-6);c.moveTo(x,y);c.lineTo(x+.5,y-7.5);c.moveTo(x,y);c.lineTo(x+3,y-5.5);c.stroke()}
  /* pond */
  const PX=58,PY=200;{
    ell(c,PX+2,PY+4,44,30,'rgba(0,0,0,.18)');ell(c,PX,PY,43,29,shade(th.g2,-.35));
    const wg=c.createRadialGradient(PX-8,PY-6,4,PX,PY,40);wg.addColorStop(0,th.water[1]);wg.addColorStop(1,th.water[0]);ell(c,PX,PY,39,26,wg);
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.3;c.beginPath();c.ellipse(PX-6,PY-4,18,9,0,3.5,5.3);c.stroke();c.beginPath();c.ellipse(PX+10,PY+7,10,4,0,.2,2.6);c.stroke();
    for(let i=0;i<9;i++){const a=i/9*6.283+.4,x=PX+Math.cos(a)*40,y=PY+Math.sin(a)*27;c.strokeStyle=shade(th.g2,-.45);c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+(i%2?2:-2),y-12);c.stroke();circ(c,x+(i%2?2:-2),y-13,2,'#7a5a2e')}
    ell(c,PX+16,PY-6,6,3.4,'#5aa83e');ell(c,PX-14,PY+8,5,3,'#5aa83e')}
  /* road */
  const pts=[];for(let y=-10;y<=WT-14;y+=18)pts.push([CX+Math.sin(y/70)*7,y,34+(y/WT)*10]);
  c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0]-p[2],p[1]):c.moveTo(p[0]-p[2],p[1]));for(let i=pts.length-1;i>=0;i--)c.lineTo(pts[i][0]+pts[i][2],pts[i][1]);c.closePath();
  c.fillStyle=th.road;c.fill();c.strokeStyle=th.roadE;c.lineWidth=4;c.stroke();
  c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1.4;c.stroke();
  for(const sg of[-1,1]){c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=3;c.beginPath();pts.forEach((p,i)=>{const x=p[0]+sg*p[2]*.42;i?c.lineTo(x,p[1]):c.moveTo(x,p[1])});c.stroke()}
  for(let i=0;i<300;i++){const y=rnd()*(WT-10),p=pts[Math.min(pts.length-1,Math.floor((y+10)/18))],x=p[0]+(rnd()*2-1)*p[2]*.9,r=1+rnd()*2.3;circ(c,x,y+1,r,'rgba(0,0,0,.22)');circ(c,x,y,r,rnd()<.5?shade(th.road,-.12):shade(th.road,.25))}
  for(let i=0;i<110;i++){const y=rnd()*(WT-10),p=pts[Math.min(pts.length-1,Math.floor((y+10)/18))],x=p[0]+(rnd()<.5?-1:1)*p[2];c.strokeStyle=rnd()<.5?tl:td;c.lineWidth=1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x-2,y-6);c.moveTo(x,y);c.lineTo(x+2.5,y-5.5);c.stroke()}
  /* dirt apron round the castle + stone plinth */
  fillRR(c,WL-32,WT-32,WR-WL+64,WB-WT+64,40,th.apron);c.strokeStyle=th.apronE;c.lineWidth=3;rr(c,WL-32,WT-32,WR-WL+64,WB-WT+64,40);c.stroke();
  for(let i=0;i<220;i++){const x=WL-30+rnd()*(WR-WL+60),y=WT-30+rnd()*(WB-WT+60);if(x>WL-10&&x<WR+10&&y>WT-10&&y<WB+10)continue;circ(c,x,y,.8+rnd()*1.6,rnd()<.5?th.apronE:shade(th.apron,.2))}
  c.save();c.shadowColor='rgba(0,0,0,.4)';c.shadowBlur=8;c.shadowOffsetY=3;fillRR(c,WL-11,WT-11,WR-WL+22,WB-WT+22,10,'#6a6d74');c.restore();
  fillRR(c,WL-11,WT-11,WR-WL+22,WB-WT+22,10,'#868991');
  c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;for(let x=WL-11;x<WR+11;x+=10){c.beginPath();c.moveTo(x,WT-11);c.lineTo(x,WT-4);c.moveTo(x+5,WB+4);c.lineTo(x+5,WB+11);c.stroke()}for(let y=WT-11;y<WB+11;y+=10){c.beginPath();c.moveTo(WL-11,y);c.lineTo(WL-4,y);c.moveTo(WR+4,y+5);c.lineTo(WR+11,y+5);c.stroke()}
  c.strokeStyle='#4a4d54';c.lineWidth=1.6;rr(c,WL-11,WT-11,WR-WL+22,WB-WT+22,10);c.stroke();
  /* courtyard: cobblestones */
  const fl=['#8f929a','#868990','#999ca3','#7d8088','#92959c'];
  c.fillStyle='#585b62';c.fillRect(WL,WT,WR-WL,WB-WT);
  for(let y=WT;y<WB;y+=12){let x=WL-rnd()*9;while(x<WR){const w=10+rnd()*7;fillRR(c,x+.8,y+.8,w-1.6,10.4,3.2,fl[(rnd()*5)|0]);c.fillStyle='rgba(255,255,255,.13)';c.fillRect(x+2,y+1.6,w-4,2);c.fillStyle='rgba(0,0,0,.1)';c.fillRect(x+2,y+8,w-4,2);x+=w}}
  for(let i=0;i<10;i++){const x=WL+20+rnd()*(WR-WL-40),y=WT+20+rnd()*(WB-WT-40);const mg=c.createRadialGradient(x,y,0,x,y,12);mg.addColorStop(0,'rgba(70,130,50,.35)');mg.addColorStop(1,'rgba(70,130,50,0)');c.fillStyle=mg;c.fillRect(x-12,y-12,24,24)}
  /* royal carpet from the gate to the keep */
  const cg2=c.createLinearGradient(CX-22,0,CX+22,0);cg2.addColorStop(0,'#6e1c1c');cg2.addColorStop(.5,'#a3282a');cg2.addColorStop(1,'#6e1c1c');c.fillStyle=cg2;c.fillRect(CX-22,WT,44,CY-WT-30);
  c.strokeStyle='#e6c35a';c.lineWidth=2;c.strokeRect(CX-20,WT,40,CY-WT-30);c.strokeStyle='rgba(230,195,90,.5)';c.lineWidth=1;for(let y=WT+10;y<CY-40;y+=18){c.beginPath();c.moveTo(CX-8,y);c.lineTo(CX,y+5);c.lineTo(CX+8,y);c.lineTo(CX,y-5);c.closePath();c.stroke()}
  /* keep plaza */
  blob(c,CX,CY,80,'#a4a7ae',.12);for(const r of[80,66,50]){c.strokeStyle='rgba(40,42,48,.55)';c.lineWidth=2;c.beginPath();c.arc(CX,CY,r,0,7);c.stroke()}
  for(let a=0;a<16;a++){const an=a/16*6.283;c.strokeStyle='rgba(40,42,48,.4)';c.lineWidth=1.2;c.beginPath();c.moveTo(CX+Math.cos(an)*50,CY+Math.sin(an)*50);c.lineTo(CX+Math.cos(an)*80,CY+Math.sin(an)*80);c.stroke()}
  c.beginPath();for(let i=0;i<16;i++){const a=i/16*6.283-1.57,r=i%2?44:58;c.lineTo(CX+Math.cos(a)*r,CY+Math.sin(a)*r)}c.closePath();c.fillStyle='rgba(230,195,90,.28)';c.fill();c.strokeStyle='rgba(230,195,90,.6)';c.lineWidth=1.2;c.stroke();
  /* ambient occlusion where walls meet the floor */
  const ao=(x0,y0,x1,y1,w,h)=>{const gg=c.createLinearGradient(x0,y0,x1,y1);gg.addColorStop(0,'rgba(0,0,0,.42)');gg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gg;c.fillRect(w[0],w[1],h[0],h[1])};
  ao(0,WT+WALL_T,0,WT+WALL_T+26,[WL,WT+WALL_T],[WR-WL,26]);ao(0,WB-WALL_T,0,WB-WALL_T-26,[WL,WB-WALL_T-26],[WR-WL,26]);
  ao(WL+WALL_T,0,WL+WALL_T+26,0,[WL+WALL_T,WT],[26,WB-WT]);ao(WR-WALL_T,0,WR-WALL_T-26,0,[WR-WALL_T-26,WT],[26,WB-WT]);
  /* courtyard props, kept clear of towers, slots and the gate lane */
  crate(c,121,474);crate(c,137,479,.8);barrel(c,122,493);
  rack(c,270,476);barrel(c,266,494);barrel(c,280,499);
  hay(c,123,610);hay(c,140,619,.8);barrel(c,118,594);
  dummy(c,270,608);crate(c,284,618,.9);
  /* outside: trees, bushes, rocks, stumps, flowers */
  const placed=[];let tries=0;
  const blocked=(x,y)=>(x>WL-58&&x<WR+58&&y>WT-58&&y<WB+58)||(Math.abs(x-CX)<66&&y<WT)||(y>735)||Math.hypot(x-PX,y-PY)<62;
  while(placed.length<30&&tries++<700){const x=rnd()*W,y=70+rnd()*(H-70),s=.8+rnd()*.7;if(blocked(x,y))continue;if(placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<42))continue;placed.push([x,y,s])}
  const small=[];for(let i=0;i<70&&small.length<44;i++){const x=rnd()*W,y=70+rnd()*(H-70);if(blocked(x,y)||placed.some(p=>Math.hypot(p[0]-x,p[1]-y)<30))continue;small.push([x,y,rnd()])}
  const items=placed.map(p=>({y:p[1],f:()=>drawTree(c,p[0],p[1],p[2],rnd(),th)}));
  small.forEach((p,i)=>{const[x,y,r]=p,kind=i%4;items.push({y,f:()=>{
    if(kind===0){ell(c,x+2,y+3,9,5,'rgba(0,0,0,.28)');blob(c,x,y,8+r*3,th.rock[0],.15);ell(c,x-2,y-2,5,3,th.rock[1])}
    else if(kind===1){ell(c,x+3,y+6,13,5,'rgba(0,0,0,.25)');const bc=th.tree[2];blob(c,x-5,y,7,bc);blob(c,x+4,y+1,8,th.tree[3]);blob(c,x,y-4,7,th.tree[4]);if(th.deco==='round'){circ(c,x-3,y-5,1.6,th.flowers[0]);circ(c,x+5,y-1,1.6,th.flowers[1])}}
    else if(kind===2){ell(c,x+2,y+5,9,4,'rgba(0,0,0,.28)');circ(c,x,y,6.5,'#4a2f16');circ(c,x,y,5.4,'#9a6b36');c.strokeStyle='#6a4524';c.lineWidth=.9;c.beginPath();c.arc(x,y,3.4,0,7);c.stroke();c.beginPath();c.arc(x,y,1.5,0,7);c.stroke()}
    else{for(let j=0;j<5;j++){const fx=x+(j-2)*3.4+r*2,fy=y+Math.sin(j*2+r*5)*3;c.strokeStyle=td;c.lineWidth=1.2;c.beginPath();c.moveTo(fx,fy+4);c.lineTo(fx,fy);c.stroke();circ(c,fx,fy,2.1,th.flowers[(j+i)%4]);circ(c,fx,fy,.8,'#fff8')}}
  }})});
  items.sort((a,b)=>a.y-b.y).forEach(it=>it.f());
  /* road-side torch posts (flames are animated later) */
  for(const sx of[-1,1]){const x=CX+sx*64,y=WT-30;ell(c,x+3,y+10,7,3,'rgba(0,0,0,.3)');fillRR(c,x-2,y-14,4,26,1.5,'#5a3a1c');circ(c,x,y-16,5.5,'#2f3238');circ(c,x,y-16,3.6,'#12141a')}
  /* lighting is a separate overlay */
  const vc=vigC.getContext('2d');vigC.width=cv.width;vigC.height=Math.round(H*cv.width/W);vc.setTransform(k,0,0,k,0,0);
  const vg=vc.createRadialGradient(CX,CY+10,170,CX,CY+10,520);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(8,10,24,.5)');vc.fillStyle=vg;vc.fillRect(0,0,W,H);
  const lg=vc.createLinearGradient(0,0,W,H*.7);lg.addColorStop(0,'rgba(255,236,190,.13)');lg.addColorStop(.5,'rgba(255,236,190,0)');lg.addColorStop(1,'rgba(20,20,60,.12)');vc.fillStyle=lg;vc.fillRect(0,0,W,H);
  if(CH.idx>20){vc.fillStyle='hsla('+((CH.idx*47)%360)+',70%,50%,.12)';vc.fillRect(0,0,W,H)}   // chapters 21-50 reuse the six landscapes with a colour tint
}

/* ============================ walls (cached per level) ============================ */
const wallC=[];
function makeWall(l){
  const cw=document.createElement('canvas');cw.width=cv.width;cw.height=Math.round(H*cv.width/W);const c=cw.getContext('2d'),k=cw.width/W;c.setTransform(k,0,0,k,0,0);
  const Wd=WALLS[l-1],T=WALL_T,rn=mulberry(100+l),hi=shade(Wd.c3,.1),lo=shade(Wd.c2,-.2),mid=Wd.c1;
  const segs=[[WL,WT,CX-GATE_HALF-WL,T,'n'],[CX+GATE_HALF,WT,WR-CX-GATE_HALF,T,'n'],[WL,WB-T,WR-WL,T,'s'],[WL,WT,T,WB-WT,'w'],[WR-T,WT,T,WB-WT,'e']];
  const corners=[[WL,WT],[WR,WT],[WL,WB],[WR,WB]];
  /* cast shadow on the ground (light comes from the top-left) */
  c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=9;c.shadowOffsetX=6;c.shadowOffsetY=9;c.fillStyle='#000';
  for(const s of segs)c.fillRect(s[0],s[1],s[2],s[3]);for(const[x,y]of corners){c.beginPath();c.arc(x,y,22,0,7);c.fill()}
  for(const s of CANNON_SLOTS){c.beginPath();c.arc(s.x,s.y,19,0,7);c.fill()}c.restore();
  for(const s of segs){
    const[x,y,w,h,side]=s,horiz=w>h,L=horiz?w:h,Tk=horiz?h:w;
    if(l===1){ // log palisade: a row of round log ends over a dark backing beam
      c.fillStyle='#3b2411';c.fillRect(x,y,w,h);
      const n=Math.floor(L/10.5),step=L/n;
      for(let i=0;i<n;i++){const px=horiz?x+step*(i+.5):x+Tk/2,py=horiz?y+Tk/2:y+step*(i+.5),r=6.4+rn()*.8;
        circ(c,px+1.5,py+2,r,'rgba(0,0,0,.35)');const g=c.createRadialGradient(px-2,py-2,1,px,py,r);g.addColorStop(0,shade(Wd.c3,.18));g.addColorStop(.6,mid);g.addColorStop(1,lo);c.beginPath();c.arc(px,py,r,0,7);c.fillStyle=g;c.fill();c.strokeStyle='#2a1a0c';c.lineWidth=1.3;c.stroke();
        c.strokeStyle='rgba(60,36,14,.5)';c.lineWidth=.9;c.beginPath();c.arc(px,py,r*.55,0,7);c.stroke();circ(c,px,py,1.2,'rgba(60,36,14,.6)')}
      c.strokeStyle='rgba(215,180,120,.85)';c.lineWidth=1.6;c.beginPath();if(horiz){c.moveTo(x,y+Tk*.5-4);c.lineTo(x+w,y+Tk*.5-4)}else{c.moveTo(x+Tk*.5-4,y);c.lineTo(x+Tk*.5-4,y+h)}c.stroke();
      continue}
    /* stone / iron / steel / royal: body with a light top-left face and dark bottom-right face */
    const g=horiz?c.createLinearGradient(0,y,0,y+Tk):c.createLinearGradient(x,0,x+Tk,0);g.addColorStop(0,hi);g.addColorStop(.4,mid);g.addColorStop(1,lo);c.fillStyle=g;c.fillRect(x,y,w,h);
    c.strokeStyle='rgba(0,0,0,.32)';c.lineWidth=1;c.beginPath();
    if(horiz){c.moveTo(x,y+Tk/2);c.lineTo(x+L,y+Tk/2);let r2=0;for(let yy=y;yy<y+Tk;yy+=Tk/2,r2++)for(let xx=x+(r2%2?7:0)+14;xx<x+L;xx+=14){c.moveTo(xx,yy);c.lineTo(xx,yy+Tk/2)}}
    else{c.moveTo(x+Tk/2,y);c.lineTo(x+Tk/2,y+L);let r2=0;for(let xx=x;xx<x+Tk;xx+=Tk/2,r2++)for(let yy=y+(r2%2?7:0)+14;yy<y+L;yy+=14){c.moveTo(xx,yy);c.lineTo(xx+Tk/2,yy)}}
    c.stroke();
    for(let i=0;i<L/9;i++){const a=horiz?x+rn()*L:x+rn()*Tk,b=horiz?y+rn()*Tk:y+rn()*L;c.fillStyle=rn()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.08)';if(horiz)c.fillRect(a,b,7,5);else c.fillRect(a,b,5,7)}
    /* merlons along the outer edge */
    for(let p=4;p<L-9;p+=14){
      let mx,my,mw,mh;
      if(side==='n'){mx=x+p;my=y-3;mw=9;mh=7}else if(side==='s'){mx=x+p;my=y+Tk-4;mw=9;mh=7}else if(side==='w'){mx=x-3;my=y+p;mw=7;mh=9}else{mx=x+Tk-4;my=y+p;mw=7;mh=9}
      fillRR(c,mx+1.5,my+2,mw,mh,1.5,'rgba(0,0,0,.35)');const mg=c.createLinearGradient(mx,my,mx+mw,my+mh);mg.addColorStop(0,shade(Wd.c3,.22));mg.addColorStop(1,mid);fillRR(c,mx,my,mw,mh,1.5,mg);c.strokeStyle=lo;c.lineWidth=1;c.strokeRect(mx,my,mw,mh);
      if(l>=4){c.fillStyle='#e2e8f0';c.beginPath();if(side==='n'){c.moveTo(mx+mw/2-2.5,my);c.lineTo(mx+mw/2,my-5);c.lineTo(mx+mw/2+2.5,my)}else if(side==='s'){c.moveTo(mx+mw/2-2.5,my+mh);c.lineTo(mx+mw/2,my+mh+5);c.lineTo(mx+mw/2+2.5,my+mh)}else if(side==='w'){c.moveTo(mx,my+mh/2-2.5);c.lineTo(mx-5,my+mh/2);c.lineTo(mx,my+mh/2+2.5)}else{c.moveTo(mx+mw,my+mh/2-2.5);c.lineTo(mx+mw+5,my+mh/2);c.lineTo(mx+mw,my+mh/2+2.5)}c.fill()}
    }
    /* bevel */
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.4;c.beginPath();c.moveTo(x+.7,y+h);c.lineTo(x+.7,y+.7);c.lineTo(x+w,y+.7);c.stroke();
    c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1.4;c.strokeRect(x,y,w,h);
    if(l>=3){for(let p=22;p<L-8;p+=44){c.fillStyle='rgba(28,30,36,.62)';if(horiz)c.fillRect(x+p,y,4.5,Tk);else c.fillRect(x,y+p,Tk,4.5);c.fillStyle='#c9d0da';for(const q of[3,Tk-3]){const cx_=horiz?x+p+2.2:x+q,cy_=horiz?y+q:y+p+2.2;c.beginPath();c.arc(cx_,cy_,1.3,0,7);c.fill()}}}
    if(l===4){c.fillStyle='rgba(170,215,255,.12)';if(horiz)c.fillRect(x,y,L,Tk*.4);else c.fillRect(x,y,Tk*.4,L)}
    if(l===5){c.strokeStyle='#ffe27a';c.lineWidth=2;c.beginPath();if(side==='n'){c.moveTo(x,y+Tk-2.5);c.lineTo(x+L,y+Tk-2.5)}else if(side==='s'){c.moveTo(x,y+2.5);c.lineTo(x+L,y+2.5)}else if(side==='w'){c.moveTo(x+Tk-2.5,y);c.lineTo(x+Tk-2.5,y+L)}else{c.moveTo(x+2.5,y);c.lineTo(x+2.5,y+L)}c.stroke();
      c.fillStyle='#ffe27a';for(let p=10;p<L-6;p+=28){const cx_=horiz?x+p:x+Tk/2,cy_=horiz?y+Tk/2:y+p;c.beginPath();c.arc(cx_,cy_,2,0,7);c.fill()}}
  }
  /* round corner towers with crenellations */
  const bastion=(x,y,R)=>{
    circ(c,x,y,R+1.6,lo);const g=c.createRadialGradient(x-R*.4,y-R*.45,2,x,y,R);g.addColorStop(0,shade(Wd.c3,.2));g.addColorStop(.55,mid);g.addColorStop(1,lo);c.beginPath();c.arc(x,y,R,0,7);c.fillStyle=g;c.fill();
    const N=l===1?0:10;for(let i=0;i<N;i++){const a=i/N*6.283-1,mx=x+Math.cos(a)*(R-2.5),my=y+Math.sin(a)*(R-2.5);c.save();c.translate(mx,my);c.rotate(a+1.5708);fillRR(c,-4.5,-3.5,9,7,1.5,'rgba(0,0,0,.35)');c.translate(-.6,-.8);const mg=c.createLinearGradient(-4.5,-3.5,4.5,3.5);mg.addColorStop(0,shade(Wd.c3,.25));mg.addColorStop(1,mid);fillRR(c,-4.5,-3.5,9,7,1.5,mg);c.strokeStyle=lo;c.lineWidth=1;c.strokeRect(-4.5,-3.5,9,7);c.restore()}
    if(l===1){for(let i=0;i<9;i++){const a=i/9*6.283;blob(c,x+Math.cos(a)*(R-6),y+Math.sin(a)*(R-6),5.4,mid,.2);c.strokeStyle='#2a1a0c';c.lineWidth=1;c.beginPath();c.arc(x+Math.cos(a)*(R-6),y+Math.sin(a)*(R-6),5.4,0,7);c.stroke()}}
    circ(c,x,y,R-8.5,l===1?'#6e4e2a':shade(Wd.c2,-.05));circ(c,x,y,R-10,l===1?'#8a6636':shade(Wd.c1,-.08));c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(x-9,y+i*5);c.lineTo(x+9,y+i*5);c.stroke()}
    c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.2;c.beginPath();c.arc(x,y,R-.8,3.3,4.9);c.stroke()};
  for(const[x,y]of corners)bastion(x,y,22);
  for(const s of CANNON_SLOTS)bastion(s.x,s.y,19);
  /* gate towers */
  for(const sx of[-1,1]){const x=CX+sx*(GATE_HALF+17);
    c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=7;c.shadowOffsetX=5;c.shadowOffsetY=7;fillRR(c,x-16,WT-9,32,36,5,lo);c.restore();
    const g=c.createLinearGradient(x-15,WT-8,x+15,WT+26);g.addColorStop(0,shade(Wd.c3,.2));g.addColorStop(.5,mid);g.addColorStop(1,lo);fillRR(c,x-15,WT-8,30,34,5,g);
    c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1;for(let i=1;i<3;i++){c.beginPath();c.moveTo(x-15,WT-8+i*11);c.lineTo(x+15,WT-8+i*11);c.stroke()}
    for(let i=0;i<3;i++){const mx=x-13+i*10.5;fillRR(c,mx+1,WT-12,8,7,1.5,'rgba(0,0,0,.3)');fillRR(c,mx,WT-13,8,7,1.5,shade(Wd.c3,.2));c.strokeStyle=lo;c.lineWidth=1;c.strokeRect(mx,WT-13,8,7)}
    c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=1.2;c.beginPath();c.moveTo(x-14.4,WT+24);c.lineTo(x-14.4,WT-6);c.lineTo(x+14,WT-6);c.stroke();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1.3;rr(c,x-15,WT-8,30,34,5);c.stroke();
    fillRR(c,x-1.8,WT+16,3.6,8,1.5,'#14161a')}
  return cw;
}

/* ============================ weapon icons ============================ */
// side-view SVG art for menus (in battle the small top-down drawGun is used)
const ICON={};
const TIERCOL=['#9aa7b5','#7bd86a','#5ab0ff','#a06bff','#ff9a3c','#ff5d5d','#36e0d0','#ffd54a','#ff5ac8','#b36bff'];
const GUNART=(()=>{
  const O='stroke="#111318" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
  const r=(x,y,w,h,rx,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+f+'" '+O+'/>'+(h>=8?'<rect x="'+(x+2)+'" y="'+(y+2)+'" width="'+Math.max(0,w-4)+'" height="'+Math.min(4,h/4)+'" rx="'+Math.min(2,rx)+'" fill="#fff" opacity=".28"/>':'');
  const p=(d,f)=>'<path d="'+d+'" fill="'+f+'" '+O+'/>';
  const c=(x,y,rad,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+f+'" '+O+'/>';
  const glow=(x,y,rad,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+f+'"/>';
  const ln=(d,col,w)=>'<path d="'+d+'" fill="none" stroke="#111318" stroke-width="'+(w+2.4)+'" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
  const guard=(x,y)=>'<path d="M'+x+' '+y+' q2 14 18 10 l0 -10" fill="none" stroke="#111318" stroke-width="3.4" stroke-linecap="round"/>';
  const grip=(x,y,col)=>p('M'+x+' '+y+' h15 l-4 28 h-15 z',col);
  const pistol=(acc,dx=0,dy=0)=>'<g transform="translate('+dx+' '+dy+')">'+grip(70,50,'#2b2f36')+guard(86,52)+r(64,46,80,8,2,'#3a3f48')+r(146,33,10,9,2,'#4a4f58')+r(60,30,88,18,3,'#2f343c')+
    [0,1,2,3,4].map(i=>'<path d="M'+(68+i*5)+' 34v10" stroke="#111318" stroke-width="1.6"/>').join('')+r(100,33,40,5,2,acc)+r(66,25,7,5,1,'#111318')+r(138,25,5,5,1,'#111318')+'</g>';
  return{
    pistol:()=>pistol('#b5bec8'),
    dual:()=>'<g opacity=".95" transform="translate(-14 -16) scale(.95)">'+pistol('#e0b73c')+'</g>'+pistol('#e0b73c',6,14),
    shotgun:()=>p('M14 48 L62 40 L66 58 L34 70 L12 70 Z','#8a5a2c')+'<path d="M20 60 L56 50" stroke="#5e3b1a" stroke-width="2"/>'+grip(64,54,'#6a4424')+guard(74,56)+
      r(60,38,42,20,3,'#2b2f36')+r(100,49,78,7,2,'#3a3f48')+r(100,39,88,8,2,'#5a606a')+r(116,46,40,14,4,'#9a6330')+
      [0,1,2,3].map(i=>'<path d="M'+(122+i*8)+' 48v10" stroke="#5e3b1a" stroke-width="2"/>').join('')+c(185,37,2.4,'#ffd54a'),
    smg:()=>ln('M58 40 H26 V58 L58 52','#555d68',4)+r(18,36,9,26,3,'#2f343c')+grip(70,52,'#2f343c')+guard(84,54)+p('M102 52 h13 l5 32 h-13 z','#555d68')+
      r(54,32,84,22,5,'#3a404a')+r(60,27,46,6,2,'#ff9a3c')+r(136,38,26,9,2,'#8c929b')+r(160,35,8,15,2,'#2f343c')+'<path d="M112 38h18" stroke="#111318" stroke-width="2"/>',
    ar:()=>p('M14 40 L58 38 L58 56 L22 64 L14 62 Z','#3a3f48')+grip(70,52,'#2d3139')+guard(84,54)+p('M98 52 h14 l8 28 h-14 z','#4a4f58')+
      r(56,34,66,20,3,'#2d3139')+r(62,27,48,7,2,'#59606b')+r(98,21,9,7,1,'#ff9a3c')+r(120,36,44,15,4,'#3a3f48')+
      [0,1,2,3].map(i=>'<rect x="'+(126+i*9)+'" y="40" width="5" height="7" rx="2" fill="#111318"/>').join('')+r(162,40,22,6,2,'#8c929b')+r(181,37,9,12,2,'#555')+r(160,28,4,9,1,'#555'),
    sniper:()=>ln('M150 50 L162 82 M150 50 L138 82','#555',3)+p('M8 42 L70 40 L74 58 L58 58 L42 68 L10 68 Z','#4a5c3c')+'<ellipse cx="50" cy="55" rx="8" ry="4" fill="#111318"/>'+
      r(68,40,56,14,3,'#2d3139')+r(122,43,64,6,2,'#7a808a')+r(184,40,10,12,2,'#333')+r(90,54,14,10,2,'#2d3139')+c(80,58,3.4,'#9aa1ab')+
      r(86,32,6,9,1,'#15181d')+r(112,32,6,9,1,'#15181d')+r(70,24,64,10,4,'#15181d')+r(64,21,14,15,4,'#1f242b')+r(128,20,16,17,4,'#1f242b')+'<rect x="141" y="22" width="3" height="13" fill="#7fd0ff"/>',
    crossbow:()=>p('M8 46 L80 42 L80 56 L24 66 L8 62 Z','#8a5a2c')+grip(68,54,'#6a4424')+r(78,43,84,9,2,'#4a2f18')+r(100,31,32,12,3,'#7a4a22')+
      '<path d="M140 12 L104 47 L140 84" fill="none" stroke="#e8dcc0" stroke-width="1.8"/>'+ln('M138 10 Q162 48 138 86','#3f5a30',6)+
      r(98,45,78,3,1,'#cfd5dc')+p('M174 41 L192 46.5 L174 52 Z','#d83a2e')+p('M98 46 L90 40 L94 46.5 L90 53 Z','#d83a2e'),
    cryo:()=>r(28,38,24,18,5,'#2a4a6a')+grip(64,54,'#2a4a6a')+r(48,32,96,26,10,'#d8f1ff')+r(58,40,72,8,4,'#5ec8ff')+glow(94,44,3,'#fff')+
      r(70,16,36,14,6,'#8fdcff')+'<path d="M76 20h24" stroke="#fff" stroke-width="2" opacity=".7"/>'+r(142,38,22,14,3,'#4a7aa0')+p('M162 34 L194 45 L162 56 Z','#bfeaff')+'<path d="M166 40 L184 45" stroke="#fff" stroke-width="2"/>',
    flame:()=>r(14,26,32,48,14,'#c43b2a')+r(14,40,32,6,1,'#7a1f16')+'<rect x="20" y="30" width="6" height="36" rx="3" fill="#fff" opacity=".3"/>'+ln('M30 74 Q52 92 70 58','#2d3139',4)+
      grip(70,54,'#2d3139')+r(56,38,76,18,4,'#3a3f48')+p('M126 58 h12 l-3 18 h-12 z','#3a3f48')+r(130,40,40,12,3,'#888')+r(166,36,10,20,3,'#444')+
      '<path d="M178 46 Q186 36 194 46 Q186 56 178 46Z" fill="#ffb347"/><path d="M180 46 Q186 41 190 46 Q186 51 180 46Z" fill="#fff3b0"/>',
    minigun:()=>ln('M40 30 Q60 8 82 30','#555d68',5)+r(26,28,46,44,8,'#4a5a2a')+r(70,32,26,36,4,'#2d3139')+
      r(94,32,88,8,3,'#a8aeb6')+r(94,46,88,8,3,'#c7ccd4')+r(94,60,88,8,3,'#8a8f98')+r(112,28,8,44,2,'#444')+r(158,28,8,44,2,'#444')+r(180,29,7,42,2,'#555')+
      ln('M48 72 Q50 88 72 92','#8a6a2a',5)+[0,1,2,3].map(i=>'<rect x="'+(50+i*6)+'" y="'+(78+i*3)+'" width="4" height="9" rx="1.5" fill="#e0b73c" stroke="#111318" stroke-width="1.2"/>').join(''),
    rocket:()=>grip(72,54,'#3a4524')+grip(112,54,'#3a4524')+r(12,36,16,26,3,'#3a4524')+r(24,40,140,18,6,'#5a6a38')+r(150,40,6,18,1,'#ffd54a')+r(84,26,22,14,3,'#2d3139')+c(103,33,2.6,'#7fd0ff')+
      p('M160 40 L176 34 Q198 49 176 64 L160 58 Z','#6e7e48')+c(191,49,4,'#e2514b'),
    arc:()=>r(28,38,22,18,5,'#3a3020')+grip(64,54,'#3a3020')+r(46,34,88,24,7,'#6a5a3a')+[0,1,2,3].map(i=>r(64+i*14,28,8,36,3,'#c89a3a')).join('')+
      ln('M132 40 L170 30 M132 52 L170 62','#8c929b',4)+glow(178,46,16,'rgba(150,220,255,.35)')+c(178,46,9,'#bfe9ff')+glow(178,46,4,'#fff')+
      '<path d="M170 32 L176 40 L168 46 L176 52 L170 60" fill="none" stroke="#fff" stroke-width="2"/>',
    laser:()=>r(14,38,30,20,5,'#2a3a5a')+grip(66,54,'#2a3a5a')+p('M122 56 h12 l-3 22 h-12 z','#2a3a5a')+r(40,32,112,26,10,'#c8d4e8')+r(46,48,100,8,3,'#2a3a5a')+
      r(58,38,72,6,3,'#ff4d6d')+glow(94,41,2,'#fff')+r(78,22,38,9,4,'#2a3a5a')+r(150,38,30,14,4,'#5a6a8a')+glow(186,45,9,'rgba(255,77,109,.35)')+c(184,45,5,'#ff4d6d'),
    railgun:()=>r(8,38,22,22,4,'#2a2f3a')+grip(60,58,'#2a2f3a')+r(26,32,66,32,6,'#3a4a5a')+r(84,30,110,7,3,'#8fe8ff')+r(84,59,110,7,3,'#8fe8ff')+
      glow(140,48,10,'rgba(140,240,255,.35)')+r(84,45,106,6,3,'#fff')+r(96,24,7,48,2,'#5ef2ff')+r(110,24,7,48,2,'#5ef2ff')+r(124,24,7,48,2,'#5ef2ff'),
    plasma:()=>r(14,34,26,26,6,'#3a2a5a')+grip(62,60,'#3a2a5a')+r(36,26,108,40,14,'#5a3a9a')+r(50,20,50,8,3,'#7affc8')+glow(92,46,16,'rgba(122,255,200,.35)')+c(92,46,11,'#7affc8')+glow(92,46,5,'#fff')+
      r(142,34,26,24,6,'#2a2040')+glow(178,46,16,'rgba(122,255,200,.4)')+c(178,46,10,'#7affc8')+glow(178,46,4.5,'#fff'),
    void:()=>p('M8 40 L40 38 L40 58 L18 62 L4 70 L10 56 Z','#1a0f2a')+grip(62,56,'#1a0f2a')+p('M110 38 Q150 30 186 6 Q170 30 128 40 Z','#b064ff')+
      r(36,36,96,22,6,'#2a1646')+r(48,32,70,4,2,'#b064ff')+r(48,58,70,4,2,'#b064ff')+glow(84,47,12,'rgba(224,168,255,.4)')+c(84,47,7,'#e0a8ff')+
      p('M130 38 L196 47 L130 56 Z','#4a2a7a')+'<path d="M134 47 H184" stroke="#e0a8ff" stroke-width="2"/>'
  };
})();
function makeIcons(){
  for(const k in WEAPONS){
    const col=TIERCOL[WEAPONS[k].tier||0];
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100"><defs><radialGradient id="g"><stop offset="0" stop-color="'+col+'" stop-opacity=".85"/><stop offset=".6" stop-color="'+col+'" stop-opacity=".3"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></radialGradient>'+
      '<filter id="f" x="-20%" y="-30%" width="140%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="2.5" flood-color="'+col+'"/></filter></defs>'+
      '<ellipse cx="100" cy="50" rx="100" ry="50" fill="url(#g)"/><ellipse cx="100" cy="50" rx="64" ry="30" fill="none" stroke="'+col+'" stroke-opacity=".4" stroke-width="1.2" transform="rotate(-8 100 50)"/>'+
      '<g filter="url(#f)">'+GUNART[k]()+'</g></svg>';
    ICON[k]='data:image/svg+xml,'+encodeURIComponent(svg);
  }
}

/* ============================ spawning & waves ============================ */
// rush waves come every 4th wave (not boss or final waves): fewer, faster enemies arriving in a tight pack
const isRush=w=>w%4===3&&w!==CH.waves&&w%5!==0;
function buildWave(w){
  const n=w+CH.base,q=[],rush=isRush(w);
  const add=(t,k)=>{for(let i=0;i<k;i++)q.push(t)};
  // each enemy type is introduced a few at a time, then grows into the mix
  add('soldier',Math.min(26,3+Math.floor(n*1.2)));
  if(n>=3)add('scout',Math.min(12,Math.floor((n-1)/2))*(rush?2:1));
  if(n>=4)add('slinger',Math.min(8,Math.floor((n-2)/3)));
  if(n>=5)add('knight',Math.min(10,Math.floor((n-3)/2.5)));
  if(n>=6)add('bomber',Math.min(6,Math.floor((n-4)/3))*(rush?2:1));
  if(n>=8)add('shaman',Math.min(4,Math.floor((n-5)/4)));
  if(rush){q.splice(0,Math.floor(q.length*.35))}   // trims soldiers (pushed first), keeping the fast ones
  // light enemies lead and heavy ones follow (with jitter), so a wave builds up instead of opening on a knight wall
  const WT_={soldier:0,scout:.4,slinger:1,bomber:1.2,knight:1.6,shaman:1.6},key=new Map(q.map((t,i)=>[i,WT_[t]+rand(0,2.4)]));
  const ord=q.map((t,i)=>i).sort((a,b)=>key.get(b)-key.get(a)),q2=ord.map(i=>q[i]);q.length=0;q.push(...q2);
  const pool=q.slice(),extra=Math.round(q.length*((CH.idx>=3?Math.min(1.2,.04*(CH.idx-2)):0)+.4*hd()));   // bigger swarms in late chapters and when under-upgraded
  for(let i=0;i<extra;i++){const k=(Math.random()*pool.length)|0;q.splice(Math.min(q.length,k+((Math.random()*3)|0)),0,pool[k])}   // near its own kind's place, keeping the light-to-heavy order
  // spawnQ is popped from the end, so whatever is unshifted last arrives last
  const nb=(w===CH.waves?Math.floor(CH.idx/3):(w%5===0?1+Math.floor(n/15):0))+Math.round(hd()*w/4);
  for(let i=0;i<nb;i++)q.unshift('brute');
  if(w===CH.waves)q.unshift('boss');
  return q;
}
function startWave(){
  if(S.state!=='break')return;audio();
  // calling a wave early pays for the time left on the clock
  const early=S.timer>2&&P.wave>1?Math.round(Math.ceil(S.timer)*(2+P.wave*.5)):0;
  if(early){P.coins+=early;addText(CX,CY-90,'+'+early+' early call!','#ffe27a',15);sfx('coin')}
  S.state='wave';S.spawnQ=buildWave(P.wave);S.waveTotal=S.spawnQ.length;S.waveKilled=0;S.spawnT=.6;S.rush=isRush(P.wave);
  const fin=P.wave===CH.waves,bw=P.wave%5===0&&!fin;
  S.banner=fin?{text:'FINAL WAVE',sub:CH.boss+' approaches!',t:0,col:'#ff6a5e'}
    :S.rush?{text:'RUSH WAVE',sub:'fast enemies, all at once!',t:0,col:'#ff9a3c'}
    :{text:'WAVE '+P.wave,sub:(bw?'brute incoming · ':'')+S.waveTotal+' enemies',t:0,col:'#ffd54a'};sfx('wave');
}
function spawnEnemy(type){
  const t=ET[type],n=P.wave+CH.base,m=hpMul(P.wave)*(1+.6*hd());   // under-upgraded: tougher, but still beatable with good play
  const e={type,x:rand(26,W-26),y:OY-26,hp:t.hp*m,max:t.hp*m,spd:t.spd*(1+Math.min(.5,.012*n))*(1+.1*hd())*rand(.92,1.08),dmg:t.dmg*dmgMul(P.wave)*(1+.3*hd()),rate:t.rate,r:t.r,coin:t.coin*Math.max(COINM,1-.025*(CH.idx-1))*(1+COINW*(P.wave-1))*(1+COINC*(CH.idx-1)),
    ang:Math.PI/2,walk:rand(0,6),cd:rand(0,.5),swing:-1,swHit:false,off:rand(-20,20),inside:false,flash:0,vx:0,vy:0,healT:rand(1,2.5)};
  if(type==='boss'){e.x=CX;e.name=CH.boss;S.boss=e;S.banner={text:CH.boss.toUpperCase(),sub:'boss · enrages at half health',t:0,col:'#ff6a5e'};shake(5);sfx('over')}
  S.enemies.push(e);
}
function endWave(){
  const bonus=15+5*P.wave;P.coins+=bonus;
  addText(CX,CY-70,'+'+bonus+' wave bonus','#ffe27a',16);
  App.track('waves',1);App.addXp(8+3*CH.idx);
  if(P.wave>=CH.waves){victory();return}
  S.banner={text:'WAVE '+P.wave+' CLEARED',sub:'+'+bonus+' coins · visit the shop!',t:0,col:'#7dff8a'};sfx('clear');
  P.wave++;
  S.gateHp=Math.min(gateMax(),S.gateHp+gateMax()*.35);S.breached=false;
  S.state='break';S.timer=10;
}
function result(win,stars){return{win,ch:CH.idx,stars:stars||0,wave:P.wave,waves:CH.waves,kills:S.run.kills,coins:S.run.coins,gold:Math.round(S.run.gold),gems:S.run.gems,crits:S.run.crits,time:S.run.t,quit:false}}
function victory(){
  S.state='won';const f=S.towerHp/towerMax(),stars=f>=.7?3:f>=.35?2:1;sfx('clear');
  S.banner={text:'VICTORY!',sub:CH.name+' defended',t:0,col:'#ffd54a'};
  const id=battleId;setTimeout(()=>{if(id===battleId&&mode==='battle')App.onBattleEnd(result(true,stars))},1400);
}
// battleId guards the delayed result screen: quitting or restarting before it fires must not show (and pay) a stale result
function gameOver(){if(S.state==='over')return;S.state='over';sfx('over');const id=battleId;setTimeout(()=>{if(id===battleId&&mode==='battle')App.onBattleEnd(result(false))},800)}

/* ============================ particles ============================ */
function addP(o){S.parts.push(Object.assign({vx:0,vy:0,life:.4,max:.4,size:2,color:'#fff',kind:'spark',drag:0,grow:0,rot:0,vr:0},o,{max:o.life}))}
function addText(x,y,text,color,size=12){addP({kind:'text',x,y,vy:-38,life:.9,text,color,size,drag:1.5})}
function sparks(x,y,ang,n,cols,spd=140,life=.28){
  for(let i=0;i<n;i++){const a=ang+rand(-.9,.9),s=rand(spd*.4,spd);addP({kind:'spark',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(life*.6,life),size:rand(1.4,2.6),color:cols[i%cols.length],drag:3})}
}
function puff(x,y,n,col,size=6,spd=40,life=.5,grow=14){
  for(let i=0;i<n;i++){const a=rand(0,6.283),s=rand(0,spd);addP({kind:'puff',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(life*.6,life),size:rand(size*.6,size),color:col,drag:2.5,grow})}
}
function shake(a){S.shake=Math.max(S.shake,a)}

/* ============================ combat ============================ */
function nearestEnemy(x,y,range){let best=null,bd=1e9;for(const e of S.enemies){if(e.y<-6)continue;const d=Math.hypot(e.x-x,e.y-y)-e.r;if(d<=range&&d<bd){bd=d;best=e}}return best}
function hurt(e,dmg,ang,silent,crit){
  if(e.hp<=0)return;e.hp-=dmg;e.flash=.1;e.x+=Math.cos(ang)*1.2;e.y+=Math.sin(ang)*1.2;
  if(crit){S.run.crits++;App.track('crits',1)}
  if(!silent&&(crit||dmg>=12||Math.random()<.25))addText(e.x+rand(-6,6),e.y-e.r-4,Math.round(dmg)+(crit?'!':''),crit?'#ff8a3c':dmg>=40?'#ffd54a':'#fff',crit?18:dmg>=40?15:11);
  sfx('hit');
  if(e.type==='boss'&&!e.enraged&&e.hp>0&&e.hp<e.max*.5){   // phase two: faster, angrier, and it calls for help
    e.enraged=true;e.spd*=1.6;e.rate*=1.4;shake(7);sfx('over');
    S.banner={text:'ENRAGED!',sub:e.name+' calls for help',t:0,col:'#ff3b3b'};
    for(let k=0;k<5;k++){spawnEnemy('scout');const s=S.enemies[S.enemies.length-1];s.x=clamp(e.x+rand(-60,60),26,W-26);s.y=e.y-rand(10,40);S.waveTotal++}
  }
  if(e.hp<=0)killEnemy(e,ang);
}
function killEnemy(e,ang,noLoot){
  const i=S.enemies.indexOf(e);if(i<0)return;S.enemies.splice(i,1);S.waveKilled++;
  const t=ET[e.type];
  if(e===S.boss)S.boss=null;
  if(e.type==='bomber'&&!noLoot)explode(e.x,e.y,46,e.max*3+40*lvMul(),'#ff6a3a');   // a shot bomber blasts the enemies around it
  if(noLoot)return;
  S.combo++;S.comboT=1.6;
  if(S.combo>=10&&S.combo%10===0){const b=Math.round(S.combo*(1+P.wave*.2));P.coins+=b;S.run.coins+=b;
    addText(CX,CY-110,S.combo+' COMBO! +'+b,'#ff9a3c',20);sfx('clear');shake(2)}
  S.corpses.push({x:e.x,y:e.y,ang:e.ang,t:0,r:e.r,color:look(e.type).color,helm:look(e.type).helm,vx:Math.cos(ang)*60,vy:Math.sin(ang)*60,spin:rand(-4,4)});
  const big=e.type==='brute'||e.type==='boss';
  puff(e.x,e.y,big?14:7,'rgba(230,220,200,.85)',e.r*.7,50,.5,18);
  sparks(e.x,e.y,ang,8,['#ffd54a','#ff9a3c','#fff'],160,.4);
  sfx('die');
  if(e.type==='boss'){shake(10);explode(e.x,e.y,70,0,'#ffd54a');addText(e.x,e.y-40,e.name+' DEFEATED!','#ffd54a',20)}
  killStats(e);
  const val=Math.max(1,Math.round(e.coin)),n=clamp(Math.ceil(val/8),1,big?14:5),each=Math.floor(val/n);let rest=val-each*n;
  for(let k=0;k<n;k++){const a=rand(0,6.283),s=rand(25,70);S.coins.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,z:0,vz:rand(120,210),v:each+(k===0?rest:0),state:0,t:0,sp:0,rot:rand(0,6)})}
}
// chain lightning: hits `first`, then jumps to the nearest unhit enemy within `hop` px, losing 15% per jump
function zap(x,y,first,dmg,n,hop,crit){
  const pts=[[x,y]],hit=[];let e=first,d=dmg;
  while(e&&hit.length<n){
    pts.push([e.x,e.y]);hit.push(e);
    let nx=null,bd=hop;for(const o of S.enemies){if(hit.includes(o)||o.y<-6)continue;const dd=Math.hypot(o.x-e.x,o.y-e.y);if(dd<bd){bd=dd;nx=o}}
    hurt(e,d,Math.atan2(e.y-y,e.x-x),false,crit);d*=.85;e=nx;
  }
  addP({kind:'bolt',x,y,pts,life:.16,color:'#bfe9ff'});
  for(const h of hit)sparks(h.x,h.y,0,3,['#bfe9ff','#fff'],110,.2);
}
function shoot(){
  const p=S.pl,w=WEAPONS[P.weapon],st=wstats(),n=w.pellets,mz=MUZ[P.weapon]+4,pa=p.ang+Math.PI/2;
  if(w.kind==='arc'){
    const mx=CX+Math.cos(p.ang)*mz,my=CY+Math.sin(p.ang)*mz,cr=Math.random()<.03+.02*(wup().crit||0);
    let tgt=null,bd=.35;   // the enemy in range closest to the aim line
    for(const e of S.enemies){if(e.y<-6||Math.hypot(e.x-CX,e.y-CY)-e.r>st.range)continue;const da=Math.abs(angDiff(p.ang,Math.atan2(e.y-CY,e.x-CX)));if(da<bd){bd=da;tgt=e}}
    if(tgt)zap(mx,my,tgt,st.dmg*(cr?2:1),w.chain,95,cr);
    else addP({kind:'bolt',x:mx,y:my,pts:[[mx,my],[CX+Math.cos(p.ang)*st.range,CY+Math.sin(p.ang)*st.range]],life:.12,color:'#bfe9ff'});
    p.recoil=1;p.flash=.06;sfx('shot','arc');return;
  }
  for(let i=0;i<n;i++){
    const cr=Math.random()<.03+.02*(wup().crit||0),off=w.dual?(i?4.5:-4.5):0;
    const mx=CX+Math.cos(p.ang)*mz+Math.cos(pa)*off,my=CY+Math.sin(p.ang)*mz+Math.sin(pa)*off;
    const a=n>1?p.ang+((i/(n-1))-.5)*w.spread*1.7+rand(-.05,.05):p.ang+rand(-w.spread,w.spread);
    const life=st.range+24;
    S.bullets.push({x:mx,y:my,px:mx,py:my,vx:Math.cos(a)*w.speed,vy:Math.sin(a)*w.speed,dmg:st.dmg*(cr?2:1),crit:cr,left:life,life,pierce:w.pierce,hit:[],kind:w.kind||'bullet',bul:w.bul,splash:w.splash||0,slow:w.slow||0});
  }
  const mx=CX+Math.cos(p.ang)*mz,my=CY+Math.sin(p.ang)*mz;
  p.recoil=1;p.flash=w.fl||.09;
  const sa=p.ang+Math.PI/2;
  if(!w.nocase)S.parts.push({kind:'casing',x:CX+Math.cos(p.ang)*10+Math.cos(sa)*5,y:CY+Math.sin(p.ang)*10+Math.sin(sa)*5,vx:Math.cos(sa)*rand(50,110)+rand(-20,20),vy:Math.sin(sa)*rand(50,110)+rand(-20,20),life:.7,max:.7,size:w.cs||2.4,color:w.shell||'#f3c34a',drag:3.5,rot:rand(0,6),vr:rand(-14,14)});
  if(w.shake){puff(mx,my,4,'rgba(220,220,220,.7)',4,60,.5,10);shake(w.shake)}
  else if(!w.nocase&&Math.random()<.5)puff(mx,my,1,'rgba(220,220,220,.5)',3,25,.35,8);
  sfx('shot',P.weapon);
}
function updatePlayer(dt){
  const p=S.pl,st=wstats();
  p.recoil=Math.max(0,p.recoil-dt*9);p.flash=Math.max(0,p.flash-dt);p.cool-=dt;
  let aimA=null,tgt=null;const manual=ptr.down&&!ptr.ui;
  if(manual)aimA=Math.atan2(ptr.y-CY,ptr.x-CX);
  else{tgt=nearestEnemy(CX,CY,st.range);if(tgt)aimA=Math.atan2(tgt.y-CY,tgt.x-CX)}
  if(aimA!==null)p.ang=lerpAng(p.ang,aimA,Math.min(1,dt*20));
  const firing=aimA!==null;
  if(firing&&p.cool<=0&&Math.abs(angDiff(p.ang,aimA))<.3){shoot();p.cool=Math.max(p.cool,-.05)+1/st.rate}
  p.spinV+=((firing?1:0)*28-p.spinV)*Math.min(1,dt*6);p.spin+=p.spinV*dt;
}
function updateTurrets(dt){
  S.ar.forEach((s,i)=>{
    const l=P.archers[i];if(!l)return;const sl=ARCHER_SLOTS[i],fr=P.akind[i]==='frost',st=fr?frostStat(l):archerStat(l);
    s.cd-=dt;s.draw=Math.max(0,s.draw-dt*5);
    // frost towers prefer enemies that are not slowed yet
    const t=fr?(S.enemies.find(e=>e.y>-6&&!(e.slow>0)&&Math.hypot(e.x-sl.x,e.y-sl.y)-e.r<=st.range)||nearestEnemy(sl.x,sl.y,st.range)):nearestEnemy(sl.x,sl.y,st.range);
    if(t){const lead=Math.hypot(t.x-sl.x,t.y-sl.y)/520,ax=t.x+t.vx*lead,ay=t.y+t.vy*lead,a=Math.atan2(ay-sl.y,ax-sl.x);
      s.ang=lerpAng(s.ang,a,Math.min(1,dt*14));
      if(s.cd<=0&&Math.abs(angDiff(s.ang,a))<.3){
        s.cd=1/st.rate;s.draw=1;
        if(fr){S.bullets.push({x:sl.x,y:sl.y,px:sl.x,py:sl.y,vx:Math.cos(a)*460,vy:Math.sin(a)*460,dmg:st.dmg,left:st.range+30,pierce:0,hit:[],kind:'ice',slow:st.slow,frost:st.splash});sfx('arrow')}
        else{S.bullets.push({x:sl.x,y:sl.y,px:sl.x,py:sl.y,vx:Math.cos(a)*520,vy:Math.sin(a)*520,dmg:st.dmg,left:st.range+30,pierce:0,hit:[],kind:'arrow'});sfx('arrow')}}}
  });
  S.cn.forEach((s,i)=>{
    const l=P.cannons[i];if(!l)return;const sl=CANNON_SLOTS[i];
    if(P.ckind[i]==='tesla'){
      const st=teslaStat(l);s.cd-=dt;s.rec=Math.max(0,s.rec-dt*4);
      const t=nearestEnemy(sl.x,sl.y,st.range);
      if(t&&s.cd<=0){s.cd=1/st.rate;s.rec=1;zap(sl.x,sl.y-10,t,st.dmg,st.chain,90,false);sfx('shot','arc')}
      return;
    }
    const st=cannonStat(l);
    s.cd-=dt;s.rec=Math.max(0,s.rec-dt*4);
    const t=nearestEnemy(sl.x,sl.y,st.range);
    if(t){let tx=t.x,ty=t.y;const d0=Math.hypot(tx-sl.x,ty-sl.y),dur=Math.max(.35,d0/300);tx+=t.vx*dur;ty+=t.vy*dur;
      const a=Math.atan2(ty-sl.y,tx-sl.x);s.ang=lerpAng(s.ang,a,Math.min(1,dt*8));
      if(s.cd<=0&&Math.abs(angDiff(s.ang,a))<.2){
        s.cd=1/st.rate;s.rec=1;const mx=sl.x+Math.cos(s.ang)*24,my=sl.y+Math.sin(s.ang)*24;
        S.balls.push({sx:mx,sy:my,tx,ty,t:0,dur,dmg:st.dmg,splash:st.splash,x:mx,y:my,z:0});
        puff(mx,my,6,'rgba(210,210,210,.8)',6,50,.7,14);sparks(mx,my,s.ang,6,['#ffd54a','#ff8a3c'],200,.2);shake(2.5);sfx('cannon')}}
  });
}
function updateBullets(dt){
  for(let i=S.bullets.length-1;i>=0;i--){
    const b=S.bullets[i];b.px=b.x;b.py=b.y;const step=Math.hypot(b.vx,b.vy)*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.left-=step;
    let dead=b.left<=0||b.x<-30||b.x>W+30||b.y<-40||b.y>H+30;
    if(b.kind==='rocket'&&Math.random()<.6)puff(b.x,b.y,1,'rgba(210,210,210,.55)',3,15,.4,8);
    if(dead&&b.splash&&b.left<=0){explode(b.x,b.y,b.splash,b.dmg);S.bullets.splice(i,1);continue}
    if(!dead){
      const sx=b.x-b.px,sy=b.y-b.py,sl=sx*sx+sy*sy||1;
      // backwards, so an enemy killed (spliced out) by this hit does not make the loop skip the next one
      for(let j=S.enemies.length-1;j>=0;j--){
        const e=S.enemies[j];if(!e||b.hit.includes(e))continue;
        const t=clamp(((e.x-b.px)*sx+(e.y-b.py)*sy)/sl,0,1),qx=b.px+sx*t,qy=b.py+sy*t;
        if(Math.hypot(e.x-qx,e.y-qy)<=e.r+2){
          b.hit.push(e);const ang=Math.atan2(b.vy,b.vx);
          if(b.splash){explode(qx,qy,b.splash,b.dmg);dead=true;break}
          if(b.frost){addP({kind:'ring',x:qx,y:qy,life:.3,size:b.frost,color:'#9fe3ff'});for(const o of S.enemies)if(Math.hypot(o.x-qx,o.y-qy)<=b.frost+o.r)o.slow=Math.max(o.slow||0,b.slow)}
          else if(b.slow)e.slow=Math.max(e.slow||0,b.slow);
          if(b.kind==='ice')sparks(qx,qy,ang+Math.PI,4,['#bfeaff','#fff'],110,.25);
          else if(b.kind!=='flame')sparks(qx,qy,ang+Math.PI,4,['#ffe27a','#fff','#ff9a3c'],130,.25);
          hurt(e,b.dmg,ang,false,b.crit);
          if(b.pierce--<=0){dead=true;break}
        }
      }
    }
    if(dead)S.bullets.splice(i,1);
  }
  for(let i=S.rocks.length-1;i>=0;i--){
    const r=S.rocks[i];r.t+=dt;const f=Math.min(1,r.t/r.dur);r.x=r.sx+(r.tx-r.sx)*f;r.y=r.sy+(r.ty-r.sy)*f;r.z=Math.sin(f*Math.PI)*28;
    if(f<1)continue;S.rocks.splice(i,1);puff(r.x,r.y,4,'rgba(160,130,90,.8)',4,40,.4,8);
    if(r.mode==='gate'){if(S.gateHp>0){S.gateHp=Math.max(0,S.gateHp-r.dmg);S.gateFlash=.12;sfx('gate')}}
    else{S.towerHp-=r.dmg;S.towerFlash=.12;sfx('tower');if(S.towerHp<=0){S.towerHp=0;gameOver();return}}
  }
  for(let i=S.balls.length-1;i>=0;i--){
    const b=S.balls[i];b.t+=dt;const f=Math.min(1,b.t/b.dur);b.x=b.sx+(b.tx-b.sx)*f;b.y=b.sy+(b.ty-b.sy)*f;b.z=Math.sin(f*Math.PI)*34;
    if(f>=1){
      S.balls.splice(i,1);explode(b.tx,b.ty,b.splash,b.dmg);
    }
  }
}
function explode(x,y,r,dmg,col='#ffb347'){
  sfx('boom');shake(6);
  S.decals.push({x,y,r:r*.75,t:0});
  addP({kind:'ring',x,y,life:.35,size:r,color:col});
  addP({kind:'glow',x,y,life:.22,size:r*1.3,color:'#ffd27a'});
  puff(x,y,10,'rgba(70,60,55,.8)',r*.35,70,.9,26);
  puff(x,y,8,'rgba(255,140,50,.9)',r*.3,90,.4,20);
  sparks(x,y,0,18,['#ffd54a','#ff8a3c','#fff'],260,.5);
  if(dmg>0)for(const e of S.enemies.slice()){const d=Math.hypot(e.x-x,e.y-y);if(d<=r+e.r){hurt(e,dmg*(1-.5*d/(r+e.r)),Math.atan2(e.y-y,e.x-x),false);if(e.hp>0){e.x+=(e.x-x)/(d||1)*6;e.y+=(e.y-y)/(d||1)*6}}}
}

/* ============================ enemies ============================ */
function updateEnemies(dt){
  const gateAlive=S.gateHp>0,wd=WALLS[P.wall-1];
  if(!gateAlive&&!S.breached){S.breached=true;S.banner={text:'GATE BREACHED!',sub:'defend the tower!',t:0,col:'#ff6a5e'};shake(8)}
  for(const e of S.enemies.slice()){   // a copy: spikes and bombers can remove enemies mid-loop
    if(e.hp<=0)continue;
    const t=ET[e.type];e.flash=Math.max(0,e.flash-dt);e.slow=Math.max(0,(e.slow||0)-dt);e.cd-=dt*(e.slow>0?.5:1);
    if(!e.inside&&!gateAlive&&e.y>WT+WALL_T+2)e.inside=true;
    if(t.heal&&e.y>0&&(e.healT-=dt)<=0){   // shaman: heals 12% to every hurt enemy nearby
      e.healT=2.5;let n=0;
      for(const o of S.enemies)if(o.hp<o.max&&Math.hypot(o.x-e.x,o.y-e.y)<75){o.hp=Math.min(o.max,o.hp+o.max*.12);n++;sparks(o.x,o.y,-Math.PI/2,2,['#7affc8','#fff'],50,.4)}
      if(n)addP({kind:'ring',x:e.x,y:e.y,life:.5,size:75,color:'#7affc8'});
    }
    let tx,ty,inRange=false,mode;
    if(e.inside){tx=CX;ty=CY;mode='tower';inRange=Math.hypot(e.x-CX,e.y-CY)<=TOWER_R+e.r+4+(t.ranged?t.ranged*.6:0)}
    else if(gateAlive){tx=CX+e.off;ty=WT-2;mode='gate';const px=clamp(e.x,CX-GATE_HALF,CX+GATE_HALF);inRange=Math.hypot(e.x-px,e.y-WT)<=e.r+6+(t.ranged||0)}
    else{tx=CX;ty=WT+44;mode='enter'}
    if(inRange&&t.bomb){   // bomber reached its target: blow up on it, no loot
      if(mode==='gate'){S.gateHp=Math.max(0,S.gateHp-e.dmg);S.gateFlash=.2;sfx('gate')}else{S.towerHp-=e.dmg;S.towerFlash=.2;sfx('tower')}
      explode(e.x,e.y,30,0,'#ff6a3a');killEnemy(e,0,true);
      if(S.towerHp<=0){S.towerHp=0;gameOver();return}
      continue;
    }
    const ox=e.x,oy=e.y,ta=Math.atan2(ty-e.y,tx-e.x);
    if(inRange){
      e.ang=lerpAng(e.ang,mode==='tower'?Math.atan2(CY-e.y,CX-e.x):Math.PI/2,Math.min(1,dt*12));
      if(e.swing<0&&e.cd<=0){e.swing=0;e.swHit=false;e.cd=1/e.rate}
    }else{
      const d=Math.hypot(tx-e.x,ty-e.y),s=Math.min(e.spd*(e.slow>0?.4:1)*dt,d);e.x+=Math.cos(ta)*s;e.y+=Math.sin(ta)*s;
      e.ang=lerpAng(e.ang,ta,Math.min(1,dt*10));e.walk+=dt*e.spd*.22;
    }
    if(e.swing>=0){
      e.swing+=dt/.32;
      if(!e.swHit&&e.swing>=.5){
        e.swHit=true;
        if(t.ranged){   // throw a rock; damage lands when it does
          const gx=mode==='gate'?clamp(e.x,CX-GATE_HALF,CX+GATE_HALF):CX,gy=mode==='gate'?WT:CY,d=Math.hypot(gx-e.x,gy-e.y);
          S.rocks.push({sx:e.x,sy:e.y,tx:gx+rand(-4,4),ty:gy,x:e.x,y:e.y,z:0,t:0,dur:Math.max(.3,d/260),dmg:e.dmg,mode});
        }
        else if(mode==='gate'&&gateAlive){S.gateHp=Math.max(0,S.gateHp-e.dmg);S.gateFlash=.12;sfx('gate');shake(1.6);
          const gx=clamp(e.x,CX-GATE_HALF,CX+GATE_HALF);sparks(gx,WT,-Math.PI/2,4,['#e8c98a','#fff','#b3813f'],110,.3);
          if(wd.thorn>0){hurt(e,wd.thorn,-Math.PI/2,true);addText(e.x,e.y-e.r-10,'thorns','#ff9a9a',9)}}
        else if(mode==='tower'){S.towerHp-=e.dmg;S.towerFlash=.15;sfx('tower');shake(3);sparks(e.x+Math.cos(e.ang)*e.r,e.y+Math.sin(e.ang)*e.r,e.ang+Math.PI,4,['#ff6a5e','#fff'],120,.3);
          if(S.towerHp<=0){S.towerHp=0;gameOver();return}}
      }
      if(e.swing>=1)e.swing=-1;
    }
    e.vx=(e.x-ox)/dt;e.vy=(e.y-oy)/dt;
    if(P.spike&&mode==='gate'&&inRange&&!t.ranged&&e.hp>0)hurt(e,spikeDps(P.spike)*dt,-Math.PI/2,true);
  }
  // separation
  const E=S.enemies;
  for(let i=0;i<E.length;i++)for(let j=i+1;j<E.length;j++){
    const a=E[i],b=E[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r-1,d2=dx*dx+dy*dy;
    if(d2<m*m&&d2>.0001){const d=Math.sqrt(d2),o=(m-d)*.5,ux=dx/d,uy=dy/d,wa=b.r/(a.r+b.r),wb=a.r/(a.r+b.r);a.x-=ux*o*wa*2*.5;a.y-=uy*o*wa*2*.5;b.x+=ux*o*wb*2*.5;b.y+=uy*o*wb*2*.5}
    else if(d2<=.0001){a.x+=rand(-.5,.5);b.y+=rand(-.5,.5)}
  }
  for(const e of E){
    if(e.inside){e.x=clamp(e.x,WL+WALL_T+e.r,WR-WALL_T-e.r);e.y=clamp(e.y,WT+WALL_T+e.r*.4,WB-WALL_T-e.r)}
    else{
      const L=WL-e.r,R=WR+e.r,Tp=WT-e.r,B=WB+e.r;
      if(e.x>L&&e.x<R&&e.y>Tp&&e.y<B&&!(S.gateHp<=0&&Math.abs(e.x-CX)<GATE_HALF-e.r*.4)){
        const dl=e.x-L,dr=R-e.x,dt_=e.y-Tp,db=B-e.y,m=Math.min(dl,dr,dt_,db);
        if(m===dt_)e.y=Tp;else if(m===dl)e.x=L;else if(m===dr)e.x=R;else e.y=B;
      }
    }
  }
}

/* ============================ coins / particles ============================ */
function updateCoins(dt){
  for(let i=S.coins.length-1;i>=0;i--){
    const c=S.coins[i];c.rot+=dt*10;
    if(c.state===0){
      c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=1-Math.min(1,dt*3);c.vy*=1-Math.min(1,dt*3);
      c.z+=c.vz*dt;c.vz-=760*dt;if(c.z<0){c.z=0;c.vz=Math.abs(c.vz)>60?-c.vz*.45:0}
      if(c.t>.6)c.state=1;
    }else{
      c.sp=Math.min(900,c.sp+dt*1500);const dx=HUD_COIN[0]-c.x,dy=HUD_COIN[1]-(c.y-c.z),d=Math.hypot(dx,dy),s=c.sp*dt;
      if(d<=s+8){if(c.gem){Acc().gems+=c.v;S.run.gems+=c.v;addText(HUD_COIN[0]+34,HUD_COIN[1]+34,'+'+c.v+' gem','#7fe3ff',12)}else{P.coins+=c.v;S.run.coins+=c.v;App.track('coins',c.v)}S.coinPulse=.15;sfx('coin');S.coins.splice(i,1);continue}
      c.x+=dx/d*s;c.y+=dy/d*s;
      if(c.z>0){c.y-=0;c.z=Math.max(0,c.z-dt*200)}
    }
  }
}
function updateParts(dt){
  for(let i=S.parts.length-1;i>=0;i--){
    const p=S.parts[i];p.life-=dt;if(p.life<=0){S.parts.splice(i,1);continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;const d=1-Math.min(1,p.drag*dt);p.vx*=d;p.vy*=d;p.size+=p.grow*dt;p.rot+=p.vr*dt;
  }
  for(let i=S.corpses.length-1;i>=0;i--){const c=S.corpses[i];c.t+=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=.9;c.vy*=.9;c.ang+=c.spin*dt;c.spin*=.94;if(c.t>1.3)S.corpses.splice(i,1)}
  for(let i=S.decals.length-1;i>=0;i--){S.decals[i].t+=dt;if(S.decals[i].t>7)S.decals.splice(i,1)}
}

/* ============================ abilities, ambience ============================ */
const AB_MAX=[30,40,45];
function updateMeteors(dt){
  for(let i=S.meteors.length-1;i>=0;i--){const m=S.meteors[i];m.t+=dt;if(m.t>=m.dur){explode(m.x,m.y,64,m.dmg);S.meteors.splice(i,1)}}
}
function drawMeteors(){
  const c=ctx;
  for(const m of S.meteors){
    const f=clamp(m.t/m.dur,0,1);
    c.globalAlpha=.3+.25*Math.sin(T*20);c.strokeStyle='#ff5a3a';c.lineWidth=2;c.beginPath();c.arc(m.x,m.y,64*(.5+.5*f),0,7);c.stroke();c.globalAlpha=1;
    ell(c,m.x,m.y,10+14*f,6+8*f,'rgba(255,60,20,'+(.15+.25*f)+')');
    if(m.t<0)continue;
    const x=m.x-(1-f)*160,y=m.y-(1-f)*520;
    c.globalCompositeOperation='lighter';c.lineCap='round';
    c.strokeStyle='rgba(255,140,40,.55)';c.lineWidth=14;c.beginPath();c.moveTo(x-.29*90,y-.95*90);c.lineTo(x,y);c.stroke();
    c.strokeStyle='rgba(255,230,150,.8)';c.lineWidth=6;c.beginPath();c.moveTo(x-.29*60,y-.95*60);c.lineTo(x,y);c.stroke();
    circ(c,x,y,13,'rgba(255,120,30,.8)');circ(c,x,y,7,'#fff6c0');
    c.globalCompositeOperation='source-over';
  }
}
function cast(i){
  if(mode!=='battle'||S.paused||S.state==='over'||S.state==='won')return false;
  const a=S.ab[i];if(a.cd>0)return false;
  const E=S.enemies.filter(e=>e.y>-10);
  if(i===0){
    if(!E.length)return false;
    const sc=E.map(e=>[E.filter(o=>Math.hypot(o.x-e.x,o.y-e.y)<60).length,e]).sort((a,b)=>b[0]-a[0]);
    const picks=[];for(const [,e] of sc){if(picks.every(p=>Math.hypot(p.x-e.x,p.y-e.y)>55))picks.push({x:e.x,y:e.y});if(picks.length>=3)break}
    const dmg=(160+12*P.wave)*lvMul()*(1+.35*P.abl[0]);   // grows with the chapter, or meteors stop mattering after chapter 5
    picks.forEach((p,k)=>S.meteors.push({x:p.x,y:p.y,t:-k*.25,dur:.8,dmg}));sfx('wave');
  }else if(i===1){
    if(!E.length)return false;
    for(const e of S.enemies)e.slow=5+P.abl[1];
    addP({kind:'ring',x:CX,y:CY,life:.6,size:330,color:'#9fe3ff'});addP({kind:'glow',x:CX,y:CY,life:.4,size:120,color:'#bfeaff'});
    for(const e of E)sparks(e.x,e.y,-Math.PI/2,5,['#bfeaff','#fff'],90,.5);
    sfx('buy');
  }else{
    if(S.gateHp>=gateMax()&&S.towerHp>=towerMax())return false;
    S.gateHp=Math.min(gateMax(),S.gateHp+gateMax()*(.3+.06*P.abl[2]));S.towerHp=Math.min(towerMax(),S.towerHp+towerMax()*(.25+.05*P.abl[2]));
    addP({kind:'ring',x:CX,y:CY,life:.6,size:120,color:'#7dff8a'});addText(CX,CY-50,'+REPAIR','#7dff8a',16);addText(CX,WT-40,'+GATE','#7dff8a',13);
    sparks(CX,CY,-Math.PI/2,12,['#7dff8a','#fff'],120,.6);sfx('clear');
  }
  a.cd=a.max;App.track('abilities',1);shake(3);return true;
}
function initAmb(){
  const th=thm();S.amb=[];
  for(let i=0;i<34;i++)S.amb.push({x:rand(0,W),y:rand(0,H),r:rand(1.2,3.2),ph:rand(0,6.3),sp:rand(.6,1.4),c:th.ambc[i%th.ambc.length]});
}
function updateAmb(dt){
  const k=thm().amb;
  for(const a of S.amb){
    a.ph+=dt*a.sp*2;
    if(k==='snow'){a.y+=dt*28*a.sp;a.x+=Math.sin(a.ph)*14*dt}
    else if(k==='ember'||k==='wisp'){a.y-=dt*26*a.sp;a.x+=Math.sin(a.ph)*10*dt}
    else if(k==='dust'){a.x+=dt*45*a.sp;a.y+=Math.sin(a.ph)*6*dt}
    else if(k==='leaf'){a.x+=dt*18*a.sp;a.y+=dt*14*a.sp}
    else{a.x+=Math.sin(a.ph)*9*dt;a.y+=Math.cos(a.ph*.7)*7*dt}
    if(a.y>H+6)a.y=-6;if(a.y<-6)a.y=H+6;if(a.x>W+6)a.x=-6;if(a.x<-6)a.x=W+6;
  }
}
function drawAmb(){
  const k=thm().amb,c=ctx;
  for(const a of S.amb){
    if(k==='firefly'||k==='wisp'||k==='ember'){c.globalCompositeOperation='lighter';c.globalAlpha=.35+.35*Math.sin(a.ph*2);circ(c,a.x,a.y,a.r*2.4,a.c);c.globalAlpha=.9;circ(c,a.x,a.y,a.r*.7,'#fff');c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    else if(k==='leaf'){c.globalAlpha=.8;ell(c,a.x,a.y,a.r*1.6,a.r*.8,a.c,a.ph);c.globalAlpha=1}
    else if(k==='dust'){c.globalAlpha=.3;ell(c,a.x,a.y,a.r*4,a.r*.6,a.c);c.globalAlpha=1}
    else{c.globalAlpha=.85;circ(c,a.x,a.y,a.r,a.c);c.globalAlpha=1}
  }
}
function killStats(e){
  S.run.kills++;App.track('kills',1);App.addXp(1);
  if(e.type==='brute')App.track('bosses',1);
  S.run.gold+=({boss:40,brute:15,knight:2.5,shaman:3,scout:1}[e.type]||1.5)*CH.idx*App.goldMul();
  const gn=e.type==='boss'?2+(Math.random()<.5?1:0):e.type==='brute'?(Math.random()<.35?1:0):(Math.random()<.002?1:0);
  for(let k=0;k<gn;k++){const a=rand(0,6.283),s=rand(30,80);S.coins.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,z:0,vz:rand(140,220),v:1,gem:true,state:0,t:0,sp:0,rot:rand(0,6)})}
}
function doAct(n,a,b){const c0=P.coins;ACTS[n](a,b);if(P.coins<c0&&!/repair/.test(n))App.track('builds',1)}
const abEls=[...document.querySelectorAll('.ab')];
function hudAb(){abEls.forEach((b,i)=>{const a=S.ab[i];if(!a)return;b.style.setProperty('--p',(a.cd>0?a.cd/a.max*360:0)+'deg');b.classList.toggle('rdy',a.cd<=0);b.lastElementChild.textContent=a.cd>0?Math.ceil(a.cd):''})}

/* ============================ main update ============================ */
function update(dt){
  S.time+=dt;S.shake=Math.max(0,S.shake-dt*24);S.gateFlash=Math.max(0,S.gateFlash-dt);S.towerFlash=Math.max(0,S.towerFlash-dt);
  S.coinPulse=Math.max(0,(S.coinPulse||0)-dt);
  if((S.comboT-=dt)<=0)S.combo=0;
  if(S.banner){S.banner.t+=dt;if(S.banner.t>2.4)S.banner=null}
  if(S.state==='break'){S.timer-=dt;if(autoWave&&S.timer>1.5)S.timer=1.5;if(S.timer<=0)startWave()}
  else if(S.state==='wave'){
    S.spawnT-=dt;
    if(S.spawnQ.length&&S.spawnT<=0){const nx=S.spawnQ.pop();spawnEnemy(nx);
      S.spawnT=(nx==='boss'?2.5:Math.max(.2,1.4-(P.wave+CH.base)*.04)*rand(.7,1.2)/(1+.3*hd()))*(S.rush?.4:1);
      if(S.spawnQ[S.spawnQ.length-1]==='boss')S.spawnT+=2.5}   // a pause before the boss walks in
  }
  S.run.t+=dt;for(const a of S.ab)a.cd=Math.max(0,a.cd-dt);updatePlayer(dt);updateTurrets(dt);updateEnemies(dt);if(S.state==='over')return;updateMeteors(dt);updateAmb(dt);
  updateBullets(dt);updateCoins(dt);updateParts(dt);
  if(S.state==='wave'&&!S.spawnQ.length&&!S.enemies.length)endWave();
}

/* ============================ rendering ============================ */
function drawHero(c,x,y,o){
  const k=o.weapon,sk=o.skin,rec=o.rec||0,spin=o.spin||0,t=o.t||0;
  c.save();c.translate(x,y);
  if(sk.aura){const g=c.createRadialGradient(0,0,4,0,0,36);g.addColorStop(0,sk.aura+'cc');g.addColorStop(1,sk.aura+'00');c.globalAlpha=.55+Math.sin(t*3)*.2;c.fillStyle=g;c.beginPath();c.arc(0,0,36,0,7);c.fill();c.globalAlpha=1}
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(1,4,17,12,0,0,7);c.fill();
  c.rotate(o.ang);c.translate(-rec*2.5,0);
  const fl=Math.sin(t*6)*2;
  c.fillStyle=sk.cape[0];c.beginPath();c.moveTo(-2,-12);c.quadraticCurveTo(-22,-10+fl,-25,0);c.quadraticCurveTo(-22,10-fl,-2,12);c.closePath();c.fill();
  c.strokeStyle=sk.cape[1];c.lineWidth=1.2;c.beginPath();c.moveTo(-6,-8);c.quadraticCurveTo(-18,-2,-22,0);c.moveTo(-6,8);c.quadraticCurveTo(-18,2,-22,0);c.stroke();
  ell(c,-3,-6,5.5,3.4,sk.boots);ell(c,-3,6,5.5,3.4,sk.boots);
  let g=c.createLinearGradient(0,-12,0,12);g.addColorStop(0,sk.armor[0]);g.addColorStop(.5,sk.armor[1]);g.addColorStop(1,sk.armor[2]);
  fillRR(c,-8,-12,17,24,7,g);c.strokeStyle=sk.armor[3];c.lineWidth=1.2;rr(c,-8,-12,17,24,7);c.stroke();
  fillRR(c,-8,-2,17,4,1,sk.belt[0]);fillRR(c,-1,-3,4,6,1,sk.belt[1]);
  c.strokeStyle=sk.armor[0];c.lineWidth=1;c.beginPath();c.moveTo(3,-8);c.lineTo(3,8);c.stroke();
  const gx=10-rec*5,len=WEAPONS[k].len;
  const rh=[gx+1,4],lh=[gx+Math.min(len-2,WEAPONS[k].hand),-3];
  c.lineCap='round';c.strokeStyle=sk.armor[2];c.lineWidth=6;
  c.beginPath();c.moveTo(0,11);c.lineTo(rh[0],rh[1]);c.stroke();c.beginPath();c.moveTo(0,-11);c.lineTo(lh[0],lh[1]);c.stroke();
  c.strokeStyle=sk.armor[1];c.lineWidth=4;c.beginPath();c.moveTo(0,11);c.lineTo(rh[0],rh[1]);c.stroke();c.beginPath();c.moveTo(0,-11);c.lineTo(lh[0],lh[1]);c.stroke();
  c.save();c.translate(gx,0);drawGun(c,k,spin);c.restore();
  circ(c,rh[0],rh[1],3.4,sk.skin||'#f0c39a');circ(c,lh[0],lh[1],3.4,sk.skin||'#f0c39a');
  for(const s of[-1,1]){circ(c,0,s*12,6.4,sk.pad[0]);circ(c,0,s*12,5,sk.pad[1]);circ(c,-.8,s*12-.8,2.2,'rgba(255,255,255,.7)');c.strokeStyle=sk.pad[2];c.lineWidth=1;c.beginPath();c.arc(0,s*12,5.6,0,7);c.stroke()}
  circ(c,1,0,8.6,'rgba(0,0,0,.25)');
  g=c.createRadialGradient(-1,-3,1,1,0,9);g.addColorStop(0,sk.helm[0]);g.addColorStop(1,sk.helm[1]);circ(c,1,0,8.2,g);
  c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();c.arc(1,0,8.2,0,7);c.stroke();
  fillRR(c,6.2,-4.6,3.2,9.2,1.4,sk.visor||'#1a1f29');
  fillRR(c,-7,-1.7,13,3.4,1.7,sk.crest[0]);fillRR(c,-7,-.7,13,1.2,.6,sk.crest[1]);
  c.restore();
  if(o.flash>0&&WEAPONS[k].fsz){
    const mz=MUZ[k]+4,fx=x+Math.cos(o.ang)*(mz-rec*5),fy=y+Math.sin(o.ang)*(mz-rec*5),sz=WEAPONS[k].fsz;
    c.save();c.globalCompositeOperation='lighter';c.translate(fx,fy);c.rotate(o.ang);
    const gr=c.createRadialGradient(0,0,0,0,0,sz);gr.addColorStop(0,'rgba(255,240,170,.95)');gr.addColorStop(.4,'rgba(255,160,40,.5)');gr.addColorStop(1,'rgba(255,100,0,0)');
    c.fillStyle=gr;c.beginPath();c.arc(0,0,sz,0,7);c.fill();
    c.fillStyle='rgba(255,236,150,.95)';c.beginPath();c.moveTo(sz*.25,0);c.lineTo(sz*.6,-sz*.28);c.lineTo(sz*1.35,0);c.lineTo(sz*.6,sz*.28);c.closePath();c.fill();
    c.restore();
  }
}
function drawPlayer(){const p=S.pl;drawHero(ctx,CX,CY,{ang:p.ang,rec:p.recoil,spin:p.spin,flash:p.flash,weapon:P.weapon,skin:App.skin(),t:T})}
// every chapter: olive clothes, dark balaclava, green headband
const militia=()=>true;
const look=type=>militia()?Object.assign({},ET[type],{color:'#5a6040',pad:'#4a5034',helm:'#1e1e1e'}):ET[type];
function drawEnemy(e){
  const t=look(e.type),r=e.r,c=ctx;
  c.save();c.translate(e.x,e.y);
  ell(c,2,r*.6,r*1.1,r*.74,'rgba(0,0,0,.36)');
  c.rotate(e.ang);
  const st=Math.sin(e.walk)*r*.4;
  ell(c,st,-r*.46,r*.42,r*.27,'#2a2420');ell(c,-st,r*.46,r*.42,r*.27,'#2a2420');
  // cape for brute
  const big=e.type==='brute'||e.type==='boss';
  if(big){c.fillStyle=e.type==='boss'?(e.enraged?'#a81a1a':'#5a0f0f'):'#2a1233';c.beginPath();c.moveTo(-r*.2,-r*.9);c.quadraticCurveTo(-r*1.5,-r*.4,-r*1.5,0);c.quadraticCurveTo(-r*1.5,r*.4,-r*.2,r*.9);c.fill()}
  // body
  ell(c,0,0,r*.66,r*.92,t.color);ell(c,-r*.1,-r*.1,r*.4,r*.62,'rgba(255,255,255,.14)');
  c.strokeStyle='#1c120c';c.lineWidth=1.5;c.beginPath();c.ellipse(0,0,r*.66,r*.92,0,0,7);c.stroke();
  fillRR(c,-r*.66,-r*.12,r*1.32,r*.24,2,'#3a2a1c');
  // shield (knight) on left side (-y)
  if(e.type==='knight'){c.save();c.translate(r*.55,-r*.95);c.rotate(.3);ell(c,0,0,r*.5,r*.72,'#38507a');c.strokeStyle='#c8d0da';c.lineWidth=2;c.beginPath();c.ellipse(0,0,r*.5,r*.72,0,0,7);c.stroke();fillRR(c,-r*.07,-r*.5,r*.14,r*1,1,'#e6c35a');fillRR(c,-r*.32,-r*.07,r*.64,r*.14,1,'#e6c35a');c.restore()}
  else{circ(c,r*.1,-r*.95,r*.36,t.pad);c.strokeStyle='#1c120c';c.lineWidth=1.2;c.beginPath();c.arc(r*.1,-r*.95,r*.36,0,7);c.stroke()}
  circ(c,r*.1,r*.95,r*.38,t.pad);c.strokeStyle='#1c120c';c.lineWidth=1.2;c.beginPath();c.arc(r*.1,r*.95,r*.38,0,7);c.stroke();
  // sword arm (+y side)
  const sw=e.swing>=0?e.swing:-1;
  const ang=sw>=0?(1.1-2.6*Math.min(1,sw*1.1)):-.35+Math.sin(e.walk*.8)*.08;
  c.save();c.translate(r*.15,r*.95);c.rotate(ang);
  c.strokeStyle=t.pad;c.lineWidth=r*.5;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(r*.7,0);c.stroke();
  circ(c,r*.75,0,r*.26,'#f0c39a');
  if(e.type==='slinger'){circ(c,r*1.15,0,r*.32,'#8a7a66');circ(c,r*1.05,-r*.1,r*.12,'#b8a890')}
  else if(e.type==='bomber'){circ(c,r*1.25,0,r*.55,'#1a1a1e');circ(c,r*1.1,-r*.2,r*.18,'#5a5a66');c.strokeStyle='#c8a46a';c.lineWidth=1.4;c.beginPath();c.moveTo(r*1.6,0);c.lineTo(r*1.95,-r*.25);c.stroke();
    c.globalCompositeOperation='lighter';circ(c,r*1.95,-r*.25,r*.28+Math.random()*r*.15,'#ffb347');c.globalCompositeOperation='source-over'}
  else if(e.type==='shaman'){fillRR(c,r*.6,-r*.12,r*1.8,r*.24,1,'#6a4a2a');c.globalCompositeOperation='lighter';circ(c,r*2.4,0,r*.55+Math.sin(T*6)*r*.1,'rgba(122,255,200,.5)');c.globalCompositeOperation='source-over';circ(c,r*2.4,0,r*.28,'#dfffee')}
  else{
    const bl=big?r*2.1:e.type==='scout'?r*1.3:r*1.75,bw=big?r*.34:r*.22;
    fillRR(c,r*.7,-bw/2,bl,bw,bw/2.5,'#d9e0e8');fillRR(c,r*.7,-bw/2,bl,bw*.35,bw/3,'#fff');
    fillRR(c,r*.62,-r*.45,r*.18,r*.9,1.5,'#d8b14a');   // guard
  }
  c.restore();
  if(sw>=0&&sw<.9&&!ET[e.type].ranged&&!ET[e.type].heal){c.strokeStyle='rgba(255,255,255,'+(.55*(1-sw))+')';c.lineWidth=r*.35;c.beginPath();c.arc(r*.15,r*.95,r*(e.type==='brute'?2.8:2.4),1.1-2.6*Math.min(1,sw*1.1)-.15,1.1-.05,false);c.stroke()}
  // head
  circ(c,r*.12,0,r*.58,'rgba(0,0,0,.25)');
  const hg=c.createRadialGradient(-r*.1,-r*.25,1,r*.1,0,r*.6);hg.addColorStop(0,'#fff');hg.addColorStop(.25,t.helm);hg.addColorStop(1,'rgba(0,0,0,.5)');
  circ(c,r*.12,0,r*.56,t.helm);if(!militia())circ(c,r*.12,0,r*.56,hg);else circ(c,r*.02,-r*.12,r*.3,'rgba(255,255,255,.08)');c.strokeStyle='#1c120c';c.lineWidth=1.5;c.beginPath();c.arc(r*.12,0,r*.56,0,7);c.stroke();
  if(e.type!=='scout')fillRR(c,r*.52,-r*.3,r*.16,r*.6,2,'#14171c');else{fillRR(c,r*.5,-r*.28,r*.14,r*.56,2,'#d9b48c')}
  if(militia()){const w=Math.sin(e.walk*1.3)*r*.12;c.strokeStyle='#1fa043';c.lineCap='round';
    c.lineWidth=r*.15;c.beginPath();c.arc(r*.12,0,r*.5,0,7);c.stroke();
    c.lineWidth=r*.12;for(const s of[-1,1]){c.beginPath();c.moveTo(-r*.36,s*r*.08);c.quadraticCurveTo(-r*.65,s*r*.16+w,-r*.9,s*r*.26-w);c.stroke()}}
  else if(e.type==='soldier'||e.type==='knight'){fillRR(c,-r*.45,-r*.12,r*.9,r*.24,2,e.type==='knight'?'#3b82f6':'#d83a2e')}
  if(e.type==='boss'){c.fillStyle='#ffd54a';c.strokeStyle='#8a5a00';c.lineWidth=1.2;c.beginPath();c.moveTo(-r*.3,-r*.42);for(let k=0;k<5;k++){const y=-r*.42+k*r*.21;c.lineTo(-r*.3+(k%2?-r*.05:-r*.35),y+r*.1);c.lineTo(-r*.3,y+r*.21)}c.lineTo(-r*.1,r*.42);c.lineTo(-r*.1,-r*.42);c.closePath();c.fill();c.stroke()}
  if(t.heal){c.fillStyle='rgba(20,60,58,.85)';c.beginPath();c.arc(r*.12,0,r*.6,1.2,5.1);c.fill()}   // hood
  if(big){for(const s of[-1,1]){c.fillStyle='#e8dfc8';c.beginPath();c.moveTo(r*.0,s*r*.5);c.quadraticCurveTo(r*.3,s*r*.9,r*.7,s*r*.85);c.quadraticCurveTo(r*.35,s*r*.6,r*.2,s*r*.42);c.fill()}}
  if(e.flash>0){c.globalAlpha=.65;circ(c,0,0,r*1.05,'#fff');c.globalAlpha=1}
  if(e.slow>0){c.globalAlpha=.45;circ(c,0,0,r*1.1,'#8fdcff');c.globalAlpha=1}
  c.restore();
  if(e.hp<e.max&&e.type!=='boss')bar(c,e.x,e.y-r-9,Math.max(18,r*2),3,e.hp/e.max,e.type==='shaman'?'#7affc8':'#ff5a4d');
}
function drawRock(r){ell(ctx,r.x,r.y+2,3.5,2,'rgba(0,0,0,.3)');circ(ctx,r.x,r.y-r.z,3.6,'#7a6a56');circ(ctx,r.x-1,r.y-r.z-1,1.4,'#b8a890')}
function drawBossBar(){   // a big named bar under the HUD while the boss lives
  const b=S.boss;if(!b)return;const c=ctx,y=108;
  c.save();c.textAlign='center';c.font='900 13px -apple-system,Arial,sans-serif';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.75)';
  const name=b.name+(b.enraged?' · ENRAGED':'');c.strokeText(name,CX,y-6);c.fillStyle=b.enraged?'#ff6a5e':'#ffd54a';c.fillText(name,CX,y-6);c.restore();
  bar(c,CX,y,260,9,b.hp/b.max,b.enraged?'#ff3b3b':'#c23a2e');
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=1;c.beginPath();c.moveTo(CX,y-1);c.lineTo(CX,y+10);c.stroke();   // half-health marker: the enrage point
}
function drawCorpse(co){
  const a=Math.max(0,1-co.t/1.3);ctx.save();ctx.globalAlpha=a;ctx.translate(co.x,co.y);ctx.rotate(co.ang);const r=co.r*(1+co.t*.1);
  ell(ctx,0,0,r*.7,r*.95,co.color);circ(ctx,r*.1,0,r*.5,co.helm);ctx.restore();
}
function drawCoin(co){
  const y=co.y-co.z,sx=Math.abs(Math.cos(co.rot)),c=ctx;
  if(co.state===0)ell(c,co.x,co.y+1,4*(1-co.z/80),2,'rgba(0,0,0,.25)');
  c.save();c.translate(co.x,y);c.scale(Math.max(.25,sx),1);
  if(co.gem){c.beginPath();c.moveTo(0,-6);c.lineTo(5,-1);c.lineTo(0,6);c.lineTo(-5,-1);c.closePath();c.fillStyle='#35c6ff';c.fill();c.strokeStyle='#e8fbff';c.lineWidth=1;c.stroke();c.beginPath();c.moveTo(0,-6);c.lineTo(-1.5,-1);c.lineTo(0,6);c.moveTo(-5,-1);c.lineTo(5,-1);c.stroke()}else{circ(c,0,0,5.2,'#a56800');circ(c,0,0,4.2,'#f6bb1f');circ(c,-1,-1,2.2,'#fff3a8')}c.restore();
}
function drawTower(){
  const c=ctx,R=TOWER_R;
  ell(c,5,8,R+7,R+3,'rgba(0,0,0,.38)');
  circ(c,CX,CY,R+3,'#3c3f46');const g=c.createRadialGradient(CX-R*.4,CY-R*.45,3,CX,CY,R+2);g.addColorStop(0,'#c4c7ce');g.addColorStop(.6,'#8e9199');g.addColorStop(1,'#62656d');c.beginPath();c.arc(CX,CY,R+1,0,7);c.fillStyle=g;c.fill();
  for(let i=0;i<14;i++){const a=i/14*6.283;c.save();c.translate(CX+Math.cos(a)*(R-3),CY+Math.sin(a)*(R-3));c.rotate(a+1.5708);fillRR(c,-5,-4,10,8,2,'rgba(0,0,0,.35)');c.translate(-.7,-.9);fillRR(c,-5,-4,10,8,2,i%2?'#cfd2d9':'#b9bcc4');c.strokeStyle='#4a4d54';c.lineWidth=1;c.strokeRect(-5,-4,10,8);c.restore()}
  circ(c,CX,CY,R-9,'#4a3018');const wg=c.createRadialGradient(CX-6,CY-8,2,CX,CY,R-9);wg.addColorStop(0,'#a8793f');wg.addColorStop(1,'#6e4a26');c.beginPath();c.arc(CX,CY,R-10,0,7);c.fillStyle=wg;c.fill();
  c.save();c.beginPath();c.arc(CX,CY,R-10,0,7);c.clip();c.strokeStyle='rgba(40,22,8,.45)';c.lineWidth=1;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(CX-24,CY+i*6.5);c.lineTo(CX+24,CY+i*6.5);c.stroke()}c.restore();
  c.strokeStyle='#d8b25a';c.lineWidth=1.6;c.beginPath();c.arc(CX,CY,R-13,0,7);c.stroke();for(let i=0;i<4;i++){const a=i*1.5708+.785;circ(c,CX+Math.cos(a)*(R-13),CY+Math.sin(a)*(R-13),1.7,'#ffe27a')}
  if(S.towerFlash>0){c.globalAlpha=S.towerFlash*4;circ(c,CX,CY,R+2,'#ff3b3b');c.globalAlpha=1}
  const f=S.towerHp/towerMax();
  if(f<1||S.state==='wave')bar(c,CX,CY+R+10,64,6,f,f>.3?'#5ee05a':'#ff5a4d');
}
function drawGate(){
  const c=ctx,x0=CX-GATE_HALF,w=GATE_HALF*2,y0=WT-3,h=WALL_T+6,wd=WALLS[P.wall-1],f=S.gateHp/gateMax();
  if(P.spike){   // spike trap: a row of steel spikes in front of the gate, more of them per level
    const n=6+P.spike*2,sp=(w+40)/n;
    for(let i=0;i<n;i++){const x=x0-20+sp*(i+.5),y=y0-14-(i%2)*5;c.fillStyle='#2a2d33';c.beginPath();c.moveTo(x-3.5,y+4);c.lineTo(x,y-5);c.lineTo(x+3.5,y+4);c.fill();c.fillStyle='#c9ced8';c.beginPath();c.moveTo(x-1.5,y+2);c.lineTo(x,y-4);c.lineTo(x+.6,y+2);c.fill()}
  }
  const st=shade(wd.c3,.1),sd=shade(wd.c2,-.25);
  /* stone arch frame */
  fillRR(c,x0-6,y0-6,w+12,8,2.5,st);c.strokeStyle=sd;c.lineWidth=1.2;rr(c,x0-6,y0-6,w+12,8,2.5);c.stroke();for(let i=0;i<6;i++){c.beginPath();c.moveTo(x0-3+i*(w+6)/5,y0-6);c.lineTo(x0-3+i*(w+6)/5,y0+2);c.stroke()}
  fillRR(c,x0-6,y0-2,6,h+3,2,st);fillRR(c,x0+w,y0-2,6,h+3,2,st);c.strokeStyle=sd;c.strokeRect(x0-6,y0-2,6,h+3);c.strokeRect(x0+w,y0-2,6,h+3);
  if(S.gateHp>0){
    const wood=['#8a5a2b','#7b7f86','#4c5058','#5f7b96','#c9b05c'][P.wall-1];
    fillRR(c,x0,y0,w,h,3,'#201208');
    for(const s of[0,1]){const lx=x0+s*w/2,g=c.createLinearGradient(lx,0,lx+w/2,0);g.addColorStop(0,shade(wood,.2));g.addColorStop(.5,wood);g.addColorStop(1,shade(wood,-.28));fillRR(c,lx+1,y0+1,w/2-2,h-2,2,g);
      c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1;c.beginPath();for(let i=1;i<4;i++){c.moveTo(lx+1+i*(w/2-2)/4,y0+1);c.lineTo(lx+1+i*(w/2-2)/4,y0+h-1)}c.stroke()}
    for(const yy of[y0+3.5,y0+h-7.5]){fillRR(c,x0,yy,w,4,1.2,'#2b2f36');fillRR(c,x0,yy,w,1.4,.8,'rgba(255,255,255,.25)');c.fillStyle='#c9d0da';for(let i=0;i<6;i++)circ(c,x0+5+i*8.4,yy+2,1,'#c9d0da')}
    c.strokeStyle='#e6c35a';c.lineWidth=1.5;for(const sx of[-5,5]){c.beginPath();c.arc(CX+sx,y0+h/2,2.3,0,7);c.stroke()}
    c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=1.2;c.beginPath();c.moveTo(CX,y0+1);c.lineTo(CX,y0+h-1);c.stroke();
    c.strokeStyle='rgba(0,0,0,.6)';
    const cr=f<.75?1:0,cr2=f<.5?1:0,cr3=f<.25?1:0;
    if(cr){c.beginPath();c.moveTo(CX-14,y0);c.lineTo(CX-10,y0+8);c.lineTo(CX-15,y0+h);c.stroke()}
    if(cr2){c.beginPath();c.moveTo(CX+12,y0);c.lineTo(CX+7,y0+9);c.lineTo(CX+13,y0+h);c.stroke()}
    if(cr3){c.beginPath();c.moveTo(CX-2,y0);c.lineTo(CX+3,y0+10);c.lineTo(CX-3,y0+h);c.stroke()}
    if(S.gateFlash>0){c.globalAlpha=S.gateFlash*5;fillRR(c,x0,y0,w,h,3,'#fff');c.globalAlpha=1}
  }else{
    const rn=mulberry(5);fillRR(c,x0,y0,w,h,3,'#17110c');
    for(let i=0;i<12;i++){fillRR(c,x0+rn()*(w-8),y0+rn()*(h-4),5+rn()*8,3+rn()*3,1,rn()<.5?'#6e4a24':'#8f9298')}
    ell(c,CX,WT+8,w/2,7,'rgba(0,0,0,.2)');
  }
  if(S.gateHp<gateMax()||S.state==='wave')bar(c,CX,WT-24,62,6,f,f>.35?'#ffb43c':'#ff5a4d');
  if(S.gateHp>0||S.state==='wave'){c.font='700 9px -apple-system,sans-serif';c.textAlign='center';c.fillStyle='rgba(255,255,255,.9)';c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=2;
    const tx='GATE '+Math.ceil(S.gateHp);c.strokeText(tx,CX,WT-30);c.fillText(tx,CX,WT-30)}
}
/* animated flames with a warm glow */
function flame(c,x,y,s,ph){
  const f=1+Math.sin(T*14+ph)*.13+Math.sin(T*23+ph*2)*.09;
  c.save();c.globalCompositeOperation='lighter';const rg=c.createRadialGradient(x,y,0,x,y,38*s);rg.addColorStop(0,'rgba(255,170,60,.42)');rg.addColorStop(1,'rgba(255,110,20,0)');c.fillStyle=rg;c.fillRect(x-38*s,y-38*s,76*s,76*s);c.restore();
  const fl=(col,sc)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,y-13*s*f*sc);c.quadraticCurveTo(x+7*s*sc,y-3*s,x+5*s*sc,y+2*s);c.quadraticCurveTo(x,y+6*s,x-5*s*sc,y+2*s);c.quadraticCurveTo(x-7*s*sc,y-3*s,x,y-13*s*f*sc);c.fill()};
  fl('#ff6a1a',1);fl('#ffb02e',.72);fl('#fff1a8',.4);
}
function flag(c,x,y,dir,ph){
  ell(c,x+3,y+3,4,2,'rgba(0,0,0,.35)');c.strokeStyle='#4a2f16';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x,y+2);c.lineTo(x,y-26);c.stroke();circ(c,x,y-27,2.4,'#ffd54a');
  const L=26,Hh=14,pts=7;c.beginPath();
  for(let i=0;i<=pts;i++){const u=i/pts;c.lineTo(x+dir*u*L,y-24+Math.sin(T*4+u*5+ph)*3.2*u)}
  c.lineTo(x+dir*(L-6),y-24+Hh/2+Math.sin(T*4+5+ph)*3);
  for(let i=pts;i>=0;i--){const u=i/pts;c.lineTo(x+dir*u*L,y-24+Hh+Math.sin(T*4+u*5+ph)*3.2*u)}
  c.closePath();c.fillStyle='#c8372d';c.fill();c.strokeStyle='#5a1410';c.lineWidth=1.2;c.stroke();
  c.save();c.clip();c.fillStyle='#ffd54a';for(let i=0;i<=pts;i++){const u=i/pts;c.fillRect(x+dir*u*L-1,y-24+Hh*.38+Math.sin(T*4+u*5+ph)*3.2*u,2.6,Hh*.24)}c.restore();
}
function drawBaseDecor(){
  const c=ctx;
  /* flags on towers and gate */
  flag(c,CX-GATE_HALF-33,WT+2,-1,0);flag(c,CX+GATE_HALF+33,WT+2,1,1.6);
  flag(c,WL-4,WT-8,-1,.8);flag(c,WR+4,WT-8,1,2.4);flag(c,WL-4,WB+8,-1,3.1);flag(c,WR+4,WB+8,1,4.2);
  /* pond ripples + sparkle */
  for(let k=0;k<2;k++){const u=(T*.32+k*.5)%1;c.strokeStyle='rgba(255,255,255,'+(.4*(1-u))+')';c.lineWidth=1.2;c.beginPath();c.ellipse(66,203,5+u*24,2.5+u*13,0,0,7);c.stroke()}
  {const sp=Math.sin(T*3);if(sp>.6){c.fillStyle='rgba(255,255,255,'+(sp-.6)*2+')';c.fillRect(48,194,2.4,2.4);c.fillRect(70,208,2,2)}}
  /* butterflies (meadow and forest only) */
  if(thm().deco==='round'){const cols=['#ffe66b','#ff8fa3','#b19cff','#ffffff','#7dd0ff'];
    for(let i=0;i<5;i++){const ph=i*1.9,bx=70+i*58+Math.sin(T*.5+ph)*50,by=130+i*88+Math.cos(T*.7+ph*1.3)*38,fl=Math.abs(Math.sin(T*14+ph)),wing=2.6+fl*3.4;
      c.save();c.translate(bx,by);c.rotate(Math.sin(T*.5+ph)*.6);c.fillStyle=cols[i%5];c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=.7;
      for(const sx of[-1,1]){c.beginPath();c.ellipse(sx*wing*.7,-1,wing,3.2,sx*.5,0,7);c.fill();c.stroke()}fillRR(c,-.7,-3,1.4,7,.7,'#3a2412');c.restore()}}
  /* road-side torches and courtyard braziers */
  for(const sx of[-1,1])flame(c,CX+sx*64,WT-46,1,sx);
  for(const sx of[-1,1]){const x=CX+sx*40,y=WT+46;ell(c,x+2,y+8,9,4,'rgba(0,0,0,.3)');circ(c,x,y+2,8.5,'#2b2e34');blob(c,x,y+1,7.2,'#6a6d75');circ(c,x,y,5,'#17181c');flame(c,x,y-1,.85,sx*2)}
}
function drawSlotMarker(x,y,text,affordable){
  const c=ctx,p=affordable?1+Math.sin(T*5)*.12:1;
  c.save();c.translate(x,y);c.scale(p,p);
  circ(c,0,0,14,'rgba(0,0,0,.35)');c.setLineDash([4,3]);c.strokeStyle=affordable?'#ffd54a':'rgba(255,255,255,.55)';c.lineWidth=1.6;c.beginPath();c.arc(0,0,13,0,7);c.stroke();c.setLineDash([]);
  c.fillStyle=affordable?'#ffd54a':'rgba(255,255,255,.75)';c.fillRect(-5,-1.3,10,2.6);c.fillRect(-1.3,-5,2.6,10);c.restore();
}
function pipsOn(x,y,l,col){for(let i=0;i<l;i++){circ(ctx,x-(l-1)*3+i*6,y,2,'#2a2200');circ(ctx,x-(l-1)*3+i*6,y,1.5,col)}}
function drawArcher(i){
  const s=ARCHER_SLOTS[i],l=P.archers[i],c=ctx,st=S.ar[i];
  if(!l){drawSlotMarker(s.x,s.y,'',P.coins>=archerCost(0));return}
  if(P.akind[i]==='frost'){   // ice crystal on a stone base
    ell(c,s.x+2,s.y+4,13,9,'rgba(0,0,0,.3)');circ(c,s.x,s.y,13,'#3a5a78');blob(c,s.x,s.y,11,'#7aa8c8',.2);
    c.save();c.translate(s.x,s.y);c.rotate(st.ang);c.globalCompositeOperation='lighter';circ(c,0,0,9+st.draw*4,'rgba(120,210,255,.25)');c.globalCompositeOperation='source-over';
    c.fillStyle='#dff6ff';c.strokeStyle='#4a98c8';c.lineWidth=1.2;c.beginPath();c.moveTo(10,0);c.lineTo(0,-5);c.lineTo(-6,0);c.lineTo(0,5);c.closePath();c.fill();c.stroke();
    c.fillStyle='#8fdcff';c.beginPath();c.moveTo(10,0);c.lineTo(0,-2);c.lineTo(0,2);c.closePath();c.fill();c.restore();
    pipsOn(s.x,s.y+14,l,'#8fdcff');return;
  }
  const sc=WALLS[P.wall-1];
  ell(c,s.x+2,s.y+4,13,9,'rgba(0,0,0,.3)');circ(c,s.x,s.y,13,sc.c2);blob(c,s.x,s.y,11,'#a47a4a',.15);c.strokeStyle='rgba(60,36,14,.55)';c.lineWidth=1;c.beginPath();c.arc(s.x,s.y,11,0,7);c.stroke();c.beginPath();c.moveTo(s.x-9,s.y-3);c.lineTo(s.x+9,s.y-3);c.moveTo(s.x-9,s.y+3);c.lineTo(s.x+9,s.y+3);c.stroke();
  c.save();c.translate(s.x,s.y);c.rotate(st.ang);
  ell(c,-1,0,5,6.4,'#2f7a3c');c.strokeStyle='#17381e';c.lineWidth=1;c.beginPath();c.ellipse(-1,0,5,6.4,0,0,7);c.stroke();
  circ(c,0,0,3.8,'#3f9a4c');circ(c,.5,0,3.4,'#e0bb93');circ(c,-.4,0,3.9,'#2a6a34');circ(c,.8,0,1.6,'#e0bb93');
  const pull=st.draw*3;
  c.strokeStyle='#6b4423';c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(5-pull*.2,0,7,-1.15,1.15);c.stroke();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.7;c.beginPath();c.moveTo(5-pull*.2+7*Math.cos(-1.15),7*Math.sin(-1.15));c.lineTo(5-pull*.2-pull,0);c.lineTo(5-pull*.2+7*Math.cos(1.15),7*Math.sin(1.15));c.stroke();
  if(st.cd>0.15||st.draw>0){c.strokeStyle='#e8dcc0';c.lineWidth=1;c.beginPath();c.moveTo(4-pull,0);c.lineTo(11-pull*.5,0);c.stroke()}
  c.restore();pipsOn(s.x,s.y+14,l,'#ffd54a');
}
function drawCannon(i){
  const s=CANNON_SLOTS[i],l=P.cannons[i],c=ctx,st=S.cn[i];
  if(!l){drawSlotMarker(s.x,s.y,'',P.coins>=cannonCost(0));return}
  if(P.ckind[i]==='tesla'){   // copper coil with a glowing ball that flares when it fires
    ell(c,s.x+2,s.y+4,15,10,'rgba(0,0,0,.3)');circ(c,s.x,s.y,14,'#2a2620');blob(c,s.x,s.y,12,'#5a4a30',.15);
    for(let k=0;k<4;k++)fillRR(c,s.x-6+k*.5,s.y-4-k*3.5,12-k,2.6,1.2,'#c87a3a');
    const gl=.3+st.rec*.6+Math.sin(T*12+i)*.08;c.globalCompositeOperation='lighter';circ(c,s.x,s.y-18,9+st.rec*6,'rgba(150,220,255,'+gl*.5+')');c.globalCompositeOperation='source-over';
    circ(c,s.x,s.y-18,5,'#bfe9ff');circ(c,s.x,s.y-18,2.4,'#fff');pipsOn(s.x,s.y+16,l,'#bfe9ff');return;
  }
  ell(c,s.x+2,s.y+4,15,10,'rgba(0,0,0,.3)');circ(c,s.x,s.y,14,'#3e2a16');blob(c,s.x,s.y,12,'#7a5430',.15);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.beginPath();c.arc(s.x,s.y,12,0,7);c.stroke();
  c.save();c.translate(s.x,s.y);c.rotate(st.ang);
  fillRR(c,-5,-10,9,5,1.5,'#1c1c20');fillRR(c,-5,5,9,5,1.5,'#1c1c20');
  const rc=st.rec*5,bg2=c.createLinearGradient(0,-6,0,6);bg2.addColorStop(0,'#6a707c');bg2.addColorStop(.45,'#2f333b');bg2.addColorStop(1,'#1a1c21');
  fillRR(c,-9-rc,-5.8,27,11.6,4.5,bg2);c.strokeStyle='#0e0f12';c.lineWidth=1;rr(c,-9-rc,-5.8,27,11.6,4.5);c.stroke();
  fillRR(c,-6-rc,-4.6,18,2.6,1.2,'rgba(255,255,255,.28)');fillRR(c,12-rc,-7.4,5,14.8,2,'#c9a23a');fillRR(c,12-rc,-7.4,2,14.8,1,'rgba(255,255,255,.4)');circ(c,-9-rc,0,5,'#2a2d33');circ(c,-9-rc,0,2.4,'#c9a23a');
  c.restore();pipsOn(s.x,s.y+16,l,'#ff9a3c');
}
function drawBall(b){
  ell(ctx,b.x,b.y+2,5,3,'rgba(0,0,0,.35)');circ(ctx,b.x,b.y-b.z,5.4,'#15171b');circ(ctx,b.x-1.5,b.y-b.z-1.5,2,'#6a707a');
  addTrail(b);
}
function addTrail(b){if(Math.random()<.6)addP({kind:'puff',x:b.x,y:b.y-b.z,life:.3,size:2.5,color:'rgba(200,200,200,.5)',grow:8})}
function drawBullets(){
  const c=ctx;c.save();c.lineCap='round';
  for(const b of S.bullets){
    if(b.kind==='arrow'){
      const a=Math.atan2(b.vy,b.vx);c.save();c.translate(b.x,b.y);c.rotate(a);
      c.strokeStyle='#e8dcc0';c.lineWidth=1.6;c.beginPath();c.moveTo(-12,0);c.lineTo(3,0);c.stroke();
      c.fillStyle='#cfd5dc';c.beginPath();c.moveTo(7,0);c.lineTo(2,-2.2);c.lineTo(2,2.2);c.fill();
      c.fillStyle='#d83a2e';c.beginPath();c.moveTo(-12,0);c.lineTo(-15,-2.5);c.lineTo(-9,0);c.lineTo(-15,2.5);c.fill();c.restore();
    }else if(b.kind==='ice'){
      const a=Math.atan2(b.vy,b.vx);c.save();c.translate(b.x,b.y);c.rotate(a);
      c.globalCompositeOperation='lighter';c.strokeStyle='rgba(120,210,255,.5)';c.lineWidth=4;c.beginPath();c.moveTo(-12,0);c.lineTo(0,0);c.stroke();c.globalCompositeOperation='source-over';
      c.fillStyle='#e6f8ff';c.beginPath();c.moveTo(6,0);c.lineTo(-3,-2.4);c.lineTo(-6,0);c.lineTo(-3,2.4);c.closePath();c.fill();c.restore();
    }else if(b.kind==='flame'){
      const f=Math.max(0,b.left/b.life),r=4+(1-f)*12;
      c.globalCompositeOperation='lighter';c.globalAlpha=.15+.5*f;
      circ(c,b.x,b.y,r,'#ff6a1a');circ(c,b.x,b.y,r*.55,'#ffd54a');
      c.globalAlpha=1;c.globalCompositeOperation='source-over';
    }else if(b.kind==='rocket'){
      const a=Math.atan2(b.vy,b.vx);c.save();c.translate(b.x,b.y);c.rotate(a);
      c.globalCompositeOperation='lighter';c.fillStyle='rgba(255,150,40,.8)';c.beginPath();c.moveTo(-5,0);c.lineTo(-16-Math.random()*5,-3);c.lineTo(-16-Math.random()*5,3);c.fill();c.globalCompositeOperation='source-over';
      c.fillStyle='#c9ced6';c.fillRect(-6,-2.4,11,4.8);c.fillStyle='#e2514b';c.beginPath();c.moveTo(5,-2.4);c.lineTo(10,0);c.lineTo(5,2.4);c.fill();c.restore();
    }else if(b.kind==='plasma'){
      const pu=1+Math.sin(T*30)*.15;
      c.globalCompositeOperation='lighter';circ(c,b.x,b.y,11*pu,'rgba(122,255,200,.35)');circ(c,b.x,b.y,6.5*pu,'rgba(122,255,200,.9)');circ(c,b.x,b.y,3,'#fff');c.globalCompositeOperation='source-over';
    }else{
      const bl=b.bul,tl=bl?bl.tl:.026;
      c.globalCompositeOperation='lighter';
      c.strokeStyle=bl?bl.glow:'rgba(255,150,40,.55)';c.lineWidth=bl?bl.w*2.3:4;c.beginPath();c.moveTo(b.x-b.vx*tl,b.y-b.vy*tl);c.lineTo(b.x,b.y);c.stroke();
      c.strokeStyle=bl?bl.core:'#fff3b0';c.lineWidth=bl?bl.w:1.8;c.beginPath();c.moveTo(b.x-b.vx*tl*.7,b.y-b.vy*tl*.7);c.lineTo(b.x,b.y);c.stroke();
      c.globalCompositeOperation='source-over';
    }
  }
  c.restore();
}
function drawParts(){
  const c=ctx;
  for(const p of S.parts){
    const f=p.life/p.max;
    if(p.kind==='spark'){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,f*1.5);c.strokeStyle=p.color;c.lineWidth=p.size;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);c.stroke();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    else if(p.kind==='puff'){c.globalAlpha=f*.7;circ(c,p.x,p.y,Math.max(.1,p.size),p.color);c.globalAlpha=1}
    else if(p.kind==='casing'){c.save();c.globalAlpha=Math.min(1,f*2);c.translate(p.x,p.y);c.rotate(p.rot);c.fillStyle=p.color;c.fillRect(-p.size,-p.size*.5,p.size*2,p.size);c.restore()}
    else if(p.kind==='ring'){c.globalCompositeOperation='lighter';c.globalAlpha=f;c.strokeStyle=p.color;c.lineWidth=5*f+1;c.beginPath();c.arc(p.x,p.y,p.size*(1-f)*1.1+4,0,7);c.stroke();c.globalAlpha=1;c.globalCompositeOperation='source-over'}
    else if(p.kind==='glow'){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size);g.addColorStop(0,'rgba(255,240,180,'+f+')');g.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,p.size,0,7);c.fill();c.globalCompositeOperation='source-over'}
    else if(p.kind==='bolt'){   // jagged lightning through p.pts, re-jittered every frame
      c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
      for(const [w,col] of [[5,'rgba(120,200,255,'+f*.5+')'],[1.8,'rgba(255,255,255,'+f+')']]){
        c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p.pts[0][0],p.pts[0][1]);
        for(let k=1;k<p.pts.length;k++){const[a0,b0]=p.pts[k-1],[a1,b1]=p.pts[k];for(let s=1;s<=3;s++){const t=s/3;c.lineTo(a0+(a1-a0)*t+(s<3?rand(-6,6):0),b0+(b1-b0)*t+(s<3?rand(-6,6):0))}}
        c.stroke()}
      c.globalCompositeOperation='source-over'}
    else if(p.kind==='text'){c.globalAlpha=Math.min(1,f*2);c.font='900 '+p.size+'px -apple-system,Arial,sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.7)';c.strokeText(p.text,p.x,p.y);c.fillStyle=p.color;c.fillText(p.text,p.x,p.y);c.globalAlpha=1}
  }
}
function drawBanner(){
  const b=S.banner;if(!b)return;const c=ctx,a=b.t<.3?b.t/.3:b.t>2?Math.max(0,(2.4-b.t)/.4):1,sc=b.t<.3?1.4-b.t/.3*.4:1;
  c.save();c.globalAlpha=a;c.translate(CX,200+OY);c.scale(sc,sc);c.textAlign='center';c.textBaseline='middle';
  c.font='900 38px -apple-system,Arial,sans-serif';{const w=c.measureText(b.text).width;if(w>300)c.font='900 '+Math.floor(38*300/w)+'px -apple-system,Arial,sans-serif'}c.lineWidth=7;c.strokeStyle='rgba(0,0,0,.75)';c.lineJoin='round';c.strokeText(b.text,0,0);c.fillStyle=b.col;c.fillText(b.text,0,0);
  c.font='700 15px -apple-system,Arial,sans-serif';c.lineWidth=4;c.strokeText(b.sub,0,30);c.fillStyle='#fff';c.fillText(b.sub,0,30);c.restore();
}
function render(){
  const c=ctx,k=cv.width/W;c.setTransform(k,0,0,k,0,-OY*k);
  const sh=S.shake;if(sh>0)c.translate(rand(-sh,sh)*.5,rand(-sh,sh)*.5);
  c.drawImage(bg,0,0,W,H);
  for(const d of S.decals){const a=Math.max(0,1-d.t/7)*.45;ell(c,d.x,d.y,d.r,d.r*.8,'rgba(20,15,10,'+a+')')}
  for(const co of S.corpses)drawCorpse(co);
  drawTower();
  // enemies (sorted by y)
  const es=S.enemies.slice().sort((a,b)=>a.y-b.y);
  for(const e of es)if(e.inside)drawEnemy(e);
  const lv=P.wall;if(!wallC[lv])wallC[lv]=makeWall(lv);
  for(const e of es)if(!e.inside)drawEnemy(e);
  c.drawImage(wallC[lv],0,0,W,H);
  drawGate();
  drawBaseDecor();
  for(let i=0;i<ARCHER_SLOTS.length;i++)drawArcher(i);
  for(let i=0;i<CANNON_SLOTS.length;i++)drawCannon(i);
  if(S.slotSel){const sl=(S.slotSel.kind==='archer'?ARCHER_SLOTS:CANNON_SLOTS)[S.slotSel.i];c.strokeStyle='#ffd54a';c.lineWidth=3;c.beginPath();c.arc(sl.x,sl.y,19+Math.sin(T*8)*2,0,7);c.stroke()}
  drawPlayer();
  for(const b of S.balls)drawBall(b);
  for(const r of S.rocks)drawRock(r);
  drawBullets();drawMeteors();
  for(const co of S.coins)drawCoin(co);
  drawParts();drawAmb();c.drawImage(vigC,0,0,W,H);
  drawBossBar();
  if(S.combo>=5){const k=Math.min(1,S.comboT/.4);c.save();c.globalAlpha=k;c.textAlign='right';c.font='900 '+(16+Math.min(10,S.combo/5))+'px -apple-system,Arial,sans-serif';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.7)';c.strokeText('x'+S.combo,W-14,140);c.fillStyle='#ff9a3c';c.fillText('x'+S.combo,W-14,140);c.restore()}
  drawBanner();
  // vignette flash when tower hurt
  if(S.towerFlash>0){c.fillStyle='rgba(255,0,0,'+S.towerFlash*.8+')';c.fillRect(0,0,W,H)}
}

/* ============================ HUD ============================ */
const el={coin:$('coinTxt'),box:$('coinBox'),wave:$('waveTxt'),fill:$('waveFill'),btn:$('waveBtn'),shopCoins:$('shopCoins')};
let hudCoins=-1,hudWave='',hudBtn=null,hudPulse=false;
function hud(){
  const co=Math.floor(P.coins);if(co!==hudCoins){el.coin.textContent=fmt(co);el.shopCoins.textContent=co;hudCoins=co;paintAfford();if(!menuDown&&shopTab==='base'&&!$('shop').hidden&&T-baseT>1){baseT=T;renderShop()}}
  const pulse=(S.coinPulse||0)>0;if(pulse!==hudPulse){el.box.classList.toggle('pulse',pulse);hudPulse=pulse}
  let w,f;
  if(S.state==='wave'){w='WAVE '+P.wave+'/'+CH.waves+' · '+(S.waveTotal-S.waveKilled)+' left';f=S.waveTotal?S.waveKilled/S.waveTotal:0}
  else{w='NEXT: WAVE '+P.wave+'/'+CH.waves;f=0}
  if(w!==hudWave){el.wave.textContent=w;hudWave=w}el.fill.style.width=(f*100)+'%';
  const bt=S.state==='break'?'Start Wave '+P.wave+' ('+Math.ceil(S.timer)+')':'';
  if(bt!==hudBtn){hudBtn=bt;el.btn.textContent=bt;el.btn.style.display=bt?'':'none'}
  hudAb();
}

/* ============================ shop ============================ */
let shopTab='warrior';
const pips=(l,m)=>'<div class="pips">'+Array.from({length:m},(_,i)=>'<i class="'+(i<l?'f':'')+'"></i>').join('')+'</div>';
const btn=(act,arg,cost,maxed,label)=>maxed?'<button class="btn max" disabled>MAX</button>':'<button class="btn '+(P.coins>=cost?'':'poor')+'" data-act="'+act+'" data-arg="'+arg+'" data-cost="'+cost+'"><span class="c"></span>'+(label?label+' ':'')+fmt(cost)+'</button>';
function stat(label,v,max,cls=''){return '<div class="stat"><span>'+label+'</span><div class="bar '+cls+'"><i style="width:'+Math.min(100,v/max*100)+'%"></i></div></div>'}
// coins change on every kill: just recolour the price buttons. Rebuilding the menus each kill swallowed taps and made phones stutter.
// Only the Base tab (live HP and repair prices) is rebuilt, at most once a second and never mid-tap.
let menuDown=false,menuT=0,baseT=0;
for(const id of['shop','slotM'])$(id).addEventListener('pointerdown',()=>{menuDown=true;clearTimeout(menuT)});
addEventListener('pointerup',()=>{clearTimeout(menuT);menuT=setTimeout(()=>menuDown=false,350)});addEventListener('pointercancel',()=>{menuDown=false});
function paintAfford(){document.querySelectorAll('#shopBody [data-cost],#slotBody [data-cost]').forEach(b=>b.classList.toggle('poor',P.coins<+b.dataset.cost))}
function renderShop(){
  const body=$('shopBody'),sc=body.scrollTop;let h='';
  if(shopTab==='warrior'){
    h+='<h3>Training</h3><div style="font-size:calc(11*var(--u));opacity:.65;margin:-4px 6px 8px">Boosts your hero for this battle, whichever weapon you hold.</div>';
    const uw=upOf(),ups=[['dmg','burst','Damage','+15% per level'],['rate','bolt','Fire Rate','+8% per level'],['range','target','Range','+1% per level']];
    for(const [k,icn,nm,ds] of ups){const l=uw[k];
      h+='<div class="card"><div class="ico">'+ic(icn)+'</div><div class="mid"><b>'+nm+' <span style="opacity:.6;font-weight:600">Lv '+l+'</span></b><small>'+ds+'</small>'+pips(l,MAXUP)+'</div>'+btn('up',k,upCost(l),l>=MAXUP,'Up')+'</div>'}
    h+='<h3>Abilities</h3>';
    [['meteor','Meteor Strike','+35% damage'],['frost','Frost Nova','+1s freeze'],['repair','Repair','+6% gate, +5% tower']].forEach(([icn,nm,ds],i)=>{const l=P.abl[i];
      h+='<div class="card"><div class="ico">'+ic(icn)+'</div><div class="mid"><b>'+nm+' <span style="opacity:.6;font-weight:600">Lv '+l+'</span></b><small>'+ds+' and 8% faster recharge per level</small>'+pips(l,MAXAB)+'</div>'+btn('ab',i,abCost(l),l>=MAXAB,'Up')+'</div>'});
    h+='<h3>Weapons</h3>';
    for(const k in WEAPONS){
      const w=WEAPONS[k],own=P.owned[k],eq=P.weapon===k,lock=!Acc().weapons[k];
      h+='<div class="card '+(eq?'eq':'')+'" style="--tc:'+TIERCOL[w.tier||0]+'"><div class="ico"><img src="'+ICON[k]+'"></div><div class="mid"><b>'+w.name+'</b><small>'+w.desc+'</small>'
        +stat('Power',Math.sqrt(w.dmg*w.pellets),Math.sqrt(480))+stat('Speed',w.rate,18)+stat('Range',w.range,520)+'</div>'
        +(eq?'<button class="btn eqb" disabled>EQUIPPED</button>':own?'<button class="btn alt" data-act="equip" data-arg="'+k+'">Equip</button>':lock?'<button class="btn max" disabled>'+ic('lock')+'Hero tab</button>':btn('buy',k,w.cost,false))+'</div>';
    }
  }else{
    const wd=WALLS[P.wall-1],gm=gateMax(),rep=Math.ceil((gm-S.gateHp)/40)*10;
    h+='<h3>Walls &amp; Gate</h3>';
    h+='<div class="card"><div class="ico">'+ic('wall')+'</div><div class="mid"><b>'+wd.name+' <span style="opacity:.6;font-weight:600">Lv '+P.wall+'</span></b><small>Gate HP '+Math.ceil(S.gateHp)+' / '+gm+(wd.thorn?' · thorns hurt attackers ('+wd.thorn+')':'')+'</small>'
      +'<div class="bar hp" style="margin-top:5px"><i style="width:'+(S.gateHp/gm*100)+'%"></i></div></div>'
      +(P.wall<5?btn('wall','',WALLS[P.wall].cost,false,'Up'):btn('','',0,true))+'</div>';
    if(P.wall<5)h+='<div style="font-size:calc(11*var(--u));opacity:.65;margin:-4px 6px 8px">Next: '+WALLS[P.wall].name+' — '+fmt(Math.round(WALLS[P.wall].hp*dmgMul(1)))+' gate HP'+(WALLS[P.wall].thorn?' + thorns':'')+'</div>';
    h+='<div class="card"><div class="ico">'+ic('hammer')+'</div><div class="mid"><b>Repair Gate</b><small>'+(rep?'Restore to full HP':'Gate is in perfect shape')+'</small></div>'+(rep?btn('repairGate','',rep,false,'Fix'):'<button class="btn max" disabled>FULL</button>')+'</div>';
    h+='<div class="card"><div class="ico">'+ic('burst')+'</div><div class="mid"><b>Spike Trap <span style="opacity:.6;font-weight:600">Lv '+P.spike+'</span></b><small>'+(P.spike?fmt(Math.round(spikeDps(P.spike)))+' damage/sec to every enemy at the gate':'Spikes in front of the gate hurt everyone attacking it')+'</small>'+pips(P.spike,MAXSPIKE)+'</div>'+btn('spike','',spikeCost(P.spike),P.spike>=MAXSPIKE,P.spike?'Up':'Build')+'</div>';
    const tm=towerMax(),trep=Math.ceil((tm-S.towerHp)/50)*10;
    h+='<h3>The Keep</h3><div class="card"><div class="ico">'+ic('tower')+'</div><div class="mid"><b>Tower <span style="opacity:.6;font-weight:600">Lv '+(P.tower+1)+'</span></b><small>HP '+Math.ceil(S.towerHp)+' / '+tm+' · +'+fmt(Math.round(250*(P.shield?1.25:1)*dmgMul(1)))+' HP per level</small><div class="bar hp" style="margin-top:5px"><i style="width:'+(S.towerHp/tm*100)+'%"></i></div></div>'+btn('towerUp','',towerCost(P.tower),P.tower>=MAXTOWER,'Up')+'</div>';
    h+='<div class="card"><div class="ico">'+ic('heart')+'</div><div class="mid"><b>Repair Tower</b><small>'+(trep?'Restore to full HP':'Tower is at full health')+'</small></div>'+(trep?btn('repairTower','',trep,false,'Fix'):'<button class="btn max" disabled>FULL</button>')+'</div>';
    // an empty slot offers both tower kinds; a built one shows its kind and upgrades it
    const slotCards=(title,slots,lv,kinds,alt,act,cost)=>{h+='<h3>'+title+'</h3>';
      slots.forEach((s,i)=>{const l=lv[i],K=KINDS[kinds[i]],st=K.stat(Math.max(1,l));
        h+='<div class="card"><div class="ico">'+ic(l?K.ic:'plus')+'</div><div class="mid"><b>'+s.name+'</b><small>'+(l?K.name+' · Lv '+l+' · '+fmt(Math.round(st.dmg))+' dmg':'Empty slot · '+KINDS[act].name+' or '+KINDS[alt].name)+'</small>'+pips(l,MAXTUR)+'</div>'
          +(l?btn(act,i,cost(l),l>=MAXTUR,'Up'):'<div style="display:flex;flex-direction:column;gap:4px">'+btn(act,i+':'+act,cost(0),false,ic(KINDS[act].ic))+btn(act,i+':'+alt,cost(0),false,ic(KINDS[alt].ic))+'</div>')+'</div>'})};
    slotCards('Archer &amp; Frost Towers',ARCHER_SLOTS,P.archers,P.akind,'frost','archer',archerCost);
    slotCards('Cannons &amp; Tesla Coils',CANNON_SLOTS,P.cannons,P.ckind,'tesla','cannon',cannonCost);
  }
  body.innerHTML=h;body.scrollTop=sc;
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===shopTab));
}
function slotRow(label,cur,next,max,unit=''){
  const r=v=>Math.round(v);
  return '<div class="stat" style="font-size:calc(12*var(--u));margin-top:calc(7*var(--u))"><span style="width:calc(56*var(--u))">'+label+'</span><div class="bar"><i style="width:'+Math.min(100,(next??cur)/max*100)+'%"></i></div><b style="font-size:calc(12*var(--u));min-width:calc(78*var(--u));text-align:right">'+(cur?r(cur)+unit:'—')+(next!=null?' → <span style="color:#7dff8a">'+r(next)+unit+'</span>':'')+'</b></div>';
}
function renderSlot(){
  const s=S.slotSel;if(!s)return;const a=s.kind==='archer',sl=(a?ARCHER_SLOTS:CANNON_SLOTS)[s.i],l=(a?P.archers:P.cannons)[s.i];
  if(!l&&!s.pick)s.pick=a?'archer':'cannon';
  const kind=l?(a?P.akind:P.ckind)[s.i]:s.pick,K=KINDS[kind],f=K.stat,cur=l?f(l):null,nx=l<MAXTUR?f(l+1):null,cost=(a?archerCost:cannonCost)(l),dm=f(MAXTUR).dmg;
  $('slotTitle').innerHTML=ic(K.ic)+sl.name;
  let h='';
  if(!l)h+='<div style="display:flex;gap:8px;margin-bottom:8px">'+(a?['archer','frost']:['cannon','tesla']).map(k=>'<button class="btn '+(k===kind?'':'alt')+'" style="flex:1" data-pick="'+k+'">'+ic(KINDS[k].ic)+KINDS[k].name+'</button>').join('')+'</div>';
  h+='<div class="card" style="flex-direction:column;align-items:stretch"><b>'+K.name+(l?' <span style="opacity:.6;font-weight:600">Lv '+l+'</span>':' <span style="opacity:.6;font-weight:600">— empty slot</span>')+'</b>'
    +'<small>'+K.desc+'</small>'
    +slotRow('Damage',cur&&cur.dmg,nx&&nx.dmg,dm)+slotRow('Speed',cur&&cur.rate*60,nx&&nx.rate*60,a?180:60,'/min')+slotRow('Range',cur&&cur.range,nx&&nx.range,a?260:360)
    +(kind==='cannon'?slotRow('Blast',cur&&cur.splash,nx&&nx.splash,80,'px'):kind==='tesla'?slotRow('Chain',cur&&cur.chain,nx&&nx.chain,8,''):kind==='frost'?slotRow('Slow',cur&&cur.slow,nx&&nx.slow,3,'s'):'')+pips(l,MAXTUR)+'</div>';
  h+=l>=MAXTUR?'<button class="btn max" style="width:100%" disabled>MAX LEVEL</button>':'<div style="display:flex">'+btn('slot','',cost,false,l?'Upgrade to Lv '+(l+1):'Build').replace('class="btn','style="flex:1;padding:calc(14*var(--u))" class="btn')+'</div>';
  h+='<button class="btn alt" style="width:100%;margin-top:calc(10*var(--u));box-shadow:none;background:#2c3650" data-act="fullshop">Open full shop</button>';
  $('slotBody').innerHTML=h;
}
function openSlot(s){audio();S.slotSel=s;S.shopOpen=true;$('slotM').hidden=false;renderSlot()}
function closeSlot(){S.slotSel=null;$('slotM').hidden=true;if($('shop').hidden)S.shopOpen=false;save()}
$('closeSlot').addEventListener('click',closeSlot);
$('slotM').addEventListener('pointerdown',e=>{if(e.target===$('slotM'))closeSlot()});
$('slotBody').addEventListener('click',e=>{
  const pk=e.target.closest('[data-pick]');if(pk&&S.slotSel){S.slotSel.pick=pk.dataset.pick;sfx('hit');renderSlot();return}
  const b=e.target.closest('[data-act]');if(!b)return;
  if(b.dataset.act==='fullshop'){closeSlot();openShop('base',false);return}
  const s=S.slotSel;doAct(s.kind,s.i+(s.pick?':'+s.pick:''),b);renderSlot()});
function openShop(tab,pause=true){audio();if(tab)shopTab=tab;S.shopOpen=true;S.shopPause=pause;$('shop').hidden=false;$('shopBody').scrollTop=0;renderShop()}
function closeShop(){S.shopOpen=false;S.shopPause=false;S.slotSel=null;$('slotM').hidden=true;$('shop').hidden=true;save()}
function spend(c,btnEl){c=Math.round(c);if(P.coins<c){sfx('no');if(btnEl){btnEl.classList.remove('shake');void btnEl.offsetWidth;btnEl.classList.add('shake')}return false}P.coins-=c;sfx('buy');return true}
const ACTS={
  buy(k,b){const w=WEAPONS[k];if(Acc().weapons[k]&&spend(w.cost,b)){P.owned[k]=true;P.weapon=k}},
  equip(k){P.weapon=k;sfx('buy')},
  up(k,b){const u=upOf(),l=u[k];if(l<MAXUP&&spend(upCost(l),b))u[k]++},
  ab(i,b){i=+i;const l=P.abl[i];if(l<MAXAB&&spend(abCost(l),b)){P.abl[i]++;const a=S.ab[i];a.max=AB_MAX[i]*(1-.08*P.abl[i]);a.cd=Math.min(a.cd,a.max)}},
  spike(_,b){if(P.spike<MAXSPIKE&&spend(spikeCost(P.spike),b))P.spike++},
  wall(_,b){if(P.wall<5&&spend(WALLS[P.wall].cost,b)){P.wall++;S.gateHp=gateMax();S.breached=false;wallC.length=0}},
  repairGate(_,b){const c=Math.ceil((gateMax()-S.gateHp)/40)*10;if(c>0&&spend(c,b)){S.gateHp=gateMax();S.breached=false}},
  towerUp(_,b){if(P.tower<MAXTOWER&&spend(towerCost(P.tower),b)){const m0=towerMax();P.tower++;S.towerHp+=towerMax()-m0}},
  repairTower(_,b){const c=Math.ceil((towerMax()-S.towerHp)/50)*10;if(c>0&&spend(c,b))S.towerHp=towerMax()},
  // arg is "slot" or "slot:kind"; the kind only counts when building on an empty slot
  archer(a,b){const[i,k]=String(a).split(':'),l=P.archers[+i];if(l<MAXTUR&&spend(archerCost(l),b)){if(!l&&k)P.akind[+i]=k;P.archers[+i]++}},
  cannon(a,b){const[i,k]=String(a).split(':'),l=P.cannons[+i];if(l<MAXTUR&&spend(cannonCost(l),b)){if(!l&&k)P.ckind[+i]=k;P.cannons[+i]++}}
};
$('shopBody').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;doAct(b.dataset.act,b.dataset.arg,b);renderShop()});
document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;shopTab=b.dataset.tab;$('shopBody').scrollTop=0;renderShop()});
$('closeShop').addEventListener('click',closeShop);
$('shop').addEventListener('pointerdown',e=>{if(e.target===$('shop'))closeShop()});

/* ============================ input ============================ */
function toLogical(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*VH+OY]}
function hitUI(x,y){
  if(Math.hypot(x-CX,y-CY)<TOWER_R+6)return'warrior';   // tap your hero to open the shop
  for(let i=0;i<ARCHER_SLOTS.length;i++)if(Math.hypot(x-ARCHER_SLOTS[i].x,y-ARCHER_SLOTS[i].y)<20)return{kind:'archer',i};
  for(let i=0;i<CANNON_SLOTS.length;i++)if(Math.hypot(x-CANNON_SLOTS[i].x,y-CANNON_SLOTS[i].y)<20)return{kind:'cannon',i};
  return null;
}
cv.addEventListener('pointerdown',e=>{
  if(mode!=='battle')return;
  audio();const[x,y]=toLogical(e);ptr.x=x;ptr.y=y;
  const u=hitUI(x,y);if(u){ptr.ui=true;ptr.down=false;if(u==='warrior')openShop('warrior',false);else openSlot(u);return}
  ptr.ui=false;ptr.down=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}
});
cv.addEventListener('pointermove',e=>{const[x,y]=toLogical(e);ptr.x=x;ptr.y=y;cv.style.cursor=hitUI(x,y)?'pointer':'crosshair'});
const up=()=>{ptr.down=false};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);addEventListener('blur',up);
$('waveBtn').addEventListener('click',()=>{audio();startWave()});
function togglePause(){if(S.state==='over')return;S.paused=!S.paused;$('pauseM').hidden=!S.paused;$('pauseBtn').innerHTML=ic(S.paused?'play':'pause')}
$('pauseBtn').addEventListener('click',()=>{audio();togglePause()});

const paintMute=()=>{$('muteBtn').innerHTML=ic(muted?'mute':'sound');$('muteMenuBtn').innerHTML=ic(muted?'mute':'sound')+(muted?'Sound: OFF':'Sound: ON')};
const toggleMute=()=>{audio();muted=!muted;paintMute()};
$('muteBtn').addEventListener('click',toggleMute);
$('muteMenuBtn').addEventListener('click',e=>{e.stopPropagation();toggleMute()});
paintMute();
addEventListener('keydown',e=>{
  if(mode!=='battle')return;
  if(S.paused&&e.key!=='p'&&e.key!=='P')return;
  if(e.key==='s'||e.key==='S'){S.shopOpen?closeShop():openShop()}
  else if(e.key==='Escape'&&S.shopOpen)closeShop();
  else if(e.key===' '){e.preventDefault();startWave()}
  else if(e.key==='p'||e.key==='P')togglePause();
});

/* ============================ boot / public API ============================ */
let mode='menu',battleId=0;
makeIcons();resize();
document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',ic(e.dataset.ic)));$('pauseBtn').innerHTML=ic('pause');
function start(ci){
  // the warning shows below the requirement; extra difficulty only starts 15% below it, as before
  audio();battleId++;CH=App.chapter(ci);P=newRun(true);{const n=App.needPow(CH.idx)*.85;HARD=n?Math.max(0,1-App.power()/n):0}resetRuntime();closeShop();
  $('pauseM').hidden=true;$('pauseBtn').innerHTML=ic('pause');S.speed=keepSpeed;$('speedBtn').textContent=S.speed+'×';
  buildBg();wallC.length=0;initAmb();
  S.timer=10;mode='battle';frame.dataset.mode='battle';hudCoins=-1;hudWave='';hudBtn=null;
  App.track('battles',1);
  const need=App.needPow(CH.idx),have=App.power();
  S.banner={text:CH.name.toUpperCase(),sub:need&&have<need?'Too weak! Power '+have+' / '+need:'Chapter '+CH.idx+' · '+CH.waves+' waves',t:0,col:need&&have<need?'#ff6a5e':'#ffd54a'};
}
function toMenu(){mode='menu';frame.dataset.mode='menu';closeShop();S.paused=false;$('pauseM').hidden=true}
function quit(){
  if(mode!=='battle')return;battleId++;const r=result(false);r.quit=true;r.wave=Math.max(0,P.wave-(S.state==='wave'?1:0));S.state='over';toMenu();App.onBattleEnd(r);
}
function revive(){
  // the defeat screen already paid out this run's gold; zero it so dying again cannot pay it twice
  S.run.gold=0;S.boss=null;S.rocks=[];
  S.towerHp=towerMax();S.gateHp=Math.max(S.gateHp,gateMax()*.5);S.enemies=[];S.breached=false;S.state='wave';
  S.banner={text:'REVIVED!',sub:'hold the line',t:0,col:'#7dff8a'};addP({kind:'ring',x:CX,y:CY,life:.7,size:300,color:'#7dff8a'});sfx('clear');
}
let autoWave=false;try{autoWave=localStorage.getItem('kd.auto')==='1'}catch(e){}
const autoBtn=$('autoBtn');const paintAuto=()=>{autoBtn.textContent='AUTO '+(autoWave?'ON':'OFF');autoBtn.classList.toggle('on',autoWave)};paintAuto();
$('shopBtn').addEventListener('click',()=>openShop('warrior'));
autoBtn.addEventListener('click',()=>{audio();autoWave=!autoWave;try{localStorage.setItem('kd.auto',autoWave?'1':'0')}catch(e){}paintAuto()});
// the chosen speed carries over to later battles, like AUTO
let keepSpeed=1;try{keepSpeed=localStorage.getItem('kd.speed')==='2'?2:1}catch(e){}
$('speedBtn').addEventListener('click',()=>{S.speed=keepSpeed=S.speed===2?1:2;try{localStorage.setItem('kd.speed',String(keepSpeed))}catch(e){}$('speedBtn').textContent=S.speed+'×'});
abEls.forEach((b,i)=>b.addEventListener('click',e=>{e.stopPropagation();audio();if(!cast(i)){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}}));
$('resumeBtn').addEventListener('click',e=>{e.stopPropagation();togglePause()});
$('quitBtn').addEventListener('click',e=>{e.stopPropagation();S.paused=false;$('pauseM').hidden=true;quit()});
window.Game={TIERCOL,start,toMenu,quit,revive,cast,resize,drawHero,icon:k=>ICON[k],WEAPONS,get battle(){return mode==='battle'},sfx,audio,setMuted:m=>{muted=m;paintMute()},
  ff(n){for(let i=0;i<n&&S.state!=='over';i++)update(1/60)},get S(){return S},get P(){return P},act:(n,a)=>doAct(n,a),gateMax,towerMax};
let last=performance.now();
function frameLoop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
  if(mode==='battle'){
    // re-check each step: at 2x speed the first step can end the battle, and a second would end it again
    // the SHOP button freezes the battle; tapping the hero or a + slot does not
    if(!S.paused&&!S.shopPause)for(let i=0;i<(S.speed||1)&&S.state!=='over';i++)update(dt);
    render();hud();
  }
  requestAnimationFrame(frameLoop);
}
requestAnimationFrame(frameLoop);
})();
