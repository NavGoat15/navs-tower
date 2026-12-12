/* Navs Tower — app layer: account, chapters, quests, store, hero, events.
   Loaded before game.js, which reads window.App at startup. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const KEY='navsTower.app.v1',OLD_KEY='keepDefender.app.v1';   // the game was called Keep Defender; old saves move over on first load
const DAY=864e5;
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const yesterdayKey=()=>dayKey(new Date(Date.now()-DAY));
const weekKey=()=>{const d=new Date(),t=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-w'+Math.floor(((d-t)/DAY+t.getDay())/7)};
const hashStr=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const seeded=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const fmt=n=>n>=1e6?Math.round(n/1e6)+'M':n>=1e5?Math.round(n/1e3)+'k':Math.floor(n).toLocaleString('en-US');
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const g10=n=>n>0?Math.max(10,Math.round(n/10)*10):0;   // gold always comes in round amounts: multiples of 10
const pick=a=>a[Math.floor(Math.random()*a.length)];
const hms=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+'h '+String(m).padStart(2,'0')+'m':m+':'+String(x).padStart(2,'0')};
const untilMidnight=()=>{const d=new Date();d.setHours(24,0,0,0);return d-Date.now()};

/* ============================ content ============================ */
const CH_DATA=[
 ['Green Meadows','Raiders probe your keep at dawn.','meadow','Warlord Brak'],
 ['Whispering Forest','Something stirs between the pines.','forest','The Hollow Knight'],
 ['Scorched Dunes','No shade. No mercy.','dunes','Sand Tyrant'],
 ['Frostpeak Pass','A white-out hides the whole army.','frost','Ice Colossus'],
 ['Ashen Crater','The ground itself wants you gone.','crater','Magma Brute'],
 ['Shadow Keep','Darkness gathers at the gate.','shadow','The Dark King'],
 ['Clover Hills','Banners wave on the far ridge.','meadow','Chief Harrow'],
 ['Mossy Hollow','The trees whisper your name.','forest','Bark Warden'],
 ['Golden Canyon','Heat shimmers over the rocks.','dunes','Dust Reaver'],
 ['Glacier Gate','Ice cracks under marching boots.','frost','Frost Baron'],
 ['Cinder Fields','Embers drift across the sky.','crater','Ember Lord'],
 ['Moonlit Marsh','Pale lights lead soldiers astray.','shadow','Bog Witch'],
 ['Sunrise Steppe','The horde rides out at dawn.','meadow','Khan Rokar'],
 ['Elderwood','Ancient giants join the fight.','forest','Root King'],
 ['Crimson Mesa','Red cliffs echo with war drums.','dunes','Mesa Warlord'],
 ['Blizzard Ridge','The storm never stops.','frost','Storm Giant'],
 ['Volcano Rim','Lava rivers cut the road.','crater','Lava Titan'],
 ['Haunted Moor','Mist hides what is coming.','shadow','Wraith Queen'],
 ['Royal Frontier','The empire sends its best.','meadow','The Iron General'],
 ['The Dark Citadel','The emperor\'s fortress looms over the land.','shadow','Emperor Vorath'],
 ['Emerald Vale','The vale runs red with banners.','meadow','Warlord Kessik'],
 ['Thornwood','Every branch hides a blade.','forest','Thorn Mother'],
 ['Bonewhite Desert','Old bones mark the road.','dunes','Scorpion King'],
 ['Icefang Valley','The wind bites like a wolf.','frost','Glacier Wyrm'],
 ['Smoldering Peaks','The mountains breathe fire.','crater','Cinder Golem'],
 ['Nightfall Ruins','The ruins wake after dark.','shadow','Lord of Ruin'],
 ['Windy Plains','The grass bends toward the enemy.','meadow','Captain Varn'],
 ['Deepwood','No sunlight reaches the ground.','forest','The Old Stag'],
 ['Mirage Basin','Half the army is not really there.','dunes','Mirage Sultan'],
 ['Frozen Throne','A cold king waits on his seat.','frost','The Frozen King'],
 ['Obsidian Rift','Black glass cuts marching feet.','crater','Obsidian Hulk'],
 ['Phantom Fields','Footsteps, but no soldiers.','shadow','Phantom General'],
 ['Highland Pass','The last road through the hills.','meadow','Baron Grell'],
 ['Spider Grove','Webs hang between the trees.','forest','Broodmother'],
 ['Sunscorch Ridge','The sun is an enemy too.','dunes','Sun Tyrant'],
 ['Snowblind Hollow','You hear them before you see them.','frost','Yeti Chieftain'],
 ['Furnace Gate','The heat never breaks.','crater','Furnace Lord'],
 ['Gloomspire','A dark tower watches every move.','shadow','Spire Warden'],
 ['Kingsroad','The enemy marches on the capital.','meadow','Duke Morrow'],
 ['Wildwood Heart','The forest itself fights back.','forest','Heartwood Titan'],
 ['Dune Sea','Waves of sand, waves of soldiers.','dunes','Sand Leviathan'],
 ['Hailstorm Keep','Ice falls like arrows.','frost','Storm Warden'],
 ['Dragon\'s Maw','The crater roars.','crater','Ash Dragon'],
 ['Eclipse Vale','The sun goes dark at noon.','shadow','Eclipse Herald'],
 ['Last Meadow','Nowhere left to fall back.','meadow','Grand Marshal'],
 ['Elder Grove','The oldest trees remember every war.','forest','Elder Treant'],
 ['Burning Sands','Even the wind is on fire.','dunes','Blaze Sultan'],
 ['Permafrost','Nothing here has ever thawed.','frost','Permafrost Giant'],
 ['World\'s Forge','Where every weapon of war is born.','crater','Forge Titan'],
 ['Throne of Night','The final battle for the realm.','shadow','The Night Emperor']
];
const CH_WAVES=[5,6,7,8,8,9,10,10,11,12,12,13,14,14,15,16,16,17,18,20];   // chapters 21-50 grow from 20 to 30 waves (chWaves)
const chWaves=i=>i<CH_WAVES.length?CH_WAVES[i]:Math.round(20+(i+1-20)/3);
const CH_HUE={meadow:[['#7fd05a','#2f7a2c']],forest:[['#3f9a64','#173d25']],dunes:[['#f0cf7a','#b8863a']],frost:[['#dff2ff','#6aa8cc']],crater:[['#ff8a3a','#4a2a28']],shadow:[['#b79cff','#2a2048']]};
const CHAPTERS=CH_DATA.map((d,i)=>({idx:i+1,name:d[0],desc:d[1],waves:chWaves(i),base:2*i,hp:Math.round((0.6+0.1*i)*100)/100,theme:d[2],c:i<6?CH_HUE[d[2]][0]:['hsl('+((i*37)%360)+',55%,62%)','hsl('+((i*37)%360)+',50%,24%)'],boss:d[3]}));
const mkSkin=(id,name,rar,price,o)=>Object.assign({id,name,rar,price,skin:'#f0c39a',visor:'#1a1f29'},o);
const SKINS=[
  mkSkin('knight','Blue Knight','common',null,{armor:['#6f93c8','#4a6fa5','#37588a','#27406a'],cape:['#a8232b','#7a161d'],crest:['#c3262e','#e8656b'],pad:['#2f4a78','#9aa6b8','#e6c35a'],helm:['#dfe6ef','#7e8a9c'],belt:['#8b5a2b','#e6c35a'],boots:'#3a2a1c'}),
  mkSkin('crimson','Crimson Guard','rare',{gold:2500},{armor:['#e0707a','#b8323c','#7e1f28','#521019'],cape:['#2a2a30','#16161a'],crest:['#e6c35a','#fff0a0'],pad:['#5a161d','#e6c35a','#fff0a0'],helm:['#f0e6d0','#a08a60'],belt:['#2a2a30','#e6c35a'],boots:'#2a1a1a'}),
  mkSkin('ranger','Forest Ranger','rare',{gold:2500},{armor:['#7bc27a','#4a9a52','#2f6e38','#1f4a26'],cape:['#6b4a2b','#4a321c'],crest:['#8b5a2b','#c8925a'],pad:['#3a6a40','#a0875a','#d9b45a'],helm:['#8aa07a','#4f6a45'],belt:['#4a321c','#d9b45a'],boots:'#2a1f14'}),
  mkSkin('frost','Frost Warden','epic',{gems:90},{armor:['#d8f1ff','#8fd0f0','#4a98c8','#2a6a96'],cape:['#2f5fa8','#1f3f78'],crest:['#bfeaff','#ffffff'],pad:['#3a7ab0','#e8f7ff','#ffffff'],helm:['#ffffff','#9fc8e0'],belt:['#2a5a8a','#e8f7ff'],boots:'#24486a',visor:'#2a5a8a'}),
  mkSkin('shadow','Shadow Stalker','epic',{gems:90},{armor:['#6a5a8a','#3e3358','#241c3a','#150f26'],cape:['#1a1228','#0c0814'],crest:['#b07cff','#e0c8ff'],pad:['#241c3a','#7a68a8','#b07cff'],helm:['#5a4a7a','#251c3c'],belt:['#241c3a','#b07cff'],boots:'#150f26',visor:'#b07cff'}),
  mkSkin('inferno','Inferno Lord','epic',{gems:90},{armor:['#ff9a5a','#d8501e','#8a2a0e','#4a1204'],cape:['#2a1410','#140806'],crest:['#ffb347','#fff0a0'],pad:['#4a1204','#ff8a3a','#ffd27a'],helm:['#5a4a46','#241a18'],belt:['#2a1410','#ffb347'],boots:'#2a1410',visor:'#ff6a2a'}),
  mkSkin('golden','Golden Champion','legendary',{gems:250},{armor:['#fff0a0','#f0c040','#b8860b','#7a5a08'],cape:['#d4202a','#8a1018'],crest:['#ffffff','#fff0a0'],pad:['#b8860b','#fff0a0','#ffffff'],helm:['#fff8d0','#d4a82a'],belt:['#7a5a08','#ffffff'],boots:'#7a5a08',aura:'#ffd54a'}),
  mkSkin('violet','Royal Violet','legendary',{gems:250},{armor:['#e8b8ff','#b070e8','#7a3ab0','#4a1a78'],cape:['#ffd54a','#c89a14'],crest:['#ffd54a','#ffffff'],pad:['#5a2a90','#e8b8ff','#ffd54a'],helm:['#f8e8ff','#a880d0'],belt:['#4a1a78','#ffd54a'],boots:'#4a1a78',aura:'#c070ff'})
];
const SKIN=Object.fromEntries(SKINS.map(s=>[s.id,s]));
const RAR={common:'#9aa6b8',rare:'#4aa8ff',epic:'#b07cff',legendary:'#ffc83c'};
const WUNLOCK={pistol:null,dual:{gold:2500,gems:100},shotgun:{gold:6000,gems:240},smg:{gold:11000,gems:400},cryo:{gold:14000,gems:500},ar:{gold:17500,gems:600},crossbow:{gold:27500,gems:880},sniper:{gold:40000,gems:1200},
  flame:{gold:60000,gems:1680},minigun:{gold:100000,gems:2400},rocket:{gold:175000,gems:3600},arc:{gold:240000,gems:4600},laser:{gold:300000,gems:5600},railgun:{gold:500000,gems:8800},plasma:{gold:900000,gems:14000},void:{gold:1750000,gems:24000}};
const oldPerkCost=l=>Math.round(300*Math.pow(1.45,l)/50)*50;   // only used to refund perks from older saves
/* permanent HERO upgrades: they power up whichever weapon the hero carries */
const WUP=[
  {id:'dmg',  ic:'burst',name:'Damage',      desc:'+8% damage',     per:8},
  {id:'rate', ic:'bolt',name:'Fire Rate',   desc:'+6% fire rate',  per:6},
  {id:'range',ic:'target',name:'Range',       desc:'+1% range',      per:1},
  {id:'crit', ic:'crit', name:'Crit Chance', desc:'+2% crit chance',per:2}
];
// the equipped skin's bonus: gold multiplies battle gold, dmg multiplies the hero's damage
const SKIN_BONUS={common:{},rare:{gold:.03},epic:{dmg:.03},legendary:{dmg:.05,gold:.05}};
const skinTxt=r=>{const b=SKIN_BONUS[r]||{},t=[];if(b.dmg)t.push('+'+Math.round(b.dmg*100)+'% damage');if(b.gold)t.push('+'+Math.round(b.gold*100)+'% gold');return t.length?t.join(', '):'Looks only'};
const WUP_MAX=25;   // per stat, so 100 hero levels in all
/* From chapter 3 on, a chapter expects this many hero upgrade levels (about 1.9 more per chapter, 90 by chapter 50). Fall short and the chapter itself gets far harder: bigger, faster, tougher waves */
// Power: how strong you are, on a log scale (every 25 points ≈ 2.7× stronger), split into a hero part and a weapon part.
// Weapon part: its strength vs the pistol (damage, pellets, fire rate, pierce, splash, chain, slow).
// Hero part: what the upgrades multiply (damage, fire rate, crit, and +2% per level on towers and abilities).
// Multiplying instead of adding, and the pierce (.08) and splash (2.2) weights, come from 26 playtest battles across
// chapters 10–50: with them, no battle that was lost showed Power at or above the chapter's requirement.
// Weapons that pierce everything count as 10 targets: the campaign showed the Flamethrower winning well above its old rating.
const PK=25;
const wPow=w=>w.dmg*w.pellets*w.rate*(1+.08*(w.pierce>=99?10:Math.min(w.pierce,4)))*(w.splash?2.2:1)*(w.chain?1+.25*(w.chain-1):1)*(w.slow?1.2:1);
const wBonus=k=>{const W=Game.WEAPONS;return Math.max(0,Math.round(PK*Math.log(wPow(W[k])/wPow(W.pistol))))};
const hMul=(d,r,c,L)=>(1+.08*d)*(1+.06*r)*(1+.02*c)*(1+.02*L);
// a chapter asks for the hero level it asked for before (spread evenly) with the weapon a player normally has by then:
// ln(weapon strength ÷ pistol) by chapter, from pistol through Dual, Assault Rifle, Crossbow (26) and Rocket (39) to Laser (50)
const TYPW=[[3,0],[10,.25],[15,.5],[20,.95],[26,1.7],[39,2.17],[50,2.55]];
const typW=ci=>{for(let i=1;i<TYPW.length;i++)if(ci<=TYPW[i][0]){const [a,x]=TYPW[i-1],[b,y]=TYPW[i];return x+(y-x)*(ci-a)/(b-a)}return TYPW[TYPW.length-1][1]};
const needPow=ci=>{if(ci<3)return 0;const L=Math.min(90,Math.round(1.875*(ci-2))),h=L/4;return Math.round(PK*(typW(ci)+Math.log(hMul(h,h,h,L))))};
const hero=()=>(A.hup||(A.hup={dmg:0,rate:0,range:0,crit:0}));
const haveLv=()=>{const u=hero();return (u.dmg||0)+(u.rate||0)+(u.range||0)+(u.crit||0)};
const heroPow=()=>{const u=hero();return Math.round(PK*Math.log(hMul(u.dmg||0,u.rate||0,u.crit||0,haveLv())))};
const power=()=>heroPow()+wBonus(A.startWeapon);
/* deliberately steep: ~1.32x gold per level, and gems from level 5 on. Maxing all four stats costs ~6.4M gold and ~7,400 gems */
const wupCost=l=>({gold:Math.round(500*Math.pow(1.32,l)/50)*50,gems:l>=4?8*(l-3):0});
const wupTag=c=>'<span class="pr">'+ICO.gold+fmt(c.gold)+'</span>'+(c.gems?'<span class="pr">'+ICO.gem+fmt(c.gems)+'</span>':'');
// tok: Hero Token chance per reward · tokG: Hero Tokens always included · sure: always a weapon while one is left to win
// gold grows with the highest chapter cleared, capped so a chest never pays back more gold (or gems sold for gold) than it costs
const BOXES={
  wood:  {name:'Common Chest',   tag:'Splintered & Scrappy',price:{gold:600},  n:2,gold:[100,260],  gems:[1,3],   skin:{rare:.05},                          cons:.30,tok:0,  weapon:0,         c:['#a8743a','#6b4220','#8d96a3']},
  silver:{name:'Rare Chest',     tag:'Steel-Bound Stash',   price:{gems:60},   n:3,gold:[250,650],  gems:[3,8],   skin:{rare:.10,epic:.02},                 cons:.25,tok:.04,weapon:.03,wt:3, c:['#5a9be0','#27528f','#cfe3ff']},
  golden:{name:'Epic Chest',     tag:'Arcane Gem-Lock',     price:{gems:160},  n:3,gold:[800,1800], gems:[8,20],  skin:{rare:.12,epic:.10,legendary:.015},  cons:.20,tok:.08,weapon:.10,wt:4, sure:true,c:['#a15cff','#4b2390','#ffd54a']},
  legend:{name:'Legendary Chest',tag:'Dragon-King Hoard',   price:{gems:450},  n:4,gold:[2400,4400],gems:[20,50], skin:{epic:.20,legendary:.10},            cons:.20,tok:.03,weapon:.18,wt:6, sure:true,tokG:1,c:['#ffd54a','#b8860b','#fff0a0']},
  mythic:{name:'Mythic Chest',   tag:'Reality-Shattering',  price:{gems:1200}, n:5,gold:[6000,12000],gems:[50,120],skin:{epic:.25,legendary:.15},           cons:.15,tok:.04,weapon:.20,wt:9, sure:true,tokG:2,c:['#ff4d6d','#2a0a22','#5ef2ff']}
};
const CONS={head:{name:'Head Start',desc:'+200 coins at the start of your next battle',price:{gold:300}},shield:{name:'Tower Shield',desc:'+25% tower HP for your next battle',price:{gold:500}}};
const LOGIN=[
  [{t:'gold',n:500}],[{t:'gems',n:5}],[{t:'box',id:'silver',n:1}],[{t:'gold',n:1500}],[{t:'gems',n:10}],[{t:'box',id:'golden',n:1}],
  [{t:'box',id:'legend',n:1},{t:'gems',n:25}]
];
const DQ=[
  {id:'kill',  s:'kills',    n:[40,60,80], title:n=>'Defeat '+n+' enemies'},
  {id:'waves', s:'waves',    n:[4,6],      title:n=>'Survive '+n+' waves'},
  {id:'coins', s:'coins',    n:[300,500],  title:n=>'Collect '+n+' coins in battle'},
  {id:'abil',  s:'abilities',n:[2,3],      title:n=>'Use abilities '+n+' times'},
  {id:'build', s:'builds',   n:[3,5],      title:n=>'Build or upgrade '+n+' defenses'},
  {id:'crit',  s:'crits',    n:[15,25],    title:n=>'Land '+n+' critical hits'},
  {id:'battle',s:'battles',  n:[2,3],      title:n=>'Start '+n+' battles'},
  {id:'box',   s:'boxes',    n:[1],        title:()=>'Open a chest'},
  {id:'boss',  s:'bosses',   n:[1],        title:()=>'Defeat a brute'},
  {id:'win',   s:'wins',     n:[1],        title:()=>'Clear a chapter'}
];
const WQ=[
  {id:'wkill',s:'kills',n:600,title:'Defeat 600 enemies',rw:[{t:'gems',n:10},{t:'gold',n:1500}]},
  {id:'wwin', s:'wins', n:3,  title:'Clear 3 chapters',  rw:[{t:'gems',n:15},{t:'box',id:'golden',n:1}]},
  {id:'wbox', s:'boxes',n:5,  title:'Open 5 chests',rw:[{t:'gems',n:10},{t:'gold',n:2000}]},
  {id:'wwave',s:'waves',n:30, title:'Survive 30 waves',  rw:[{t:'gems',n:10},{t:'box',id:'silver',n:2}]}
];
const MILESTONES=[[25,[{t:'gold',n:400}]],[50,[{t:'gems',n:5}]],[75,[{t:'box',id:'silver',n:1}]],[100,[{t:'box',id:'golden',n:1},{t:'gems',n:10}]]];
const ACH=[
  {id:'kills', s:'kills', name:'Monster Slayer',  tiers:[100,1000,5000,20000],gems:[5,10,20,50]},
  {id:'wins',  s:'wins',  name:'Chapter Master',  tiers:[1,5,10,20,35,50],   gems:[5,10,25,50,75,100]},
  {id:'bosses',s:'bosses',name:'Brute Breaker',   tiers:[1,10,50,150],        gems:[5,10,20,50]},
  {id:'boxes', s:'boxes', name:'Treasure Hoarder',tiers:[1,10,30,100],        gems:[5,10,20,50]},
  {id:'waves', s:'waves', name:'Last Line',       tiers:[10,100,500,2000],    gems:[5,10,20,50]},
  {id:'crits', s:'crits', name:'Sharpshooter',    tiers:[50,500,3000],        gems:[5,10,40]},
  {id:'skins', s:'skinsOwned',name:'Fashion Hero',tiers:[3,5,8],              gems:[5,15,40]}
];
const SPIN=[   // a/b: the two label lines on the slice; the last slice is the thin jackpot
  {a:'300',b:'Gold',r:{t:'gold',n:300},w:28,c:'#e0a516'},{a:'5',b:'Gems',r:{t:'gems',n:5},w:18,c:'#2a9fd0'},
  {a:'800',b:'Gold',r:{t:'gold',n:800},w:14,c:'#c98a10'},{a:'Common',b:'Chest',r:{t:'box',id:'wood',n:1},w:12,c:'#8a5a2b'},
  {a:'10',b:'Gems',r:{t:'gems',n:10},w:10,c:'#2488b8'},{a:'2,000',b:'Gold',r:{t:'gold',n:2000},w:7,c:'#e0a516'},
  {a:'Rare',b:'Chest',r:{t:'box',id:'silver',n:1},w:8,c:'#4a6fae'},{a:'20',b:'Gems',r:{t:'gems',n:20},w:3,c:'#6a5acd'},
  {jack:true,a:'★',b:'',r:{t:'box',id:'legend',n:1},w:1.5,c:'#ffd54a'}
];
const JACK_DEG=10;   // the jackpot slice is a thin sliver; the other eight share the rest of the wheel
const spinSize=s=>s.jack?JACK_DEG:(360-JACK_DEG)/(SPIN.length-1);
const spinCenter=i=>{let a=-spinSize(SPIN[0])/2;for(let k=0;k<i;k++)a+=spinSize(SPIN[k]);return a+spinSize(SPIN[i])/2};   // degrees clockwise from the top
const DEAL_POOL=[
  {id:'g5',   title:'5,000 Gold',          give:[{t:'gold',n:5000}],         cost:{gems:12}, was:{gems:20}},
  {id:'g15',  title:'15,000 Gold',         give:[{t:'gold',n:15000}],        cost:{gems:35}, was:{gems:60}},
  {id:'silver',title:'Silver Chest',       give:[{t:'box',id:'silver',n:1}],  cost:{gems:40}, was:{gems:60}},
  {id:'golden',title:'Golden Chest',       give:[{t:'box',id:'golden',n:1}],  cost:{gems:110},was:{gems:160}},
  {id:'head3',title:'Head Start ×3',       give:[{t:'cons',id:'head',n:3}],   cost:{gold:500},was:{gold:900}},
  {id:'shield3',title:'Tower Shield ×3',   give:[{t:'cons',id:'shield',n:3}], cost:{gold:900},was:{gold:1500}},
  {id:'wood5',title:'Common Chest ×5',     give:[{t:'box',id:'wood',n:5}],    cost:{gold:2000},was:{gold:3000}}
];

/* ============================ account ============================ */
const STAT_KEYS=['kills','waves','wins','bosses','boxes','crits','coins','builds','abilities','battles'];
const fresh=()=>({
  v:3,gems:0,gold:0,xp:0,level:1,name:'Commander',
  chapters:{},sel:1,devUnlock:false,
  weapons:{pistol:true},startWeapon:'pistol',skins:{knight:true},skin:'knight',perks:{},hup:{dmg:0,rate:0,range:0,crit:0},tokens:0,pity:0,
  boxes:{wood:0,silver:0,golden:0,legend:0,mythic:0},cons:{head:0,shield:0},armed:{head:false,shield:false},
  login:{last:'',streak:0},freeAt:0,spinDay:'',deals:{day:'',bought:[]},boostUntil:0,
  q:{day:'',daily:[],pts:0,ms:[],week:'',weekly:[]},ach:{},
  stats:Object.assign({time:0},Object.fromEntries(STAT_KEYS.map(k=>[k,0]))),
  settings:{sound:true,haptics:true},seenTutorial:false,created:Date.now()
});
let A;
try{const s=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD_KEY));A=s&&s.v===3?Object.assign(fresh(),s):fresh()}catch(e){A=fresh()}
if(A.grant1m){A.gold=(A.gold||0)-1e6;delete A.grant1m}   // early test builds gave every account 1,000,000 gold
if(A.grant500){A.gems=(A.gems||0)-500;delete A.grant500}   // ...and 500 gems
A.gold=Math.max(0,Math.round((A.gold||0)/10)*10);A.gems=Math.max(0,Math.round(A.gems||0));   // older saves may hold odd amounts
let dirty=false;
let noSave=false;
function save(){if(noSave)return;A.gold=Math.max(0,Math.round((A.gold||0)/10)*10);A.gems=Math.max(0,Math.round(A.gems||0));try{localStorage.setItem(KEY,JSON.stringify(A))}catch(e){}dirty=false}
try{if(!localStorage.getItem(KEY)&&localStorage.getItem(OLD_KEY))save()}catch(e){}   // move an old Keep Defender save to the new name right away
const skinsOwned=()=>Object.keys(A.skins).length;
const stat=k=>k==='skinsOwned'?skinsOwned():(A.stats[k]||0);
const chUnlocked=i=>i===1||((A.chapters[i-1]||{}).stars||0)>0;
const goldMul=()=>Date.now()<A.boostUntil?2:1;
const xpNeed=l=>100+60*(l-1);

/* ---- daily / weekly rollover ---- */
function ensureDaily(){
  const today=dayKey();
  if(A.q.day!==today){
    const rnd=seeded(hashStr(today)),pool=DQ.slice(),chosen=[];
    while(chosen.length<4){const q=pool.splice(Math.floor(rnd()*pool.length),1)[0];const n=q.n[Math.floor(rnd()*q.n.length)];chosen.push({id:q.id,n,prog:0,claimed:false,gems:5*(1+Math.floor(rnd()*2)),gold:50*(3+Math.floor(rnd()*6))})}
    A.q.day=today;A.q.daily=chosen;A.q.pts=0;A.q.ms=MILESTONES.map(()=>false);
  }
  if(A.q.week!==weekKey()){A.q.week=weekKey();A.q.weekly=WQ.map(q=>({id:q.id,prog:0,claimed:false}))}
  if(A.deals.day!==today){
    const rnd=seeded(hashStr('deal'+today)),pool=DEAL_POOL.slice(),ids=[];
    while(ids.length<3)ids.push(pool.splice(Math.floor(rnd()*pool.length),1)[0].id);
    A.deals={day:today,ids,bought:[false,false,false]};
  }
}
if(A.perks&&Object.keys(A.perks).length){let r=0;for(const id in A.perks)for(let i=0;i<(A.perks[id]||0);i++)r+=oldPerkCost(i);A.gold=(A.gold||0)+r;A.perks={};A.perkRefund=r;save()}
// upgrades used to belong to each weapon: the hero keeps the best level each stat reached on any weapon
if(A.wup){const h=hero();for(const k in A.wup)for(const id of['dmg','rate','range','crit'])h[id]=Math.min(WUP_MAX,Math.max(h[id]||0,A.wup[k][id]||0));delete A.wup;save()}
hero();
ensureDaily();
function loginState(){
  const t=dayKey();
  if(A.login.last===t)return{ready:false,day:((A.login.streak-1)%7)};
  const cont=A.login.last===yesterdayKey();
  return{ready:true,day:cont?A.login.streak%7:0,cont};
}

/* ---- tracking ---- */
function track(s,n=1){
  A.stats[s]=(A.stats[s]||0)+n;dirty=true;
  for(const q of A.q.daily){const d=DQ.find(x=>x.id===q.id);if(d.s===s&&q.prog<q.n)q.prog=Math.min(q.n,q.prog+n)}
  for(const q of A.q.weekly){const d=WQ.find(x=>x.id===q.id);if(d.s===s&&q.prog<d.n)q.prog=Math.min(d.n,q.prog+n)}
}
function addXp(n){
  A.xp+=n;dirty=true;
  while(A.xp>=xpNeed(A.level)){A.xp-=xpNeed(A.level);A.level++;A.gems+=2;A.gold+=100;toast('Level '+A.level+'! +2 gems, +100 gold','good');sfx('clear')}
}
const sfx=n=>{try{if(A.settings.sound&&window.Game)Game.sfx(n)}catch(e){}};
const buzz=ms=>{try{if(A.settings.haptics&&navigator.vibrate)navigator.vibrate(ms)}catch(e){}};

/* ---- rewards ---- */
function grant(items){
  const out=[];
  for(const it of items){
    if(it.t==='gold'){it.n=g10(it.n);A.gold+=it.n;out.push(it)}
    else if(it.t==='gems'){it.n=Math.round(it.n);A.gems+=it.n;out.push(it)}
    else if(it.t==='xp'){addXp(it.n);out.push(it)}
    else if(it.t==='box'){A.boxes[it.id]=(A.boxes[it.id]||0)+it.n;out.push(it)}
    else if(it.t==='cons'){A.cons[it.id]=(A.cons[it.id]||0)+it.n;out.push(it)}
    else if(it.t==='skin'){
      if(A.skins[it.id]){const g={common:4,rare:10,epic:22,legendary:50}[SKIN[it.id].rar];A.gems+=g;out.push({t:'gems',n:g,dup:SKIN[it.id].name})}
      else{A.skins[it.id]=true;out.push(it)}
    }else if(it.t==='tok'){
      // a token that could never be spent (hero almost maxed) turns into 50 gems
      if(tokRoom()>=it.n){A.tokens=(A.tokens||0)+it.n;out.push(it)}else{const g=50*it.n;A.gems+=g;out.push({t:'gems',n:g,note:'Hero maxed: token became gems'})}
    }else if(it.t==='weapon'){
      if(A.weapons[it.id]){A.gold+=5000;out.push({t:'gold',n:5000,dup:Game.WEAPONS[it.id].name})}
      else{A.weapons[it.id]=true;out.push(it)}
    }
  }
  save();refreshTop();return out;
}
const hiCh=()=>{let h=0;for(const k in A.chapters)if(((A.chapters[k]||{}).stars||0)>0)h=Math.max(h,+k);return h};
// average gold and gems in one chest at the base amounts (the other rewards are skins, weapons, tokens or supplies)
const boxPlain=b=>b.n*(1-Object.values(b.skin).reduce((a,p)=>a+p,0)-b.cons-b.tok);   // worst case: no weapons left, so weapon rolls are gold too
const boxGoldAvg=b=>boxPlain(b)*.62*(b.gold[0]+b.gold[1])/2,boxGemAvg=b=>boxPlain(b)*.38*(b.gems[0]+b.gems[1])/2;
// chest gold × (1 + half the highest chapter cleared), but its gold plus gems (at the Gold Exchange's best 125 gold a gem)
// stay under 70% of the price on average, so buying chests can never be looped into free gold or gems
const boxGoldMul=b=>Math.max(1,Math.min(1+hiCh()/2,(.7*(b.price.gold||b.price.gems*125)-boxGemAvg(b)*125)/boxGoldAvg(b)));
const tokRoom=()=>WUP_MAX*4-haveLv()-(A.tokens||0);   // hero levels a new token could still be spent on
function rollBox(id){
  const b=BOXES[id],items=[],gm=boxGoldMul(b);
  const pickW=()=>{   // a weapon the player doesn't own yet, cheaper ones more likely
    const locked=Object.keys(WUNLOCK).filter(k=>!A.weapons[k]&&!items.some(x=>x.t==='weapon'&&x.id===k)&&Game.WEAPONS[k].tier<=(b.wt||0));
    if(!locked.length)return null;
    const wts=locked.map(k=>1/Math.pow(1+Game.WEAPONS[k].tier,1.6));let x=Math.random()*wts.reduce((s,v)=>s+v,0),id=locked[locked.length-1];
    for(let q=0;q<locked.length;q++){x-=wts[q];if(x<=0){id=locked[q];break}}
    return{t:'weapon',id};
  };
  for(let i=0;i<b.n;i++){
    const r=Math.random();let acc=0,done=false;
    for(const [rar,p] of Object.entries(b.skin)){acc+=p;if(r<acc){const pool=SKINS.filter(s=>s.rar===rar);const un=pool.filter(s=>!A.skins[s.id]);items.push({t:'skin',id:pick(un.length?un:pool).id});done=true;break}}
    if(done)continue;
    acc+=b.weapon;let plain=false;if(r<acc){const w=pickW();if(w){items.push(w);continue}plain=true}   // no weapon left to win: gold or gems instead, never a free token
    acc+=b.tok;if(!plain&&r<acc){items.push({t:'tok',n:1});continue}
    acc+=b.cons;if(!plain&&r<acc){items.push({t:'cons',id:pick(['head','shield']),n:1});continue}
    items.push(Math.random()<.62?{t:'gold',n:g10(ri(b.gold[0],b.gold[1])*gm)}:{t:'gems',n:Math.round(ri(b.gems[0],b.gems[1]))});
  }
  for(let i=0;i<(b.tokG||0);i++)items.push({t:'tok',n:1});
  if(b.sure){
    const swap=it=>{const j=items.findIndex(x=>x.t==='gold'||x.t==='gems'||x.t==='cons');if(j>=0)items[j]=it;else items.push(it)};
    // bad-luck protection: after 5 Epic-or-better chests in a row with no new weapon, this one has one
    if((A.pity||0)>=5&&!items.some(x=>x.t==='weapon')){const w=pickW();if(w)swap(w)}
    // always a weapon or token while a weapon is left to win; never a free token instead, which would make late hero levels cheap
    if(!items.some(x=>x.t==='weapon'||x.t==='tok')){const w=pickW();if(w)swap(w)}
    A.pity=items.some(x=>x.t==='weapon')?0:(A.pity||0)+1;
  }
  return items;
}
function pay(cost){
  cost={gold:g10(cost.gold||0),gems:Math.round(cost.gems||0)};   // gold prices are multiples of 10, gems whole numbers
  if(cost.gems&&A.gems<cost.gems){toast('Not enough gems','bad');sfx('no');buzz(40);return false}
  if(cost.gold&&A.gold<cost.gold){toast('Not enough gold','bad');sfx('no');buzz(40);return false}
  A.gems-=cost.gems||0;A.gold-=cost.gold||0;save();refreshTop();sfx('buy');return true;
}

/* ============================ public API for the engine ============================ */
window.App={
  get A(){return A},save,track,addXp,goldMul,needPow,power,skinBonus:()=>SKIN_BONUS[(SKIN[A.skin]||SKINS[0]).rar]||{},
  chapter:i=>CHAPTERS[Math.max(0,Math.min(CHAPTERS.length-1,i))],
  skin:()=>SKIN[A.skin]||SKINS[0],
  takeConsumables(){const r={};for(const k of['head','shield'])if(A.armed[k]&&A.cons[k]>0){A.cons[k]--;r[k]=true;if(A.cons[k]<=0)A.armed[k]=false}save();return r},
  onBattleEnd:(r)=>onBattleEnd(r)
};

/* ============================ ui helpers ============================ */
const ICO={gold:'<i class="i-gold"></i>',gem:'<i class="i-gem"></i>'};
const priceTag=c=>c.gems?'<span class="pr">'+ICO.gem+fmt(c.gems)+'</span>':'<span class="pr">'+ICO.gold+fmt(c.gold)+'</span>';
function toast(msg,kind=''){
  const t=document.createElement('div');t.className='toast '+kind;t.textContent=msg;$('toasts').appendChild(t);
  setTimeout(()=>t.classList.add('out'),2200);setTimeout(()=>t.remove(),2600);
}
function boxSVG(id){
  const c=BOXES[id].c,tier=['wood','silver','golden','legend','mythic'].indexOf(id);
  let back='',top='',lock;
  if(tier>=3)back+='<circle cx="60" cy="50" r="50" fill="'+c[0]+'" opacity=".22"/>';
  if(tier===4)back+='<path d="M30 40 Q26 18 36 8 Q38 24 46 30 Q46 14 56 2 Q60 22 66 28 Q72 12 84 8 Q82 28 90 40 Z" fill="#ff8a3d" opacity=".9"/><path d="M40 40 Q40 26 48 18 Q52 30 58 34 Q64 22 72 20 Q74 32 80 40 Z" fill="#ffd54a"/>';
  const sparkle=(x,y,r)=>'<path d="M'+x+' '+(y-r)+' L'+(x+r*.3)+' '+(y-r*.3)+' L'+(x+r)+' '+y+' L'+(x+r*.3)+' '+(y+r*.3)+' L'+x+' '+(y+r)+' L'+(x-r*.3)+' '+(y+r*.3)+' L'+(x-r)+' '+y+' L'+(x-r*.3)+' '+(y-r*.3)+' Z" fill="'+(tier===4?c[2]:'#fff')+'"/>';
  if(tier>=2)top+=sparkle(14,24,6)+sparkle(106,18,5);
  if(tier>=3)top+=sparkle(96,6,4);
  // lock plate by tier
  if(tier===0)lock='<rect x="53" y="48" width="14" height="16" rx="2" fill="#3a3f48"/><circle cx="60" cy="55" r="3" fill="#d9a441"/>';
  else if(tier===1)lock='<rect x="52" y="46" width="16" height="18" rx="3" fill="'+c[2]+'"/><circle cx="60" cy="53" r="4.5" fill="#1b4f9a"/><rect x="58.8" y="55" width="2.4" height="6" fill="#1b4f9a"/>';
  else if(tier===2)lock='<rect x="52" y="44" width="16" height="20" rx="3" fill="'+c[2]+'"/><path d="M60 47 L65 54 L60 62 L55 54 Z" fill="#e8b8ff" stroke="#6b2cd0" stroke-width="1.5"/>';
  else if(tier===3)lock='<path d="M50 44 h20 l4 6 v10 l-14 6 l-14 -6 v-10 Z" fill="'+c[2]+'" stroke="'+c[1]+'" stroke-width="2"/><circle cx="60" cy="54" r="5" fill="#d4202a" stroke="'+c[1]+'" stroke-width="1.5"/>';
  else lock='<path d="M48 44 h24 l4 8 l-16 14 l-16 -14 Z" fill="#12040f" stroke="'+c[2]+'" stroke-width="2.5"/><circle cx="60" cy="53" r="5" fill="'+c[2]+'"/><circle cx="60" cy="53" r="2" fill="#12040f"/>';
  const band=tier===0?'#3a3f48':tier===4?c[2]:c[2];
  const bandOp=tier===4?'.55':'.9';
  let studs='';
  if(tier===0)for(const x of[30,90])for(const y of[48,78])studs+='<circle cx="'+x+'" cy="'+y+'" r="1.8" fill="#1d2026"/>';
  if(tier>=1&&tier<4)for(const x of[22,98])for(const y of[48,60,74])studs+='<circle cx="'+x+'" cy="'+y+'" r="2" fill="'+(tier===1?'#e8f1ff':'#fff7c0')+'"/>';
  const grain=tier===0?'<path d="M20 62 H46 M74 68 H100 M20 76 H44 M76 80 H100" stroke="'+c[1]+'" stroke-width="1.5" opacity=".7"/>':'';
  const runes=tier===4?'<path d="M22 66 l4 6 l4-6 M90 66 l4 6 l4-6 M20 80 h10 M90 80 h10" stroke="'+c[0]+'" stroke-width="2" fill="none"/>':'';
  return '<svg viewBox="0 0 120 100" class="boxsvg">'+back+'<ellipse cx="60" cy="91" rx="44" ry="6" fill="#0006"/>'
   +'<rect x="16" y="42" width="88" height="48" rx="6" fill="'+c[1]+'"/><rect x="16" y="42" width="88" height="16" rx="4" fill="'+c[0]+'" opacity=".45"/>'
   +grain+runes
   +'<rect x="26" y="42" width="8" height="48" fill="'+band+'" opacity="'+bandOp+'"/><rect x="86" y="42" width="8" height="48" fill="'+band+'" opacity="'+bandOp+'"/>'
   +'<path d="M12 44 Q60 2 108 44 Z" fill="'+c[0]+'"/><path d="M12 44 Q60 2 108 44" fill="none" stroke="'+c[1]+'" stroke-width="3"/>'
   +'<path d="M30 40 Q34 24 46 17 M90 40 Q86 24 74 17" stroke="'+band+'" stroke-width="6" fill="none" opacity="'+bandOp+'" stroke-linecap="round"/>'
   +'<rect x="12" y="42" width="96" height="5" rx="2" fill="'+band+'" opacity="'+bandOp+'"/>'
   +studs+lock+top+'</svg>';
}
function itemInfo(it){
  if(it.t==='gold')return{ic:ICO.gold,main:'+'+fmt(Math.round(it.n)),sub:it.dup?'duplicate '+it.dup:'Gold',rar:'common'};
  if(it.t==='gems')return{ic:ICO.gem,main:'+'+fmt(Math.round(it.n)),sub:it.note||(it.dup?'duplicate '+it.dup:'Gems'),rar:it.n>=100?'epic':'rare'};
  if(it.t==='xp')return{ic:'<i class="i-xp">XP</i>',main:'+'+it.n,sub:'Experience',rar:'common'};
  if(it.t==='box')return{ic:boxSVG(it.id),main:'×'+it.n,sub:BOXES[it.id].name,rar:it.id==='mythic'||it.id==='legend'?'legendary':it.id==='golden'?'epic':'rare'};
  if(it.t==='cons')return{ic:ic(it.id==='head'?'flag':'shield','i-cons'),main:'×'+(it.n||1),sub:CONS[it.id].name,rar:'rare'};
  if(it.t==='skin')return{ic:'<canvas class="skincv" width="120" height="120" data-skin="'+it.id+'"></canvas>',main:SKIN[it.id].name,sub:SKIN[it.id].rar+' skin',rar:SKIN[it.id].rar};
  if(it.t==='weapon')return{ic:'<img src="'+Game.icon(it.id)+'" alt="">',main:Game.WEAPONS[it.id].name,sub:'New weapon',rar:'epic'};
  if(it.t==='tok')return{ic:'<span class="tokic">'+ic('star')+'</span>',main:'×'+it.n,sub:'Hero Token',rar:'legendary'};
  return{ic:'',main:'?',sub:'',rar:'common'};
}
const rwCard=it=>{const i=itemInfo(it);return '<div class="rwc r-'+i.rar+'"><div class="rwi">'+i.ic+'</div><b>'+i.main+'</b><small>'+i.sub+'</small></div>'};
const rwChip=it=>{const i=itemInfo(it);return '<span class="chip r-'+i.rar+'">'+(it.t==='skin'||it.t==='weapon'||it.t==='box'?'':'<span class="ci">'+i.ic+'</span>')+i.main+(it.t==='box'||it.t==='skin'||it.t==='weapon'||it.t==='cons'||it.t==='tok'?' '+i.sub:'')+'</span>'};

/* modals live in #overlay so they can sit above both the menu and a battle */
const modals=[];
function openModal(html,opt={}){
  const w=document.createElement('div');w.className='mwrap'+(opt.center?' center':'');w.innerHTML='<div class="msheet'+(opt.cls?' '+opt.cls:'')+'">'+html+'</div>';
  if(!opt.lock)w.addEventListener('pointerdown',e=>{if(e.target===w)closeModal(w)});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b&&opt.on)opt.on(b.dataset.m,b,w)});
  $('overlay').appendChild(w);w._opt=opt;modals.push(w);paintSkins(w);return w;
}
function closeModal(w){w=w||modals[modals.length-1];if(!w)return;w.remove();const i=modals.indexOf(w);if(i>=0)modals.splice(i,1);if(w._opt&&w._opt.close)w._opt.close()}
function paintSkins(root){
  root.querySelectorAll('canvas[data-skin]').forEach(cv=>{
    const c=cv.getContext('2d'),sk=SKIN[cv.dataset.skin];c.clearRect(0,0,cv.width,cv.height);
    c.save();c.translate(cv.width/2-10,cv.height/2);c.scale(cv.width/46,cv.width/46);
    Game.drawHero(c,0,0,{ang:-.6,weapon:'ar',skin:sk,t:1});c.restore();
  });
}

/* ============================ top bar / nav ============================ */
function refreshTop(){
  $('tLevel').textContent=A.level;$('tXp').style.width=(A.xp/xpNeed(A.level)*100)+'%';$('tName').textContent=A.name;
  $('tGold').textContent=fmt(A.gold);$('tGems').textContent=fmt(A.gems);
  const q=questBadge(),lg=loginState().ready,fr=Date.now()>=A.freeAt;
  setDot('nQuests',q);setDot('nStore',fr||Object.keys(BOXES).some(k=>A.boxes[k]>0));setDot('nHome',lg||spinReady());
}
function setDot(id,on){const b=$(id);if(b)b.classList.toggle('dot',!!on)}
const spinReady=()=>A.spinDay!==dayKey();
function tabReady(t){
  if(t==='daily')return A.q.daily.some(q=>q.prog>=q.n&&!q.claimed)||MILESTONES.some((m,i)=>A.q.pts>=m[0]&&!A.q.ms[i]);
  if(t==='weekly')return A.q.weekly.some(q=>{const d=WQ.find(x=>x.id===q.id);return q.prog>=d.n&&!q.claimed});
  return ACH.some(a=>(A.ach[a.id]||0)<a.tiers.length&&stat(a.s)>=a.tiers[A.ach[a.id]||0]);
}
function questBadge(){
  if(A.q.daily.some(q=>q.prog>=q.n&&!q.claimed))return true;
  if(A.q.weekly.some(q=>{const d=WQ.find(x=>x.id===q.id);return q.prog>=d.n&&!q.claimed}))return true;
  if(MILESTONES.some((m,i)=>A.q.pts>=m[0]&&!A.q.ms[i]))return true;
  return ACH.some(a=>(A.ach[a.id]||0)<a.tiers.length&&stat(a.s)>=a.tiers[A.ach[a.id]||0]);
}
let view='home';
function go(v){
  view=v;document.querySelectorAll('.view').forEach(e=>e.hidden=e.id!=='v-'+v);
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  render();$('views').scrollTop=0;sfx('hit');
}
function render(){
  ensureDaily();
  ({home:renderHome,hero:renderHero,quests:renderQuests,store:renderStore,events:renderEvents})[view]();
  refreshTop();paintSkins($('views'));
  document.querySelectorAll('#views .tm').forEach(e=>e.textContent=hms(+e.dataset.until-Date.now()));   // fill timers now, not on the next tick
}

/* ============================ hero stage canvas ============================ */
const stages=new Set();
function paintStage(cv,tt){
  const c=cv.getContext('2d'),W=cv.width,H=cv.height,ch=CHAPTERS[A.sel-1]||CHAPTERS[0];
  let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,ch.c[0]);g.addColorStop(1,ch.c[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<24;i++){c.beginPath();c.arc((i*97)%W,(i*53)%H,18+(i%5)*6,0,7);c.fill()}
  const x=H<300?W*.74:W/2,y=H<300||H===W?H/2:H/2+16;   // short hero banner: keep the hero clear of the name on the left
  const z=H<300?1.05:H===W?2.2:1.7;c.save();c.translate(x,y);c.scale(z,z);c.translate(-x,-y);
  c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x+4,y+10,76,56,0,0,7);c.fill();
  c.fillStyle='#4d5159';c.beginPath();c.arc(x,y,72,0,7);c.fill();c.fillStyle='#80848c';c.beginPath();c.arc(x,y,68,0,7);c.fill();
  for(let i=0;i<14;i++){const a=i/14*6.283;c.fillStyle=i%2?'#a9adb5':'#989ca4';c.fillRect(x+Math.cos(a)*62-8,y+Math.sin(a)*62-8,16,16)}
  c.fillStyle='#6a4a2a';c.beginPath();c.arc(x,y,50,0,7);c.fill();c.strokeStyle='#8b6a3d';c.lineWidth=3;c.stroke();
  const ang=-.5+Math.sin(tt*.8)*.9,cyc=(tt*3)%1;
  c.save();c.translate(x,y);c.scale(2.4,2.4);
  Game.drawHero(c,0,0,{ang,rec:Math.max(0,1-cyc*4)*0.8,flash:cyc<.12?1:0,weapon:A.startWeapon,skin:App.skin(),spin:tt*20,t:tt});
  c.restore();
  if(cyc<.25){const d=cyc*900;c.strokeStyle='rgba(255,230,150,.9)';c.lineWidth=2;c.beginPath();c.moveTo(x+Math.cos(ang)*(90+d),y+Math.sin(ang)*(90+d));c.lineTo(x+Math.cos(ang)*(110+d),y+Math.sin(ang)*(110+d));c.stroke()}
  c.restore();
}
function stageLoop(now){
  const t=now/1000;
  stages.forEach(cv=>{if(!cv.isConnected){stages.delete(cv);return}paintStage(cv,t)});
  if(stages.size)requestAnimationFrame(stageLoop);
}
function startStage(){const cv=document.querySelector('#v-'+view+' canvas.stage');if(cv){stages.add(cv);requestAnimationFrame(stageLoop)}}

/* ============================ HOME ============================ */
function stars(n,max=3){let s='';for(let i=0;i<max;i++)s+='<i class="st'+(i<n?' on':'')+'"></i>';return '<span class="stars">'+s+'</span>'}
function renderHome(){
  const ch=CHAPTERS[A.sel-1],prog=A.chapters[ch.idx]||{stars:0},lg=loginState().ready,free=Date.now()>=A.freeAt;
  const side=(act,icon,label,ready,extra)=>'<button class="hs'+(ready?' dot':'')+'" data-a="'+act+'"><span class="hsi">'+ic(icon)+'</span><b>'+label+'</b>'+(extra||'')+'</button>';
  const prev=ch.idx>1,next=ch.idx<CHAPTERS.length,nextOpen=next&&chUnlocked(ch.idx+1);
  let h='<div class="hm">';
  h+='<div class="hcol l">'+side('spin','wheel','Spin',spinReady())+side('free','chest','Gift',free,free?'':'<small class="tm" data-until="'+A.freeAt+'"></small>')+'</div>';
  h+='<div class="hcol r">'+side('login','gift','Daily',lg)+side('goq','flag','Quests',questBadge())+'</div>';
  h+='<div class="htitle"><h2>CHAPTER '+ch.idx+'</h2><div class="hrule"><i></i></div><span>'+ch.name+'</span></div>';
  h+='<div class="hstage">'
    +'<button class="harr'+(prev?'':' off')+'" data-a="selch" data-i="'+(ch.idx-1)+'" aria-label="Previous chapter"'+(prev?'':' disabled')+'>◀</button>'
    +'<div class="htile" style="--c1:'+ch.c[0]+';--c2:'+ch.c[1]+'"><canvas class="stage" width="560" height="560"></canvas>'+(prog.stars?stars(prog.stars):'<em class="hnew">NEW</em>')+'</div>'
    +'<button class="harr'+(next?'':' off')+(next&&!nextOpen?' lock':'')+'" data-a="selch" data-i="'+(ch.idx+1)+'" aria-label="Next chapter"'+(next?'':' disabled')+'>'+(next&&!nextOpen?ic('lock'):'▶')+'</button>'
    +'</div>';
  h+='<div class="hinfo"><span>'+ch.waves+' waves</span><span>Boss: '+ch.boss+'</span></div>';
  {const need=needPow(ch.idx),have=power();if(need&&have<need)h+='<button class="hwarn" data-a="goweap"><span class="hwi">'+ic('up')+'</span><span class="hwt"><b>Too weak</b><small>Power '+have+' / '+need+' · upgrade your hero or use a stronger weapon</small><span class="pbar"><i style="width:'+Math.round(have/need*100)+'%"></i></span></span><span class="hwgo">Upgrade</span></button>'}
  if(!A.stats.battles)h+='<div class="hwarn tip">Tap START, shoot the raiders, spend coins in the shop!</div>';
  const armed=['head','shield'].filter(k=>A.cons[k]>0);
  if(armed.length){h+='<div class="boosters">'+armed.map(k=>'<button class="bchip'+(A.armed[k]?' on':'')+'" data-a="arm" data-k="'+k+'">'+ic(k==='head'?'flag':'shield','i-cons')+CONS[k].name+' ×'+A.cons[k]+'<span>'+(A.armed[k]?'ON':'OFF')+'</span></button>').join('')+'</div>'}
  if(Date.now()<A.boostUntil)h+='<div class="boostbar">'+ic('bolt')+'Gold Boost 2× · <span class="tm" data-until="'+A.boostUntil+'"></span></div>';
  h+='<button class="hplay" data-a="play">START</button></div>';
  $('v-home').innerHTML=h;startStage();fitHome();
}
// warnings and boosters can push START under the tab bar on shorter phones: shrink the chapter picture until everything fits
addEventListener('resize',()=>fitHome());
function fitHome(){
  const v=$('views'),st=document.querySelector('#v-home .hstage'),t=document.querySelector('#v-home .htile');if(!v||!t||view!=='home')return;
  st.style.marginTop=t.style.width=t.style.height='';
  let over=v.scrollHeight-v.clientHeight;if(over<=0)return;
  const m=parseFloat(getComputedStyle(st).marginTop),cut=Math.min(m-10,over);st.style.marginTop=(m-cut)+'px';over-=cut;
  if(over>0){const s=Math.max(150,t.offsetWidth-over);t.style.width=t.style.height=s+'px'}
}

/* ============================ HERO ============================ */
let heroTab='weapons';
function renderHero(){
  let h='<div class="tabs3">'+['weapons','skins'].map(t=>'<button class="'+(t===heroTab?'on':'')+'" data-a="htab" data-t="'+t+'">'+({skins:'Skins',weapons:'Weapons'})[t]+'</button>').join('')+'</div>';
  if(heroTab==='skins')h+='<div class="stagebox sm"><canvas class="stage" width="720" height="200"></canvas><div class="stagetxt"><small>LV '+A.level+'</small><h2>'+App.skin().name+'</h2><small class="rr" style="color:'+RAR[App.skin().rar]+'">'+App.skin().rar+' · '+skinTxt(App.skin().rar)+'</small></div></div>';
  if(heroTab==='skins'){
    h+='<div class="grid2">';
    for(const s of SKINS){
      const own=A.skins[s.id],eq=A.skin===s.id;
      h+='<div class="skincard r-'+s.rar+(eq?' eq':'')+'"><canvas class="skincv" width="120" height="120" data-skin="'+s.id+'"></canvas><b>'+s.name+'</b><small style="color:'+RAR[s.rar]+'">'+s.rar+'</small><small class="sbon">'+skinTxt(s.rar)+'</small>'
        +(eq?'<button class="btn dis" disabled>Equipped</button>':own?'<button class="btn blue" data-a="equipskin" data-id="'+s.id+'">Equip</button>':
          '<div class="buyrow">'+(s.price.gold?'<button class="btn" data-a="buyskin" data-id="'+s.id+'" data-c="gold">'+priceTag({gold:s.price.gold})+'</button>':'')+(s.price.gems?'<button class="btn gem" data-a="buyskin" data-id="'+s.id+'" data-c="gems">'+priceTag({gems:s.price.gems})+'</button>':'')+'</div>')+'</div>';
    }
    h+='</div>';
  }else{
    const lv=hero(),tot=haveLv(),dps=k=>{const w=Game.WEAPONS[k];return w.dmg*w.pellets*w.rate},cur=dps(A.startWeapon);
    h+='<div class="row herocard"><div class="rico">'+ic('up')+'</div><div class="rmid"><b>Hero Power <em>Lv '+tot+' / '+WUP_MAX*4+'</em></b><small>Power '+power()+' (hero '+heroPow()+' + weapon '+wBonus(A.startWeapon)+')'+(A.tokens?' · <span class="tokn">'+A.tokens+' Hero Token'+(A.tokens>1?'s':'')+'</span>':'')+'</small>'
      +'<div class="mstats"><span class="up">DMG +'+lv.dmg*8+'%</span><span class="up">RATE +'+lv.rate*6+'%</span><span class="up">RNG +'+lv.range+'%</span><span class="up">CRIT +'+lv.crit*2+'%</span></div></div>'
      +'<button class="btn" data-a="hup">'+ic('up')+'Upgrade</button></div>';
    h+='<p class="note">Your hero upgrades work with every weapon, so a new weapon is always a straight power-up.</p>';
    for(const k in Game.WEAPONS){
      const w=Game.WEAPONS[k],own=A.weapons[k],eq=A.startWeapon===k,u=WUNLOCK[k];
      const pw=Math.round(w.dmg*w.pellets*(1+.08*lv.dmg)),sp=Math.round(w.rate*60*(1+.06*lv.rate)),rg=Math.round(w.range*(1+.01*lv.range));
      const vs=Math.round((dps(k)/cur-1)*100),cmp=eq?'':'<span class="cmp '+(vs>=0?'better':'worse')+'">'+(vs>=0?'+':'')+vs+'% damage vs '+Game.WEAPONS[A.startWeapon].name+'</span>';
      h+='<div class="row wrow'+(eq?' eq':'')+'"><div class="rico w" style="--tc:'+Game.TIERCOL[w.tier||0]+'"><img src="'+Game.icon(k)+'" alt=""></div><div class="rmid"><b>'+w.name+'</b><small>'+w.desc+'</small>'
        +'<div class="mstats"><span class="up">POWER +'+wBonus(k)+'</span><span'+(lv.dmg?' class="up"':'')+'>DMG '+pw+'</span><span'+(lv.rate?' class="up"':'')+'>SPD '+sp+'/min</span><span'+(lv.range?' class="up"':'')+'>RNG '+rg+'</span></div>'+cmp+'</div>'
        +(own?'<div class="buycol">'+(eq?'<button class="btn dis" disabled>Equipped</button>':'<button class="btn blue" data-a="startw" data-k="'+k+'">Use</button>')+'</div>':
         '<div class="buycol"><button class="btn" data-a="buyw" data-k="'+k+'" data-c="gold">'+priceTag({gold:u.gold})+'</button><button class="btn gem" data-a="buyw" data-k="'+k+'" data-c="gems">'+priceTag({gems:u.gems})+'</button></div>')+'</div>';
    }
  }
  $('v-hero').innerHTML=h;startStage();
}

/* ============================ QUESTS ============================ */
let qTab='daily';
function claimBtn(done,claimed,act,id){return claimed?'<button class="btn dis" disabled>'+ic('check')+'</button>':done?'<button class="btn green" data-a="'+act+'" data-id="'+id+'">Claim</button>':'<button class="btn dis prog" disabled>In progress</button>'}
function renderQuests(){
  let h='<div class="tabs3">'+['daily','weekly','achievements'].map(t=>'<button class="'+(t===qTab?'on':'')+(tabReady(t)?' dot':'')+'" data-a="qtab" data-t="'+t+'">'+({daily:'Daily',weekly:'Weekly',achievements:'Awards'})[t]+'</button>').join('')+'</div>';
  if(qTab==='daily'){
    h+='<div class="resets">Resets in <span class="tm" data-until="'+(Date.now()+untilMidnight())+'"></span></div>';
    h+='<div class="pbar big"><i style="width:'+Math.min(100,A.q.pts)+'%"></i></div>';
    h+='<div class="mgrid">'+MILESTONES.map((m,i)=>{
      const ok=A.q.pts>=m[0],cl=A.q.ms[i];
      return '<button class="mcard'+(ok?' ok':'')+(cl?' cl':'')+'" data-a="ms" data-i="'+i+'"><b class="mpts">'+m[0]+' pts</b><span class="mrw">'+m[1].map(rwChip).join('')+'</span><em>'+(cl?'✓ Claimed':ok?'Tap to claim':'Locked')+'</em></button>'}).join('')+'</div>';
    h+='<p class="note">Quest points: <b>'+A.q.pts+'</b> / 100 · finish quests to earn points</p>';
    A.q.daily.forEach((q,i)=>{const d=DQ.find(x=>x.id===q.id);
      h+='<div class="row"><div class="rmid"><b>'+d.title(q.n)+'</b><div class="pbar"><i style="width:'+q.prog/q.n*100+'%"></i></div><small>'+q.prog+' / '+q.n+'  ·  '+rwChip({t:'gems',n:q.gems})+rwChip({t:'gold',n:q.gold})+'</small></div>'+claimBtn(q.prog>=q.n,q.claimed,'dq',i)+'</div>'});
  }else if(qTab==='weekly'){
    h+='<div class="resets">Weekly quests refresh every Sunday</div>';
    A.q.weekly.forEach((q,i)=>{const d=WQ.find(x=>x.id===q.id);
      h+='<div class="row"><div class="rmid"><b>'+d.title+'</b><div class="pbar"><i style="width:'+q.prog/d.n*100+'%"></i></div><small>'+q.prog+' / '+d.n+'  ·  '+d.rw.map(rwChip).join('')+'</small></div>'+claimBtn(q.prog>=d.n,q.claimed,'wq',i)+'</div>'});
  }else{
    for(const a of ACH){
      const t=A.ach[a.id]||0,max=t>=a.tiers.length,tg=a.tiers[Math.min(t,a.tiers.length-1)],v=stat(a.s);
      h+='<div class="row"><div class="rmid"><b>'+a.name+' <em>'+(max?'complete':'tier '+(t+1)+'/'+a.tiers.length)+'</em></b><div class="pbar"><i style="width:'+Math.min(100,v/tg*100)+'%"></i></div><small>'+Math.min(v,tg).toLocaleString()+' / '+tg.toLocaleString()+'  ·  '+rwChip({t:'gems',n:a.gems[Math.min(t,a.gems.length-1)]})+'</small></div>'
        +(max?'<button class="btn dis" disabled>'+ic('check')+'</button>':v>=tg?'<button class="btn green" data-a="ach" data-id="'+a.id+'">Claim</button>':'<button class="btn dis prog" disabled>In progress</button>')+'</div>';
    }
  }
  $('v-quests').innerHTML=h;
}

/* ============================ STORE ============================ */
function renderStore(){
  const free=Date.now()>=A.freeAt;
  let h='<h3 class="sh">Free</h3><div class="row big"><div class="rico">'+ic('chest')+'</div><div class="rmid"><b>Free Gift</b><small>A small surprise every 4 hours</small></div>'
    +(free?'<button class="btn green" data-a="free">Claim</button>':'<button class="btn dis" disabled><span class="tm" data-until="'+A.freeAt+'"></span></button>')+'</div>';
  h+='<h3 class="sh">Daily Deals <span class="tm" data-until="'+(Date.now()+untilMidnight())+'"></span></h3><div class="deals">';
  A.deals.ids.forEach((id,i)=>{
    const d=DEAL_POOL.find(x=>x.id===id),b=A.deals.bought[i],pct=Math.round((1-(d.cost.gems||d.cost.gold)/(d.was.gems||d.was.gold))*100);
    h+='<div class="deal'+(b?' sold':'')+'"><span class="off">-'+pct+'%</span><div class="di">'+d.give.map(g=>itemInfo(g).ic).join('')+'</div><b>'+d.title+'</b>'
      +(b?'<button class="btn dis" disabled>Sold out</button>':'<button class="btn '+(d.cost.gems?'gem':'')+'" data-a="deal" data-i="'+i+'"><s>'+fmt(d.was.gems||d.was.gold)+'</s> '+priceTag(d.cost)+'</button>')+'</div>';
  });
  h+='</div><h3 class="sh">Chests</h3>';
  const inv=Object.keys(BOXES).filter(k=>A.boxes[k]>0);
  if(inv.length){h+='<div class="inv"><b>Your chests</b>'+inv.map(k=>'<button class="invb" data-a="openbox" data-id="'+k+'">'+boxSVG(k)+'<span>×'+A.boxes[k]+'</span><em>Open</em></button>').join('')+'</div>'}
  h+='<div class="boxes">';
  for(const [k,b] of Object.entries(BOXES)){
    h+='<div class="boxcard" data-k="'+k+'"><div class="bsv">'+boxSVG(k)+'</div><b>'+b.name+'</b><small>'+b.tag+' · '+b.n+' rewards'+(b.tokG?' + '+b.tokG+' Hero Token'+(b.tokG>1?'s':''):'')+'</small>'
      +'<div class="buyrow"><button class="btn '+(b.price.gems?'gem':'')+'" data-a="buybox" data-id="'+k+'">'+priceTag(b.price)+'</button><button class="btn mini" data-a="odds" data-id="'+k+'">Odds</button></div></div>';
  }
  h+='</div><h3 class="sh">Battle Supplies</h3>';
  for(const [k,c] of Object.entries(CONS)){
    h+='<div class="row"><div class="rico">'+ic(k==='head'?'flag':'shield','i-cons big')+'</div><div class="rmid"><b>'+c.name+' <em>owned '+A.cons[k]+'</em></b><small>'+c.desc+'</small></div><button class="btn" data-a="buycons" data-k="'+k+'">'+priceTag(c.price)+'</button></div>';
  }
  h+='<h3 class="sh">Boosts</h3><div class="row"><div class="rico">'+ic('bolt')+'</div><div class="rmid"><b>Gold Boost · 1 hour</b><small>Double gold from battles'+(Date.now()<A.boostUntil?' · active, adds an hour':'')+'</small></div><button class="btn gem" data-a="boost">'+priceTag({gems:30})+'</button></div>';
  h+='<h3 class="sh">Gold Exchange</h3><div class="packs">'
    +[[20,2000],[90,10000],[400,50000]].map(p=>'<button class="pack" data-a="pack" data-g="'+p[0]+'" data-n="'+p[1]+'"><div class="goldpile">'+ICO.gold+ICO.gold+ICO.gold+'</div><b>'+fmt(p[1])+'</b><span class="btn gem">'+priceTag({gems:p[0]})+'</span></button>').join('')+'</div>';
  h+='<h3 class="sh">Skins</h3><button class="row linkrow" data-a="toskins"><div class="rmid"><b>Browse all hero skins</b><small>Rare, epic and legendary looks for your warrior</small></div><span class="arrow">›</span></button>';
  $('v-store').innerHTML=h;
}

/* ============================ EVENTS ============================ */
function renderEvents(){
  $('v-events').innerHTML='<div class="evhead"><h2>Events</h2></div><div class="empty"><div class="emptyic"><svg viewBox="0 0 64 64"><rect x="10" y="14" width="44" height="40" rx="8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 26h44M22 8v10M42 8v10" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></div><b>No events right now</b><p>Limited-time events will appear here when they start.</p></div>';
}

/* ============================ actions ============================ */
function heroModal(){
  const lv=hero();
  let h='<div class="mtitle">Hero Power</div><p class="mtitle2">Permanent · works with every weapon · Lv '+haveLv()+' / '+WUP_MAX*4+'</p>';
  // tokens are only spent when the player taps "Use token"; the coin button never touches them
  if(A.tokens)h+='<p class="note tokn">You have '+A.tokens+' Hero Token'+(A.tokens>1?'s':'')+'. Each one gives a free level on the stat you choose.</p>';
  for(const u of WUP){
    const l=lv[u.id]||0,c=wupCost(l);
    h+='<div class="row"><div class="rico">'+ic(u.ic)+'</div><div class="rmid"><b>'+u.name+' <em>Lv '+l+'/'+WUP_MAX+'</em></b><small>'+u.desc+' per level · now +'+(l*u.per)+'%</small>'
      +'<div class="pbar"><i style="width:'+l/WUP_MAX*100+'%"></i></div></div>'
      +(l>=WUP_MAX?'<button class="btn dis" disabled>MAX</button>':'<div class="buycol"><button class="btn upb" data-m="up" data-id="'+u.id+'">'+wupTag(c)+'</button>'+(A.tokens?'<button class="btn green tokb" data-m="tok" data-id="'+u.id+'">'+ic('star')+'Use token</button>':'')+'</div>')+'</div>';
  }
  h+='<button class="btn big" data-m="x">Done</button>';
  openModal(h,{center:true,lock:true,cls:'wupm',on:(m,b,wr)=>{
    if(m==='x'){closeModal(wr);return}
    if(m==='up'){const id=b.dataset.id,l=lv[id]||0;if(l>=WUP_MAX)return;if(pay(wupCost(l))){lv[id]=l+1;save();closeModal(wr);heroModal();render()}}
    if(m==='tok'){const id=b.dataset.id,l=lv[id]||0;if(l>=WUP_MAX||!(A.tokens>0))return;A.tokens--;lv[id]=l+1;sfx('buy');save();closeModal(wr);heroModal();render()}
  }});
}
const ACT={
  selch(e){const i=+e.dataset.i;if(!chUnlocked(i)){toast('Clear chapter '+(i-1)+' first','bad');sfx('no');return}A.sel=i;save();render()},
  play(){
    if(!A.seenTutorial){A.seenTutorial=true;save();return tutorial(()=>ACT.play())}
    if(!chUnlocked(A.sel))return;Game.audio();Game.start(A.sel-1);
  },
  goq(){go('quests')},
  goweap(){heroTab='weapons';go('hero')},
  arm(e){const k=e.dataset.k;A.armed[k]=!A.armed[k];save();render()},
  login(){loginModal()},spin(){spinModal()},free(){freeGift()},
  htab(e){heroTab=e.dataset.t;render()},qtab(e){qTab=e.dataset.t;render()},
  equipskin(e){A.skin=e.dataset.id;save();sfx('buy');render()},
  buyskin(e){const s=SKIN[e.dataset.id],c=e.dataset.c==='gems'?{gems:s.price.gems}:{gold:s.price.gold};if(pay(c)){A.skins[s.id]=true;A.skin=s.id;track('skinsOwned',0);save();toast(s.name+' unlocked!','good');render()}},
  startw(e){A.startWeapon=e.dataset.k;save();sfx('buy');render()},
  buyw(e){const k=e.dataset.k,u=WUNLOCK[k],c=e.dataset.c==='gems'?{gems:u.gems}:{gold:u.gold};if(pay(c)){A.weapons[k]=true;A.startWeapon=k;save();toast(Game.WEAPONS[k].name+' unlocked!','good');render()}},
  hup(){heroModal()},
  dq(e){const q=A.q.daily[+e.dataset.id];if(q.prog<q.n||q.claimed)return;q.claimed=true;A.q.pts+=25;addXp(20);showRewards('Quest complete',grant([{t:'gems',n:q.gems},{t:'gold',n:q.gold}]));render()},
  wq(e){const q=A.q.weekly[+e.dataset.id],d=WQ.find(x=>x.id===q.id);if(q.prog<d.n||q.claimed)return;q.claimed=true;addXp(60);showRewards('Weekly quest complete',grant(d.rw));render()},
  ms(e){const i=+e.dataset.i,m=MILESTONES[i];if(A.q.ms[i])return;if(A.q.pts<m[0]){toast('Earn '+m[0]+' quest points to open this','bad');return}A.q.ms[i]=true;showRewards('Quest chest',grant(m[1]));render()},
  ach(e){const a=ACH.find(x=>x.id===e.dataset.id),t=A.ach[a.id]||0;if(t>=a.tiers.length||stat(a.s)<a.tiers[t])return;A.ach[a.id]=t+1;addXp(30);showRewards(a.name,grant([{t:'gems',n:a.gems[t]}]));render()},
  deal(e){const i=+e.dataset.i,d=DEAL_POOL.find(x=>x.id===A.deals.ids[i]);if(A.deals.bought[i]||!pay(d.cost))return;A.deals.bought[i]=true;const got=grant(d.give);save();showRewards('Deal purchased',got);render()},
  buybox(e){const id=e.dataset.id;if(pay(BOXES[id].price)){A.boxes[id]=(A.boxes[id]||0)+1;save();render();ACT.openbox({dataset:{id}})}},
  openbox(e){const id=e.dataset.id;if(!(A.boxes[id]>0))return;A.boxes[id]--;save();refreshTop();boxModal(id)},
  odds(e){oddsModal(e.dataset.id)},
  buycons(e){const k=e.dataset.k;if(pay(CONS[k].price)){A.cons[k]++;save();toast(CONS[k].name+' added','good');render()}},
  boost(){if(pay({gems:30})){A.boostUntil=Math.max(Date.now(),A.boostUntil)+36e5;save();toast('Gold Boost active','good');render()}},
  pack(e){const g=+e.dataset.g,n=+e.dataset.n;if(pay({gems:g})){grant([{t:'gold',n}]);toast('+'+fmt(n)+' gold','good');render()}},
  toskins(){heroTab='skins';go('hero')},
  profile(){profileModal()}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('#app [data-a]');if(!b)return;
  Game.audio();const f=ACT[b.dataset.a];if(f){f(b);buzz(8)}
});

function freeGift(){
  if(Date.now()<A.freeAt)return;
  const r=Math.random(),it=r<.08?{t:'box',id:'wood',n:1}:r<.35?{t:'gems',n:ri(2,6)}:{t:'gold',n:ri(120,320)};
  A.freeAt=Date.now()+4*36e5;showRewards('Free gift',grant([it]));render();
}
function showRewards(title,items,cb){
  sfx('clear');
  openModal('<div class="mtitle">'+title+'</div><div class="rwrow">'+items.map(rwCard).join('')+'</div><button class="btn big green" data-m="ok">Collect</button>',{center:true,lock:true,on:(m,b,w)=>{closeModal(w);cb&&cb()}});
}
function boxModal(id){
  const items=grant(rollBox(id));track('boxes',1);save();
  const w=openModal('<div class="mtitle">'+BOXES[id].name+'</div><div class="boxstage"><div class="bigbox">'+boxSVG(id)+'</div></div><div class="rvone hidden"></div><div class="rvcount hidden"></div><button class="btn big green" data-m="open">Open</button>',
    {center:true,cls:'boxm',lock:true,on:(m,b,w)=>{
      const st=w.querySelector('.boxstage'),one=w.querySelector('.rvone'),cnt=w.querySelector('.rvcount'),bt=w.querySelector('.btn.big');
      const show=()=>{const it=items[w._i];one.innerHTML=rwCard(it);paintSkins(w);one.classList.remove('hidden','spinin');void one.offsetWidth;one.classList.add('spinin');
        cnt.textContent=(w._i+1)+' / '+items.length;cnt.classList.remove('hidden');bt.textContent=w._i<items.length-1?'Next':'Done';bt.dataset.m='next';sfx('clear');buzz([20])};
      if(m==='open'&&!w._opened){w._opened=true;bt.classList.add('hidden');st.classList.add('shaking');sfx('tower');buzz([30,40,60]);
        setTimeout(()=>{st.classList.remove('shaking');st.style.display='none';sfx('boom');w._i=0;bt.classList.remove('hidden');show()},650)}
      else if(m==='next'){if(w._i<items.length-1){w._i++;show()}else{closeModal(w);render()}}
    }});
}
function oddsModal(id){
  const b=BOXES[id],rows=[];
  const sk=Object.entries(b.skin).reduce((a,[r,p])=>a+p,0);
  for(const [r,p] of Object.entries(b.skin))rows.push(['<span style="color:'+RAR[r]+'">'+r[0].toUpperCase()+r.slice(1)+' skin</span>',(p*100).toFixed(0)+'%']);
  if(b.weapon)rows.push(['New weapon',(b.weapon*100).toFixed(0)+'%']);
  if(b.tok)rows.push(['<span style="color:#ffd54a">Hero Token</span>',(b.tok*100).toFixed(0)+'%']);
  rows.push(['Battle supply',(b.cons*100).toFixed(0)+'%']);
  const gm=boxGoldMul(b);rows.push(['Gold ('+fmt(g10(b.gold[0]*gm))+'–'+fmt(g10(b.gold[1]*gm))+')','most common']);rows.push(['Gems ('+b.gems[0]+'–'+b.gems[1]+')','common']);
  openModal('<div class="mtitle">'+b.name+' odds</div><p class="note">Each of the '+b.n+' rewards is rolled separately. Duplicate skins turn into gems. Gold grows as you clear chapters.'+(b.tokG?' <b>Always includes '+b.tokG+' Hero Token'+(b.tokG>1?'s':'')+'.</b>':'')+(b.sure?' Always has a weapon or Hero Token while there are weapons left to win. After 5 Epic-or-better chests in a row with no new weapon, the next one has one.':'')+'</p><div class="odds">'+rows.map(r=>'<div><span>'+r[0]+'</span><b>'+r[1]+'</b></div>').join('')+'</div><button class="btn big" data-m="ok">Close</button>',{center:true,on:(m,b,w)=>closeModal(w)});
}
function loginModal(){
  const st=loginState(),cur=st.ready?st.day:st.day;
  let h='<div class="mtitle">Daily Login</div><p class="note">Come back every day. Miss a day and the streak starts over.</p><div class="logingrid">';
  LOGIN.forEach((r,i)=>{
    const done=st.ready?i<st.day:i<=st.day,today=st.ready&&i===st.day;
    h+='<div class="lday'+(done?' done':'')+(today?' today':'')+(i===6?' big':'')+'"><small>Day '+(i+1)+'</small><div class="lri">'+r.map(it=>itemInfo(it).ic).join('')+'</div><b>'+r.map(it=>it.t==='box'?BOXES[it.id].name.split(' ')[0]:'+'+fmt(it.n)).join(' · ')+'</b>'+(done?'<span class="tick">✓</span>':'')+'</div>';
  });
  h+='</div>'+(st.ready?'<button class="btn big green" data-m="claim">Claim Day '+(st.day+1)+'</button>':'<button class="btn big dis" data-m="ok">Come back tomorrow</button>');
  openModal(h,{center:true,on:(m,b,w)=>{
    if(m==='claim'){const s=loginState();if(!s.ready)return;A.login.streak=(s.cont?A.login.streak:0)+1;A.login.last=dayKey();const got=grant(LOGIN[(A.login.streak-1)%7]);save();closeModal(w);showRewards('Day '+(((A.login.streak-1)%7)+1)+' reward',got);render()}
    else closeModal(w)}});
}
function spinModal(){
  const total=SPIN.reduce((a,s)=>a+s.w,0),R=110,rad=Math.PI/180,pt=(deg,r)=>[R+r*Math.sin(deg*rad),R-r*Math.cos(deg*rad)];
  let paths='',labels='';
  SPIN.forEach((s,i)=>{
    const c=spinCenter(i),h=spinSize(s)/2,[x0,y0]=pt(c-h,R),[x1,y1]=pt(c+h,R);
    paths+='<path d="M'+R+' '+R+' L'+x0+' '+y0+' A'+R+' '+R+' 0 0 1 '+x1+' '+y1+' Z" fill="'+s.c+'" stroke="#1b2236" stroke-width="'+(s.jack?1:2)+'"/>';
    const txt=(t,r,fs,col)=>{const [lx,ly]=pt(c,r);return '<text x="'+lx+'" y="'+ly+'" text-anchor="middle" dominant-baseline="middle" fill="'+col+'" font-size="'+fs+'" font-weight="900" transform="rotate('+c+' '+lx+' '+ly+')">'+t+'</text>'};
    labels+=s.jack?txt('★',R*.86,11,'#8a4a00'):txt(s.a,R*.74,s.a.length>4?13:15,'#fff')+txt(s.b,R*.53,s.b.length>4?9.5:11,'#ffffffdd');
  });
  const free=spinReady();
  const w=openModal((free?'':'<button class="mx" data-m="x">'+ic('close')+'</button>')+'<div class="mtitle">Lucky Spin</div><div class="wheelbox"><div class="pointer"></div><svg viewBox="0 0 220 220" class="wheel" id="wheel"><g>'+paths+labels+'</g><circle cx="110" cy="110" r="16" fill="#ffd54a" stroke="#1b2236" stroke-width="3"/></svg></div>'
   +'<p class="jack">'+ic('star')+'<span>Land on the thin gold slice to win a <b>Legendary Chest</b></span></p>'
   +'<button class="btn big '+(free?'green':'gem')+'" id="spinGo" data-m="go">'+(free?'Spin — free today':'Spin again '+priceTag({gems:20}))+'</button><button class="btn mini oddsb" data-m="odds">Odds</button>',
   {center:true,lock:free,on:(m,b,w)=>{
     if(m==='x'){if(!w._busy)closeModal(w);return}
     if(m==='odds'){openModal('<div class="mtitle">Lucky Spin odds</div><div class="odds">'+SPIN.map(s=>'<div><span>'+(s.jack?'Legendary Chest (gold slice)':s.r.t==='box'?BOXES[s.r.id].name:s.a+' '+s.b)+'</span><b>'+(s.w/total*100).toFixed(1).replace('.0','')+'%</b></div>').join('')+'</div><button class="btn big" data-m="ok">Close</button>',{center:true,on:(m2,b2,w2)=>closeModal(w2)});return}
     if(m!=='go'||w._busy)return;
     const wasFree=spinReady();if(!wasFree&&!pay({gems:20}))return;
     w._busy=true;if(wasFree){A.spinDay=dayKey();save();refreshTop()}
     let r=Math.random()*total,idx=0;for(;idx<SPIN.length;idx++){r-=SPIN[idx].w;if(r<0)break}idx=Math.min(idx,SPIN.length-1);
     const wheel=w.querySelector('#wheel');w._turns=(w._turns||0)+1;
     const room=spinSize(SPIN[idx])/2-2,jit=(Math.random()*2-1)*room;   // land somewhere inside the slice, never on its edge
     const target=w._turns*360*5+(360-spinCenter(idx))-jit;wheel.style.transition='transform 4s cubic-bezier(.12,.7,.1,1)';wheel.style.transform='rotate('+target+'deg)';
     let tick=0;const iv=setInterval(()=>{sfx('hit');if(++tick>26)clearInterval(iv)},150);
     setTimeout(()=>{clearInterval(iv);const got=grant([SPIN[idx].r]);closeModal(w);showRewards(SPIN[idx].jack?'JACKPOT!':'You won!',got,()=>{render()})},4300);
   }});
}
function tutorial(done){
  openModal('<div class="mtitle">How to play</div><ul class="how"><li><b>Defend the tower.</b> Soldiers march in from the north and hack at your gate with swords. They can only enter through the gate.</li><li><b>Your warrior auto-fires.</b> Hold and drag anywhere to aim yourself.</li><li><b>Coins drop from kills.</b> Spend them at the shop stall: new weapons, upgrades, archer towers and cannons.</li><li><b>Tap the + slots</b> on the walls to build defenses: archers or frost towers on the corners, cannons or tesla coils on the walls.</li><li><b>Know your enemy.</b> Slingers throw rocks from range, bombers blow up your gate (shoot them in a crowd!), green shamans heal everyone near them. Kill shamans first.</li><li><b>Call waves early</b> for bonus coins, and chain kills for combo rewards.</li><li><b>Use abilities</b> (right side) when a crowd gathers. Beat the boss on the final wave to clear the chapter and earn stars, gold and gems.</li></ul><button class="btn big green" data-m="ok">Let\'s go</button>',{center:true,on:(m,b,w)=>{closeModal(w);done&&done()}});
}
function profileModal(){
  const s=A.stats,tm=Math.floor(s.time/60);
  openModal('<div class="mtitle">Profile</div><div class="prof"><div class="plv">'+A.level+'</div><div><b>'+A.name+'</b><div class="pbar"><i style="width:'+A.xp/xpNeed(A.level)*100+'%"></i></div><small>'+A.xp+' / '+xpNeed(A.level)+' XP</small></div></div>'
   +'<div class="pstats">'+[['Enemies defeated',s.kills],['Waves survived',s.waves],['Chapters cleared',s.wins],['Brutes defeated',s.bosses],['Chests opened',s.boxes],['Time played',tm+' min']].map(r=>'<div><span>'+r[0]+'</span><b>'+(typeof r[1]==='number'?r[1].toLocaleString():r[1])+'</b></div>').join('')+'</div>'
   +'<div class="setrow"><span>Sound</span><button class="tog'+(A.settings.sound?' on':'')+'" data-m="sound"></button></div><div class="setrow"><span>Vibration</span><button class="tog'+(A.settings.haptics?' on':'')+'" data-m="haptics"></button></div>'
   +'<button class="btn big blue" data-m="how">How to play</button>'
   +'<h4 class="dev">Account</h4><div class="devrow"><button class="btn mini" data-m="copysave">Copy save</button><button class="btn mini" data-m="loadsave">Load save</button><button class="btn mini" data-m="reset">Reset progress</button></div>',
   {center:true,on:(m,b,w)=>{
     if(m==='sound'){A.settings.sound=!A.settings.sound;Game.setMuted(!A.settings.sound);b.classList.toggle('on')}
     else if(m==='haptics'){A.settings.haptics=!A.settings.haptics;b.classList.toggle('on')}
     else if(m==='how'){closeModal(w);tutorial()}
     else if(m==='copysave'){save();const t=JSON.stringify(A),c=navigator.clipboard;(c?c.writeText(t):Promise.reject()).then(()=>b.textContent='Copied!',()=>saveModal(t))}
     else if(m==='loadsave')saveModal('')
     else if(m==='reset'){if(b.dataset.sure){const n=fresh();Object.keys(A).forEach(k=>delete A[k]);Object.assign(A,n);ensureDaily();save();closeModal(w);go('home');setTimeout(startupModals,200)}else{b.dataset.sure=1;b.textContent='Tap again to erase all'}}
     save()}});
}

// a pasted save is only accepted if it looks like one of ours
function parseSave(t){try{const s=JSON.parse(t.trim());return s&&s.v===3&&[s.chapters,s.stats,s.skins,s.weapons].every(o=>o&&typeof o==='object')&&typeof s.gold==='number'?s:null}catch(e){return null}}
// empty text = paste box to load a save; otherwise shows the save to copy by hand
function saveModal(text){
  const w=openModal('<div class="mtitle">'+(text?'Your save':'Load save')+'</div><p class="note">'+(text?'Select all of this and copy it.':'Paste a save here. It replaces the progress on this device.')+'</p><textarea class="savebox" spellcheck="false" autocomplete="off"'+(text?' readonly':'')+'></textarea>'
   +(text?'':'<button class="btn big green" data-m="load">Load</button>')+'<button class="btn big" data-m="x">Close</button>',{center:true,on:(m,b,w)=>{
     if(m==='x'){closeModal(w);return}
     if(m!=='load')return;
     const s=parseSave(w.querySelector('textarea').value);
     if(!s){b.textContent='Not a save. Paste it again';delete b.dataset.sure;return}
     if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tap again to replace (level '+(Number(s.level)||1)+')';return}
     noSave=true;   // or closing the page would write the old progress back over it
     try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){noSave=false;b.textContent='Could not save it';return}
     location.reload();
   }});
  w.querySelector('textarea').value=text;
}

/* ============================ battle results ============================ */
function onBattleEnd(r){
  track('time',0);A.stats.time+=Math.round(r.time||0);
  const ch=CHAPTERS[r.ch-1],items=[];let title,sub='';
  const sk=1+(App.skinBonus().gold||0),gm=goldMul()*sk;   // gold boost × equipped skin's gold bonus
  if(r.quit){items.push({t:'gold',n:Math.round(r.gold*.15*sk)});title='Battle abandoned';sub='Reached wave '+r.wave}
  else if(r.win){
    track('wins',1);const prev=(A.chapters[r.ch]||{}).stars||0;
    A.chapters[r.ch]={stars:Math.max(prev,r.stars)};
    const newStars=Math.max(0,r.stars-prev);
    items.push({t:'gold',n:Math.round(r.gold*.3*sk)+Math.round((120*r.ch+50*r.stars+(prev?0:150*r.ch))*gm)});   // first clear pays a bonus
    if(newStars)items.push({t:'gems',n:newStars*2*r.ch});
    if(!prev)items.push({t:'box',id:r.stars===3?'silver':'wood',n:1});else if(Math.random()<.5)items.push({t:'box',id:'wood',n:1});
    items.push({t:'xp',n:60*r.ch});
    title='Chapter cleared!';sub=ch.name;
    if(r.ch<CHAPTERS.length&&!prev)sub+=' · Chapter '+(r.ch+1)+' unlocked';
    if(r.ch<CHAPTERS.length)A.sel=r.ch+1;   // home screen moves on to the next chapter
  }else{
    items.push({t:'gold',n:Math.round(r.gold*.2*sk)+Math.round(r.wave*5*r.ch*gm)});items.push({t:'xp',n:r.wave*4});title='Tower destroyed';sub='Reached wave '+r.wave+' of '+r.waves;
  }
  const got=grant(items.filter(x=>x.n>0||x.t==='box'));save();
  if(r.quit){Game.toMenu();go('home');showRewards(title+' · '+sub,got);return}
  let h='<div class="mtitle '+(r.win?'win':'lose')+'">'+title+'</div><div class="mtitle2">'+sub+'</div>';
  if(r.win)h+='<div class="bigstars">'+[1,2,3].map(i=>'<i class="st big'+(i<=r.stars?' on pop':'')+'" style="animation-delay:'+(i*.25)+'s"></i>').join('')+'</div>';
  h+='<div class="rstats"><div><span>Enemies</span><b>'+r.kills+'</b></div><div><span>Coins</span><b>'+r.coins+'</b></div><div><span>Time</span><b>'+Math.floor(r.time/60)+':'+String(Math.floor(r.time%60)).padStart(2,'0')+'</b></div></div>';
  h+='<div class="rwrow">'+got.map(rwCard).join('')+'</div>';
  const next=r.win&&r.ch<CHAPTERS.length;
  h+='<div class="btnstack">'+(r.win?(next?'<button class="btn big green" data-m="next">Next chapter</button>':''):'<button class="btn big gem" data-m="revive">Revive · '+priceTag({gems:50})+'</button>')
    +'<button class="btn big '+(r.win&&!next?'green':'blue')+'" data-m="retry">'+(r.win?'Replay':'Try again')+'</button><button class="btn big dis" data-m="home">Home</button></div>';
  const m=openModal(h,{center:true,lock:true,cls:'resm',on:(k,b,w)=>{
    if(k==='revive'){if(pay({gems:50})){closeModal(w);Game.revive()}return}
    closeModal(w);
    if(k==='next'){A.sel=r.ch+1;save();Game.start(r.ch)}
    else if(k==='retry'){Game.start(r.ch-1)}
    else{Game.toMenu();go('home')}
  }});
  setTimeout(()=>sfx(r.win?'clear':'over'),100);
}

/* ============================ boot ============================ */
function startupModals(){
  if(loginState().ready)loginModal();
}
function tick(){
  document.querySelectorAll('.tm').forEach(e=>{const u=+e.dataset.until;e.textContent=hms(u-Date.now());if(u<=Date.now()&&!e._done){e._done=true;if(!Game.battle)render()}});
  if(dirty)save();
  if(Game.battle)return;
  if(A.q.day!==dayKey())render();
}
function init(){
  Game.setMuted(!A.settings.sound);
  document.querySelectorAll('#nav button').forEach(b=>b.addEventListener('click',()=>go(b.dataset.v)));
  $('tProfile').addEventListener('click',()=>{Game.audio();profileModal()});
  $('tGemsBtn').addEventListener('click',()=>{Game.audio();go('store')});
  const vm=location.hash.match(/v=(\w+)/);go(vm?vm[1]:'home');
  setInterval(tick,1000);tick();
  addEventListener('visibilitychange',()=>{if(document.hidden)save();else tick()});
  addEventListener('pagehide',save);
  const DEV=location.port!=='';   // test hooks only on a local dev server, never in the shipped app
  if(DEV&&/selftest/.test(location.hash)){const errs=[],snap=localStorage.getItem(KEY);A.gems=99999;A.gold=50000;const t=(n,f)=>{console.log('ST '+n);try{f()}catch(e){errs.push(n+': '+e.message);console.log('ERR '+n+' '+e.message)}};
    t('login',()=>{loginModal();modals.slice().forEach(m=>{const b=m.querySelector('[data-m=claim]');if(b)b.click()})});
    ['wood','silver','golden','legend','mythic'].forEach(k=>t('box '+k,()=>{ACT.buybox({dataset:{id:k}});modals.slice().forEach(m=>{const o=m.querySelector('[data-m=open]');if(o)o.click()})}));
    t('deal',()=>ACT.deal({dataset:{i:0}}));t('pack',()=>ACT.pack({dataset:{g:20,n:2000}}));t('boost',()=>ACT.boost());t('cons',()=>ACT.buycons({dataset:{k:'head'}}));
    t('free',()=>ACT.free());t('spin',()=>{spinModal();modals[modals.length-1].querySelector('[data-m=go]').click()});
    t('skin',()=>ACT.buyskin({dataset:{id:'golden',c:'gems'}}));t('weapon',()=>ACT.buyw({dataset:{k:'minigun',c:'gems'}}));t('upgrade',()=>{A.gold+=500;heroModal();modals[modals.length-1].querySelector('[data-m=up]').click()});
    t('odds',()=>oddsModal('golden'));t('odds2',()=>oddsModal('legend'));t('token',()=>{const g=A.gold,h=haveLv();A.tokens=1;heroModal();modals[modals.length-1].querySelector('[data-m=tok]').click();if(A.tokens!==0||haveLv()!==h+1||A.gold!==g)throw new Error('token not spent cleanly')});t('coinsKeepTokens',()=>{A.tokens=2;A.gold+=500000;heroModal();modals[modals.length-1].querySelector('[data-m=up]').click();if(A.tokens!==2)throw new Error('buying with coins used a token')});t('profile',()=>profileModal());t('parseSave',()=>{if(!parseSave(JSON.stringify(A))||parseSave('junk')||parseSave('{"v":3}'))throw new Error('save check is wrong')});t('saveBox',()=>saveModal(''));t('tut',()=>tutorial());
    ['hero','quests','store','events','home'].forEach(v=>t('view '+v,()=>go(v)));
    t('battle',()=>{Game.start(0);Game.ff(60*20);Game.cast(0);Game.cast(1);Game.cast(2);Game.ff(60*10)});
    t('end',()=>onBattleEnd({win:true,ch:1,stars:3,wave:8,waves:8,kills:50,coins:300,gold:120,gems:2,crits:5,time:300}));
    t('end2',()=>onBattleEnd({win:false,ch:2,stars:0,wave:3,waves:10,kills:20,coins:100,gold:40,gems:0,crits:1,time:100}));
    document.title='SELFTEST '+(errs.length?errs.join(' | '):'OK')+' gems='+A.gems+' skins='+Object.keys(A.skins).length;
    noSave=true;try{snap===null?localStorage.removeItem(KEY):localStorage.setItem(KEY,snap)}catch(e){}   // the test never keeps its gold/gems
    return}
  if(DEV&&/battle/.test(location.hash)){Game.start(0);if(/ff/.test(location.hash)){Game.P.coins=400;Game.ff(60*13)}}
  else if(!/nm/.test(location.hash))setTimeout(startupModals,350);
}
addEventListener('load',init);
})();
