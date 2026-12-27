{
const Q=new URLSearchParams(location.search),TRY=Q.has('try'),WID=Q.has('widget'),N=window.Native;
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
const now=()=>Date.now(),clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const DAY=864e5,HOUR=36e5,GROW=[0,1,4];// baby from day 0, child from day 1, grown-up from day 4
let mem={};
const get=k=>{try{if(TRY)return mem[k]||'';if(N)return N.get(k)||'';return localStorage.getItem(k)||''}catch(e){return mem[k]||''}};
const put=(k,v)=>{try{if(TRY)mem[k]=v;else if(N)N.set(k,v);else localStorage.setItem(k,v)}catch(e){mem[k]=v}};
const buzz=ms=>{try{if(!TRY&&N)N.buzz(ms)}catch(e){}};
const mailbox=()=>{try{const a=JSON.parse(get('mail')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
let cfg=readConfig(get('config'));
const newPet=(sp,coat,name)=>({sp,coat,name,born:0,warm:0,food:70,joy:70,energy:85,clean:90,bond:0,hat:'none',asleep:false,slip:0,low:0,stage:0,form:'',poops:0,poopAt:0,mom:{},mess:[],cross:0,care:0});
const fresh=()=>({v:2,t:now(),act:0,pets:[newPet(cfg.species,cfg.coat,cfg.petName)],eggs:[cfg.species],coins:10,hats:['none'],rooms:[cfg.room],room:'',st:{streakBest:0,caught:0,baths:0,grown:0,read:0,peek:0,wish:0,spark:0},streak:0,day:'',album:{},letters:[],got:mailbox().map(m=>m.id),inbox:[],want:null,nextWant:0,nextNote:0,seen:[],best:0,finds:{},trip:0,find:''});
// Saves only ever gain fields, so an update can never lose her pets.
function load(){const f=fresh();f.got=[];let o=0;const raw=get('save'),read=t=>{try{const q=JSON.parse(t);return q&&(q.v===1||Array.isArray(q.pets)&&q.pets.length&&q.pets.every(p=>p&&p.sp))?q:0}catch(e){return 0}};
 if(raw){o=read(raw);if(o){if(!WID&&get('good')!==raw)put('good',raw)}else{put('bad',raw);o=read(get('good'))}}o=o||{};
 if(o.v===1){const p=newPet(cfg.species,cfg.coat,cfg.petName);for(const k of['born','warm','food','joy','energy','clean','bond','hat','asleep'])if(k in o)p[k]=o[k];if(o.grown){p.stage=2;p.form='sunny'}return{...f,t:o.t||now(),pets:[p],hats:['none',o.hat].filter((x,i,a)=>x&&a.indexOf(x)===i),seen:o.seen||[],best:o.best||0,nextNote:o.nextNote||0}}
 const s={...f,...o,st:{...f.st,...o.st}};s.pets=(s.pets||[]).map(p=>({...newPet(p.sp,p.coat,p.name),...p}));if(!s.pets.length)s.pets=f.pets;if(!s.pets[s.act])s.act=0;return s}
let S=load();const A=()=>S.pets[S.act];
if(TRY){Object.assign(A(),{born:now()-2*DAY,stage:1,bond:20,food:55,clean:80});Object.assign(S,{coins:60,nextNote:now()+9e9,nextWant:now()+12000,day:'x'})}
let dry=false;const save=()=>{if(away||dry)return;S.t=now();put('save',JSON.stringify(S))};
// ---- layout
// UP: upright on the front screen. Same game, same save, another room layout. away: the other screen has the pet, so this one must not write the save.
let W,H,s,VW,VH,L,R,floorY,win=null,UP=false,F=1,away=false,SP={};
// Game logic keeps its old units. For detailed pets, only the drawing uses a finer grid: hd is on, KX = fine pixels per unit, HW x HH the fine canvas.
let hd=false,KX=1,HW,HH,HL,HR,DY=0,act=null,eatD=15,GY=0;const K=v=>Math.round(v*KX);
let wide=[300,149];// the home screen widget's picture, in fine pixels
function layout(){const d=WID?1:devicePixelRatio||1;W=WID?wide[0]:innerWidth*d;H=WID?wide[1]:innerHeight*d;if(!W||!H)return;const cs=cv.style;UP=!WID&&H>W*1.2;document.body.classList.toggle('up',UP);document.querySelectorAll('.lens').forEach(e=>e.remove());if(UP)return layUp(d,cs);s=WID?149/98:TRY?H/98:Math.max(1,Math.round(H/98));VW=Math.ceil(W/s);VH=Math.ceil(H/s);
 const cut=WID?0:+Q.get('cut')||W*.303;L=Math.ceil(cut/s)+3;R=VW-6;floorY=VH-40;hd=isHD(A().sp);const f=WID?1:TRY?H/149:Math.max(1,Math.round(H/149));KX=hd?s/f:1;HW=Math.ceil(W/f);HH=Math.ceil(H/f);eatD=hd?20:15;
 cv.width=hd?HW:VW;cv.height=hd?HH:VH;cv.style.width=(hd?HW*f:VW*s)/d+'px';cv.style.height=(hd?HH*f:VH*s)/d+'px';HL=Math.ceil(cut/f)+2;HR=HW-3;DY=K(VH-27)-109;reset0();F=f;document.documentElement.style.setProperty('--f',f/d+'px');
 document.documentElement.style.setProperty('--u',s/d+'px');document.documentElement.style.setProperty('--l',L);g.imageSmoothingEnabled=false;bgKey='';P.x=P.tx=(L+R)/2;P.y=GY=VH-27;const wx=HW-105;
 SP={fy:84+DY,win:[wx,0],clk:[HL+3,2],shelf:[HL+38,46],tree:[HW-48,DY],pole:[HL,54+DY],rug:[Math.round((HL+HR)/2)-54,97+DY],yarn:[HL+1,100+DY],bowl:[HW-52,97+DY],
  m:{pot:[HL+36,80+DY],yarn:[HL+4,98+DY],bowl:[HW-66,95+DY],curt:[wx,0],pole:[HL,54+DY],wall:[wx+24,62],fluff:[HW-88,86+DY],tp:[Math.round((HL+HR)/2)-52,100+DY]}};
 if(TRY)for(const[x,y,r]of[[145,143,133],[141,444,134]]){const e=document.createElement('div');e.className='lens';const k=innerWidth/976;e.style.cssText=`left:${(x-r)*k}px;top:${(y-r)*k}px;width:${2*r*k}px;height:${2*r*k}px`;document.body.append(e)}}
function reset0(){act=null;mo=null;fly=null;stopSquish()}
function layUp(d,cs){hd=isHD(A().sp);const f=Math.max(1,Math.floor(Math.min(W/132,H/258)));HW=Math.ceil(W/f);HH=Math.ceil(H/f);KX=hd?1.5:1;s=hd?1.5*f:Math.round(1.5*f);VW=W/s;VH=H/s;if(!hd){VW=Math.ceil(VW);VH=Math.ceil(VH)}
 F=f;L=2;R=VW-2;floorY=Math.round(VH-(hd?63:46));eatD=hd?20:15;HL=3;HR=HW-3;DY=0;cv.width=hd?HW:VW;cv.height=hd?HH:VH;cs.width=(hd?HW*f:VW*s)/d+'px';cs.height=(hd?HH*f:VH*s)/d+'px';reset0();
 const r=document.documentElement.style,b=HH-295,t=Math.max(0,Math.round(b*.35)),mx=HW-136>>1;r.setProperty('--u',1.5*f/d+'px');r.setProperty('--f',f/d+'px');r.setProperty('--l',4);r.setProperty('--pill',`url(${pill(15,'#fff6e6').toDataURL()})`);r.setProperty('--pillon',`url(${pill(15,'#ffc4cf').toDataURL()})`);r.setProperty('--panel',`url(${pill(15,'#fffaf0').toDataURL()})`);
 g.imageSmoothingEnabled=false;bgKey='';GY=(hd?HH-48:VH*1.5-54)/1.5;P.x=P.tx=(L+R)/2;P.y=GY;
 SP={fy:200+b,win:[HW-75,49+t],clk:[2,51+t],shelf:[31,117+t],pic:[6,115+t],tree:[HW-53,122+b],pole:[4,162+b],rug:[14+mx,234+b],yarn:[5,240+b],bowl:[HW-34,228+b],mouse:[40+mx,251+b],
  m:{pot:[34,196+b],yarn:[6,236+b],bowl:[HW-50,225+b],curt:[HW-75,49+t],pole:[4,162+b],wall:[46+mx,152+b],fluff:[HW-66,211+b],tp:[22+mx,244+b]}};topBar()}
// A rounded pixel box with an ink edge and a soft shadow, stretched by CSS as a border image
function pill(n,c){const e=document.createElement('canvas');e.width=n;e.height=n+2;const t=e.getContext('2d'),box=(x,y,w,h,q)=>{t.fillStyle=q;for(let j=0;j<h;j++){const k=[3,2,1][Math.min(j,h-1-j)]||0;t.fillRect(x+k,y+j,w-k*2,1)}};box(0,2,n,n,'rgba(74,43,51,.28)');box(0,0,n,n,'#4a2b33');box(1,1,n-2,n-2,c);return e}
const P={x:0,tx:0,y:0,hop:0,face:'idle',until:0,flip:1};
let mode='home',parts=[],food=null,letter=null,game=null,peek=null,bgKey='',bg=document.createElement('canvas'),rub=0,lastRub=0,cuddle=0,down=null,idleAt=now()+3000,bathT=0,touchAt=now(),glow=0,burst=0,fr=0;
// ---- speech, one line at a time
let sayQ=[],sayT=0;
const say=(t,ms=2400)=>{if(sayQ.length<4)sayQ.push([t,ms]);if(sayT-now()>1100)sayT=now()+1100};
function talk(){if(now()<sayT)return;if(sq){$('say').style.opacity=0;return}const n=sayQ.shift(),e=$('say');if(UP&&n)e.style.bottom=(116+(hd?K(GY-P.y):0))*F/(devicePixelRatio||1)+'px';if(n){e.firstChild.textContent=n[0];e.style.opacity=1;sayT=now()+n[1]}else e.style.opacity=0}
const face=(f,ms)=>{P.face=f;P.until=now()+ms};
const add=(k,x,y,vx,vy,life,c)=>{if(parts.length<160)parts.push({k,x,y,vx,vy,life,c})};
const hearts=(n,x=P.x,y=P.y-34)=>{for(let i=0;i<n;i++)add('mini',x+rnd(-10,10),y+rnd(-4,8),rnd(-.2,.2),rnd(-.9,-.4),26)};
const confetti=n=>{for(let i=0;i<n;i++)add('dot',rnd(L,R),rnd(-20,0),rnd(-.4,.4),rnd(.8,1.8),80,['#f0506a','#ffd45e','#8fd3f5','#5fb865','#fff'][i%5])};
const boom=c=>{burst=9;for(let i=0;i<34;i++){const a=i/34*6.283,v=rnd(.8,2.6);add(i%3?'dot':'spark',P.x,P.y-16,Math.cos(a)*v,Math.sin(a)*v,rnd(16,34),c[i%c.length])}};
const earn=n=>{S.coins+=n;for(let i=0;i<Math.min(6,Math.ceil(n/3));i++)add('coin',P.x+rnd(-12,12),P.y-34,rnd(-.3,.3),rnd(-1,-.5),24)};
const bond=n=>{A().bond+=n};
// ---- time passing. Nothing can die. Neglect only decides which kind of grown-up she gets.
const NEEDS=['food','joy','clean','energy'];
function pass(h){const a=A();if(!a.born||h<=0)return;h=Math.min(h,72);const off=h>.3;let t=now()-h*HOUR,slips=0;
 while(h>1e-9){const d=Math.min(h,.5),hr=new Date(t).getHours(),night=hr>=23||hr<8,zz=a.asleep||off&&night,k=zz?.25:1;
  if(a.poopAt&&t>=a.poopAt){a.poops=Math.min(3,a.poops+1);a.poopAt=0}
  a.food=clamp(a.food-6*d*k,5);a.joy=clamp(a.joy-5*d*k,5);a.clean=clamp(a.clean-3*d*k*(1+a.poops*.4),5);a.energy=clamp(a.energy+(zz?14:-4)*d,5);
  if(a.asleep&&a.energy>=100&&!night){a.asleep=false;if(!off){say('Good morning!');face('happy',1500);bar()}}
  if(!zz&&NEEDS.some(n=>a[n]<20)){a.low+=d;if(a.low>=3&&slips<2){a.low=0;slips++;if(a.stage<2)a.slip++}}else a.low=Math.max(0,a.low-d);
  h-=d;t+=d*HOUR}}
const dayKey=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function daysTogether(){const m=/^(\d+)-(\d+)-(\d+)$/.exec(cfg.since);if(!m)return null;const a=new Date(+m[1],m[2]-1,+m[3]),t=new Date();t.setHours(0,0,0,0);const n=Math.round((t-a)/DAY);return n>=0?{n,anniv:n>0&&a.getDate()===t.getDate()&&a.getMonth()===t.getMonth(),y:t.getFullYear()-a.getFullYear()}:null}
function daily(){if(!A().born||S.day===dayKey())return;S.streak=S.day===dayKey(-1)?S.streak+1:1;S.day=dayKey();S.st.streakBest=Math.max(S.st.streakBest,S.streak);const c=10+Math.min(S.streak,7)*2;earn(c);say('Day '+S.streak+': +'+c+' coins');
 const d=daysTogether();if(d&&d.anniv&&S.anniv!==d.y+cfg.since){S.anniv=d.y+cfg.since;say(d.y+(d.y>1?' years':' year')+' together!',6000);confetti(60);face('happy',5000)}}
function grow(){const a=A();if(!a.born||a.cross>0)return;const age=(now()-a.born)/DAY,st=age>=GROW[2]?2:age>=GROW[1]?1:0;if(st<=a.stage)return;a.stage=st;if(isHD(a.sp)&&st<2){save();return}glow=50;buzz(60);
 if(st===2){a.form=a.slip<=2?'sparkle':a.slip<=5?'sunny':'rascal';S.album[a.sp+':'+a.form]=now();S.st.grown++;if(a.form==='sparkle')S.st.spark++;earn(25);say(a.name+(isHD(a.sp)?' has a style now!':' grew up!'),3000);say('A '+(isHD(a.sp)?MOOD[a.form]+' kitten':FORMS[a.form]+' '+SPECIES[a.sp])+'!',4000);if(old())say('Pick a new egg in the book',4000)}
 else say(a.name+' is growing!',3000);checkEggs();save()}
// Pets in the old drawing style stay out of sight until they are redrawn, unless this save already has one.
const old=()=>!isHD(cfg.species)||S.pets.some(p=>!isHD(p.sp));
function checkEggs(){if(!old())return;for(const sp of STARTERS){const q=eggGoal(sp,cfg.species);if(!S.eggs.includes(sp)&&q&&S.st[q.k]>=q.n){S.eggs.push(sp);say('New egg: '+SPECIES[sp]+'!',3500);confetti(30);buzz(40)}}}
let back=0;// until when she counts as just returned
function hello(){const gone=(now()-S.t)/HOUR;pass(gone);daily();grow();checkEggs();petMail();const a=A(),was=a.mess.length;trouble();
 if(a.born&&a.mess.length>was){say(cfg.her?cfg.her+'. You were gone so long.':'You were gone so long.',3200);say('Look what I did.',3200)}
 else if(a.cross>0){}
 else if(a.born&&!a.asleep&&isHD(a.sp)&&(S.find||gone>3&&now()-S.trip>20*HOUR)&&!letter)comeHome();
 else if(a.born&&!a.asleep&&gone>2){say(cfg.her?'Hi '+cfg.her+'!':'You are back!');face('happy',2500);P.hop=8;hearts(6);if(hd){squishAt=now()+3000;back=now()+15000}}save();bgKey='';bar()}
// ---- wishes
function wish(){const a=A();S.want={k:pick(['snack','snack','catch','peek','bath','cuddle']),until:now()+3*HOUR};if(S.want.k==='snack')S.want.f=pick(FOODS);if(S.want.k==='bath')a.clean=Math.min(a.clean,75);cuddle=0;P.hop=5;buzz(15)}
const wishIcon=()=>({snack:S.want.f,catch:'star',peek:'star',bath:'bubble',cuddle:'heart'})[S.want.k];
function granted(k,f){if(!S.want||S.want.k!==k||f&&S.want.f!==f)return;S.want=null;S.nextWant=now()+rnd(1.5,3.5)*HOUR;S.st.wish++;earn(8);bond(4);hearts(8);say('Wish granted! +8');checkEggs()}
// ---- buttons
const icon=n=>{if(hd&&(HDS[n]||n==='book')){const q=hdImg(n==='book'?'al_btn':n),c=document.createElement('canvas');c.width=q.w;c.height=q.h;c.getContext('2d').drawImage(q.c,0,0);c.style.cssText=`width:calc(var(--f)*${q.w});height:calc(var(--f)*${q.h})`;return c}const c=document.createElement('canvas');c.width=c.height=10;art(c.getContext('2d'),n,0,0);return c};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const btn=(x,f,label)=>{const b=el('button');b.append(typeof x==='string'?el('b','',x):x);if(label)b.setAttribute('aria-label',label);b.onclick=()=>{touched();buzz(12);f()};return b};
const BTN=[['food',()=>cfg.fav,()=>tray('food'),'Feed'],['joy',()=>'star',()=>tray('play'),'Play'],['clean',()=>'bubble',()=>bath(),'Wash'],['energy',()=>'moon',()=>sleep(),'Sleep'],['book',()=>'book',()=>menu('eggs'),'Book']];
// On the back the buttons would cover the cat's feet, so they go away until she touches the screen.
const shy=()=>!UP&&hd&&mode==='home'&&now()-touchAt>8000;
function touched(){touchAt=now();const a=A();if(a.born)a.care=touchAt}
function bar(){topBar();const e=$('bar'),a=A();e.textContent='';e.hidden=away||!a.born||!!sq||shy()||mode!=='home'&&mode!=='bath';if(!a.born)return;for(const[k,ic,fn,lb]of BTN){const b=btn(icon(ic()),fn,lb),i=el('i');if(k!=='book'){i.style.height=a[k]+'%';if(a[k]<30)b.className='low'}else i.style.height=0;if(k==='clean'&&mode==='bath'||k==='energy'&&a.asleep)b.className='on';b.prepend(i);e.append(b)}}
const zzz=()=>{if(A().asleep){say('Shh... sleeping');return true}};
const stir=()=>{back=0;act=null;if(mo&&mo.k==='peep')peepOut(0);else mo=null};
function tray(kind){if(zzz())return;stir();if(kind==='play'&&sulk())return;mode='tray';$('bar').hidden=true;const e=$('tray');e.hidden=false;e.textContent='';touchAt=now();
 if(kind==='food')for(const f of FOODS)e.append(btn(icon(f),()=>{home();if(A().food>=98){say('So full!');face('happy',1200);return}food={k:f,x:clamp(P.x+(P.x>(L+R)/2?-28:28),L+(hd?16:8),R-(hd?14:8)),y:UP?P.y-85:-10,bites:0,n:0}},f));
 if(kind==='play'){e.append(btn('Catch',startGame),hd?btn('Peekaboo',startHide):btn('Which way',startPeek))}}
function home(){mode='home';$('tray').hidden=$('menu').hidden=true;$('note').style.display='none';bar()}
function sleep(){const a=A();stir();food=null;if(a.asleep){a.asleep=false;say('Good morning!');face('happy',1500)}else{a.asleep=true;mode='home';P.tx=P.x;say('Night night...')}save();bar()}
function bath(){if(zzz())return;stir();if(mode==='bath'){home();return}if(A().clean>=99){say('Already clean!');return}mode='bath';bathT=now()+20000;say('Rub to wash!');bar()}
const tired=()=>{if(A().energy<12){home();say('Too sleepy to play');face('sad',1500);return true}};
const played=(n)=>{const a=A();a.joy=clamp(a.joy+12+n*2);a.energy=clamp(a.energy-8,5);a.food=clamp(a.food-3,5);bond(3)};
function startGame(){if(tired())return;stir();home();mode='game';bar();game={end:now()+20000,score:0,items:[],next:0};say('Drag to catch hearts!',1600);P.y=GY}
function endGame(){const n=game.score,best=n>S.best,c=Math.floor(n/2);S.best=Math.max(S.best,n);S.st.caught+=n;game=null;home();played(n);if(c)earn(c);say(best&&n?'New record: '+n+'! +'+c:n+' hearts! +'+c+' coins',3000);face('happy',2000);granted('catch');checkEggs();save()}
function startPeek(){if(tired())return;home();mode='peek';peek={n:0,win:0,wait:0};P.tx=(L+R)/2;const e=$('tray');bar();e.hidden=false;e.textContent='';e.append(btn('<',()=>guess(-1),'Left'),btn('>',()=>guess(1),'Right'));say('Which way will I hop?',1800)}
function guess(d){if(!peek||peek.wait)return;const w=Math.random()<.5?-1:1,ok=w===d;P.tx=(L+R)/2+w*26;P.hop=8;peek.wait=now()+1100;peek.n++;if(ok){peek.win++;S.st.peek++;face('happy',900);hearts(3);buzz(15)}else face('sad',900);sayQ=[];sayT=0;say(ok?'Yes!':'Other way!',800)}
function endPeek(){const w=peek.win;peek=null;home();played(w);if(w)earn(w*3);say(w+' of 5! +'+w*3+' coins',2800);face(w>2?'happy':'idle',1500);granted('peek');checkEggs();save()}
// ---- the book
const petCv=(o,dark)=>{if(isHD(o.species)){const c=hdThumb(o);if(dark){const t=c.getContext('2d');t.globalCompositeOperation='source-in';t.fillStyle='#c9a9b8';t.fillRect(0,0,76,76)}return c}const c=el('canvas');c.width=c.height=48;const t=c.getContext('2d');t.drawImage(petSprite({face:'idle',step:0,hat:'none',size:2,...o}),0,0);if(dark){t.globalCompositeOperation='source-in';t.fillStyle='#c9a9b8';t.fillRect(0,0,48,48)}return c};
const eggCv=(sp,dark)=>{if(isHD(sp)){const c=hdEggThumb();if(dark){const t=c.getContext('2d');t.globalCompositeOperation='source-in';t.fillStyle='#c9a9b8';t.fillRect(0,0,56,56)}return c}const c=el('canvas');c.width=c.height=48;const t=c.getContext('2d');drawEgg(t,24,40,sp,0);if(dark){t.globalCompositeOperation='source-in';t.fillStyle='#c9a9b8';t.fillRect(0,0,48,48)}return c};
let page={};
function menu(tab){$('menu').className='';sayQ=[];sayT=0;$('say').style.opacity=0;mode='menu';$('bar').hidden=$('tray').hidden=true;const m=$('menu');m.hidden=false;m.textContent='';touchAt=now();
 const h=el('div','tabs');if(tab==='eggs'&&!old())tab='moments';
 for(const[k,i,l]of[...(isHD(A().sp)?[['moments','star','Moments']]:[]),...(old()?[['eggs','egg','Eggs'],['album','book','Album']]:[]),['shop','bag','Shop'],['mail','mail','Letters'],['stats','bars','Care']]){const b=btn(icon(i),()=>menu(k),l);if(k===tab)b.className='on';h.append(b)}h.append(btn('X',home,'Close'));m.append(h);topBar();
 const body=el('div','cards'),foot=el('div','foot');let cards=[],hint='';
 if(tab==='moments'){const m=A().mom,n=Object.keys(m).length;hint=n===12?'All 12 moments found!':n+' of 12 moments seen';cards=Object.keys(MOM).map(k=>({c:momCv(k,!m[k]),t:m[k]?MOM[k][0]:'???',f:()=>m[k]?photo(k):MOM[k][1]}));
  for(const k of Object.keys(S.finds))cards.push({c:findCv(k),t:'x'+S.finds[k],f:()=>'A little find: '+FINDS[k]})}
 if(tab==='eggs'){hint=S.eggs.length+' of '+Object.keys(SPECIES).length+' eggs found';cards=Object.keys(SPECIES).map(sp=>{const own=S.eggs.includes(sp),q=eggGoal(sp,cfg.species);return{c:eggCv(sp,!own),t:own?SPECIES[sp]:q?Math.min(S.st[q.k],q.n)+'/'+q.n:'???',f:()=>{if(!own)return q?q.t:'A secret egg. Someone has to give it to you';if(A().stage<2)return A().born?'Raise '+A().name+' to grown-up first':'Hatch this egg first';hatchNew(sp)}}})}
 if(tab==='album'){const all=[];S.pets.forEach((p,i)=>{if(p.born)all.push({c:petCv({species:p.sp,coat:p.coat,size:p.stage,form:p.form,hat:p.hat}),t:p.name,on:i===S.act,f:()=>{if(i===S.act)return p.name+' is with you now';if(A().born&&A().stage<2)return 'Raise '+A().name+' to grown-up first';visit(i)}})});
  for(const sp of Object.keys(SPECIES))for(const f in FORMS)if(!S.album[sp+':'+f])all.push({c:petCv({species:sp,coat:'cream',form:f},1),t:'???',f:()=>S.eggs.includes(sp)?FORMS[f]+' '+SPECIES[sp]+': '+{sparkle:'care very well',sunny:'care well',rascal:'let it run wild'}[f]:'Find this egg first'});
  hint=Object.keys(S.album).length+' of '+Object.keys(SPECIES).length*3+' grown-ups met';cards=all}
 if(tab==='shop'){hint=S.coins+' coins';cards=[...HATS.filter(k=>hd||!SUITS[k]).map(k=>({own:S.hats.includes(k),on:A().hat===k,c:petCv({species:A().sp,coat:A().coat,size:A().stage,form:A().form,hat:k}),n:HATNAME[k],p:PRICE[k],buy:()=>S.hats.push(k),use:()=>{A().hat=k}})),
   ...Object.keys(ROOMS).map(k=>({own:S.rooms.includes(k),on:(A().room||S.room||cfg.room)===k,c:(()=>{const c=el('canvas');c.width=c.height=48;const t=c.getContext('2d'),q=ROOMS[k];t.fillStyle=q[0];t.fillRect(8,8,32,20);t.fillStyle=q[2];t.fillRect(8,28,32,12);t.fillStyle=q[4];t.fillRect(26,11,10,11);t.fillStyle='#fff';t.fillRect(28,13,6,7);return c})(),n:k[0].toUpperCase()+k.slice(1)+' room',p:PRICE.room,buy:()=>S.rooms.push(k),use:()=>{A().room=S.room=k;bgKey=''}}))].map(o=>({c:o.c,on:o.on,t:o.own?(o.on?'On':'Use'):o.p+' c',f:()=>{if(o.own){o.use();save();menu('shop');return}if(S.coins<o.p)return o.n+' costs '+o.p+'. You have '+S.coins;if(page.ask!==o.n){page.ask=o.n;return 'Tap again to buy '+o.n}page.ask='';S.coins-=o.p;o.buy();o.use();buzz(30);save();menu('shop')}}))}
 if(tab==='mail'){const l=S.letters;body.className='one';const i=page.mail=clamp(page.mail||0,0,Math.max(0,l.length-1));body.append(el('p','',l.length?l[i].text:'No letters yet'));if(l.length)body.append(el('small','',(l[i].from?'love, '+l[i].from+', ':'')+new Date(l[i].t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})));foot.append(btn('<',()=>{page.mail=i-1;menu('mail')},'Newer'),el('span','',l.length?(i+1)+' of '+l.length:''),btn('>',()=>{page.mail=i+1;menu('mail')},'Older'))}
 if(tab==='stats'){const a=A();body.className='one';body.append(el('p','',a.name+' the '+(a.form?(isHD(a.sp)?MOOD[a.form]:FORMS[a.form])+' ':'')+(isHD(a.sp)?'black kitten':SPECIES[a.sp])));const care=a.slip<=2?'Excellent':a.slip<=5?'Good':'Wild';for(const x of['Age: '+Math.floor((now()-a.born)/DAY)+' days'+(a.stage<2&&!isHD(a.sp)?', grows up on day '+GROW[2]:''),'Care: '+care,'Love: '+Math.floor(a.bond),'Coins: '+S.coins+'   Streak: '+S.streak])body.append(el('small','',x))}
 if(cards.length){const n=UP?9:3,max=Math.ceil(cards.length/n)-1,i=page[tab]=clamp(page[tab]||0,0,max),sp=el('span','',hint);for(const c of cards.slice(i*n,i*n+n)){const b=btn(c.c,()=>{const r=c.f();if(typeof r==='string')sp.textContent=r});b.append(el('b','',c.t));if(c.on)b.className='on';body.append(b)}
  foot.append(btn('<',()=>{page[tab]=i?i-1:max;menu(tab)},'Back'),sp,btn('>',()=>{page[tab]=i<max?i+1:0;menu(tab)},'Next'))}
 m.append(body);if(foot.childNodes.length)m.append(foot)}
function leave(){const a=A();a.poops=0;a.poopAt=0;a.asleep=false;food=null;S.want=null;S.nextWant=now()+HOUR;parts=[]}
function hatchNew(sp){leave();const used=S.pets.map(p=>p.name),free=NAMES.filter(n=>!used.includes(n));S.pets.push(newPet(sp,pick(Object.keys(COATS)),free.length?pick(free):pick(NAMES)+' '+S.pets.length));S.act=S.pets.length-1;P.x=P.tx=(L+R)/2;home();save();say('Rub the egg to warm it',3500)}
function visit(i){leave();if(!A().born){S.pets.splice(S.act,1);if(i>S.act)i--}S.act=i;const a=A();for(const k of NEEDS)a[k]=Math.max(a[k],65);home();P.hop=8;hearts(8);face('happy',2000);say(a.name+' is back!');save()}
// ---- letters, gifts and updates
function petMail(){const t0=cfg.link?cfg.link.t0:0;let n=0;for(const m of mailbox())if(m&&m.id&&!S.got.includes(m.id)&&!(m.at>now())){S.got.push(m.id);if((m.t||0)>=t0){S.inbox.push(m);n++}}if(S.got.length>300)S.got=S.got.slice(-200);if(n)save()}
function deliver(){const a=A();if(letter||sq||mo||mode!=='home'||!a.born||away)return;const put=(k,v)=>{letter={k,v,x:P.x>(L+R)/2?L+14:R-24,y:P.y-5};P.hop=6;buzz(25)};
 if(S.inbox.length){const m=S.inbox[0];put(m.k==='note'?'letter':'gift',m);say(m.k==='note'?'You have mail!':'A present!');if(hd&&!a.asleep&&!(a.cross>0))moment('wave');return}
 if(!TRY&&N&&N.update){let u='';try{u=N.update()}catch(e){}if(u){try{u=JSON.parse(u)}catch(e){u=0}if(u&&S.skip!==u.build+dayKey()){put('parcel',u);say('A parcel! An update');return}}}
 if(cfg.notes.length&&now()>S.nextNote){let left=cfg.notes.filter(x=>!S.seen.includes(x));if(!left.length){S.seen=[];left=cfg.notes}const t=S.seen.length||S.first?pick(left):left[0];S.first=1;S.seen.push(t);S.nextNote=now()+cfg.every*HOUR;S.inbox.push({id:'',k:'note',text:t,from:cfg.from,t:now()});save()}}
function card(text,small,btns){const e=$('note');e.textContent='';e.append(el('p','',text));if(small)e.append(el('small','',small));e.style.fontSize=text.length>150?'calc(var(--u)*5.5)':text.length>80?'calc(var(--u)*6.5)':'';e.style.display='flex';sayQ=[];sayT=0;$('say').style.opacity=0;mode='note';$('bar').hidden=true;e.onclick=btns?null:()=>{home();hearts(8);face('happy',1600)};if(btns){const d=el('div','foot');for(const[t,f]of btns)d.append(btn(t,f));e.append(d)}}
function openLetter(){const{k,v}=letter;letter=null;buzz(30);if(mo&&mo.k==='wave')mo=null;
 if(k==='find'){S.find='';squishAt=now()+3400;back=now()+15000;S.finds[v]=(S.finds[v]||0)+1;earn(5);hearts(4);say('For you: '+FINDS[v]+'! +5',3000);seen('find');save();return}
 if(k==='parcel'){card('Update ready!',(v.news||'New things for your pet').slice(0,120),[['Later',()=>{S.skip=v.build+dayKey();save();home()}],['Install',()=>{save();card('Installing...','Your pets are safe');try{N.install()}catch(e){home()}}]]);return}
 S.inbox.shift();
 if(v.k==='egg'&&SPECIES[v.sp]){const nw=!S.eggs.includes(v.sp);if(nw)S.eggs.push(v.sp);else S.coins+=50;confetti(50);card(nw?'A '+SPECIES[v.sp]+' egg!':'50 coins!',(v.text||(nw?'Find it in the book':'You already had this egg'))+(v.from?' - '+v.from:''))}
 else if(v.k==='hat'&&HATNAME[v.hat]){const nw=!S.hats.includes(v.hat);if(nw)S.hats.push(v.hat);else S.coins+=30;if(hd||!SUITS[v.hat])A().hat=v.hat;confetti(50);card(HATNAME[v.hat]+'!',(v.text||(nw?'It fits!':'You already had it: +30 coins'))+(v.from?' - '+v.from:''))}
 else if(v.k==='coins'){S.coins+=clamp(v.n|0,0,999);confetti(20);card(clamp(v.n|0,0,999)+' coins!',(v.text||'A little present')+(v.from?' - '+v.from:''))}
 else{S.letters.unshift({text:String(v.text||''),from:v.from||'',t:v.t||now()});S.letters=S.letters.slice(0,60);S.st.read++;page.mail=0;A().joy=clamp(A().joy+10);bond(3);card(String(v.text||''),v.from?'love, '+v.from:'with love')}
 checkEggs();save()}
// ---- touch. Everything important is a single tap or a rub, because HyperOS uses double tap itself
const pos=e=>{const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;return{x:(e.clientX-r.left)*d/s,y:(e.clientY-r.top)*d/s}};
const onPet=p=>Math.abs(p.x-P.x)<17&&p.y>P.y-42&&p.y<P.y+6,poopX=i=>[L+24,R-32,(L+R)/2+8][i],fx=p=>p.x*KX,fy=p=>p.y*KX,inBox=(p,[x,y],w,h)=>fx(p)>=x&&fx(p)<x+w&&fy(p)>=y&&fy(p)<y+h;
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}const hid=$('bar').hidden;touched();if(sq||away)return;if(hid&&mode==='home')bar();down={...pos(e),d:0,floor:0};if(mode==='hide'){hideTap(down);down=null;return}if(held()&&mode==='home'&&onPet(down)){down=null;openLetter();return}if(mo&&mo.k==='peep'){if(inBox(down,[SP.tree[0]-4,SP.tree[1]+20],50,50))peepOut(1);down=null;return}if(mo&&(mo.k==='melt'||mo.k==='wave')&&onPet(down))mo=null;if(act)act=null;if(mode==='tray'||mode==='menu')home();else if(letter&&!held()&&mode==='home'&&Math.abs(down.x-letter.x)<14&&Math.abs(down.y-letter.y)<13){down=null;openLetter()}};
cv.onpointermove=e=>{if(!down)return;touched();const p=pos(e),d=Math.hypot(p.x-down.x,p.y-down.y),a=A();down.d+=d;down.x=p.x;down.y=p.y;
 if(mode==='game'){P.tx=clamp(p.x,L+10,R-10);return}
 if(!a.born){if(mode==='home'&&Math.abs(p.x-P.x)<22){a.warm+=d*.12;rub+=d;if(rub>25){rub=0;hearts(1);buzz(10)}if(a.warm>=100)hatch()}return}
 if(hd&&mode==='home'&&!a.asleep&&!food&&!(a.cross>0)&&!letter&&p.y>GY-14&&(mo?mo.k==='aim':!act&&!onPet(p))){if(d<9)down.floor+=d;if(!mo&&down.floor>15)moment('aim');if(mo){mo.x=p.x;P.flip=p.x>P.x?1:-1}return}
 if(!onPet(p)||mode!=='home'&&mode!=='bath'||mo)return;rub+=d;lastRub=now();
 if(mode==='bath'){a.clean=clamp(a.clean+d*.22);if(Math.random()<.5)add('bub',p.x+rnd(-5,5),p.y+rnd(-4,4),rnd(-.2,.2),rnd(-.5,-.1),30);if(a.clean>=100){S.st.baths++;home();say('Squeaky clean!');face('happy',1800);bond(3);hearts(6);granted('bath');checkEggs();save();if(hd)setTimeout(()=>{if(mode==='home'&&!A().asleep&&!sq&&!letter)moment('zoom')},1500)}return}
 if(a.asleep)return;if(a.cross>0){soothe(d*.3);return}face('happy',500);if(hd&&(belly=t0rub(belly,d))>230){belly=0;moment('laugh');return}if(rub>30){rub=0;hearts(2);a.joy=clamp(a.joy+1.5);bond(.5);buzz(8);if(S.want&&S.want.k==='cuddle'&&++cuddle>=5)granted('cuddle')}};
cv.onpointerup=cv.onpointercancel=e=>{if(!down)return;const t=down.d<4&&e.type==='pointerup',p=down,a=A();down=null;if(mo&&mo.k==='aim'){mo.go=1;return}if(!t||mode!=='home')return;
 if(!a.born){say('Rub the egg to warm it');P.hop=2;return}
 for(let i=0;i<a.poops;i++)if(Math.abs(p.x-poopX(i))<9&&Math.abs(p.y-(P.y+1))<10&&!(onPet(p)&&Math.abs(P.x-poopX(i))<4)){a.poops--;earn(1);buzz(15);say('All tidy!',1200);for(let j=0;j<5;j++)add('bub',poopX(i)+rnd(-5,5),P.y,rnd(-.3,.3),rnd(-.6,-.2),20);save();return}
 if(hd&&fly&&Math.hypot(p.x-fly.x,p.y-fly.y)<15&&!a.asleep){if(a.cross>0){say('Hmph.');return}moment('catch');return}
 if(hd&&tidy(p))return;
 if(mo)return;
 if(onPet(p)){if(a.asleep){say('Zzz...');return}if(a.cross>0){say(pick(['Hmph.','Not now.','You left me.','I am not looking at you.']),1500);buzz(8);mo={k:'hiss',p:'arch',f:'hiss',n:0};return}P.hop=6;face('happy',800);hearts(1);buzz(12)}
 else if(hd&&!a.asleep&&!food&&inBox(p,[SP.tree[0]-2,SP.tree[1]+4],54,72)){if(!sulk())squish()}
 else if(hd&&!a.asleep&&!food&&!a.mess.includes('pole')&&inBox(p,[SP.pole[0]-4,SP.pole[1]-4],38,54)){act={k:'scratch'};P.tx=(poleX()+31)/KX}
 else if(daysTogether()&&(UP?inBox(p,[HW/2-26,33],52,16):p.x>L-2&&p.x<L+34&&p.y>24&&p.y<46)){say(daysTogether().n.toLocaleString('en')+' days together');hearts(3)}
 else if(!a.asleep&&!food){P.tx=hd?clamp(p.x,L+24,R-22):clamp(p.x,L+14,R-14);idleAt=now()+4000}};
function hatch(){const a=A();a.born=S.t=a.care=now();if(hd)seen('hello',1);sayQ=[];sayT=0;S.nextNote=Math.min(S.nextNote||Infinity,now()+15000);S.nextWant=now()+5*6e4;boom(['#fff0d2','#ffd45e',EGGC[a.sp][1],'#fff']);confetti(40);hearts(10);buzz(80);say('Hi'+(cfg.her?' '+cfg.her:'')+"! I'm "+a.name,4500);face('happy',3500);P.hop=9;down=null;home();daily();save()}
// ---- drawing
const EGGC={midnight:['#4a4359','#6fe0cc'],cat:['#fff0d2','#f7b97f'],bunny:['#ffe3ea','#ff9fb8'],dog:['#f3dcc3','#b98263'],bear:['#e8c3a0','#935c48'],frog:['#d9f5df','#70c79a'],axolotl:['#ffd9e2','#ff7d9d'],penguin:['#dff1ff','#5d7fb8'],fox:['#ffd9b8','#ee7d4a'],hamster:['#fff3cf','#eda63c'],dragon:['#cdb8ec','#6f528f']};
function drawEgg(t,x,y,sp,crack){const[C,D]=EGGC[sp]||EGGC.cat;x=Math.round(x);for(let j=0;j<30;j++){const v=j/29*2-1,w=Math.sqrt(1-v*v)*(11+v*2.5);rect('#5b3a3a',x-w-1,y-29+j,w*2+2,1,t)}for(let j=0;j<29;j++){const v=j/29*2-1,w=Math.sqrt(1-v*v)*(11+v*2.5);for(let i=-Math.round(w);i<w;i++){const k=sp==='midnight'?0:sp.length+Object.keys(SPECIES).indexOf(sp),dot=k%3===0?(j%9<3&&(i+40+(j/9|0)*5)%10<4):k%3===1?(j>12&&j<19&&(i+j+40)%6<3):((i*i+(j-16)**2)%47<9);rect(dot?D:C,x+i,y-29+j,1,1,t);if(v>.5&&i>-w*.6||i>w*.72){t.fillStyle='#5b3a3a22';t.fillRect(x+i,y-29+j,1,1)}}}rect('#ffffffbb',x-6,y-23,2,4,t);
 for(let i=0;i<crack;i++)rect('#5b3a3a',x-9+i,y-15+[0,-1,-2,-1,0,1][i%6],1,1,t)}
const rect=(c,x,y,w,h,t=g)=>{t.fillStyle=c;t.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const GL=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function digits(t,str,x,y,k,c){t.fillStyle=c;for(const ch of str){if(ch===':'){t.fillRect(x,y+k,k,k);t.fillRect(x,y+3*k,k,k);x+=2*k;continue}const a=GL[+ch];for(let i=0;i<15;i++)if(a[i]==='1')t.fillRect(x+i%3*k,y+(i/3|0)*k,k,k);x+=4*k}return x}
function room(){const d=new Date(),h=d.getHours(),mi=d.getMinutes(),dt=daysTogether(),rm=A().room||S.room||cfg.room,key=[rm,h,mi,VW,VH,dt&&dt.n,0].join();if(key===bgKey)return;bgKey=key;bg.width=VW;bg.height=VH;const t=bg.getContext('2d'),[a,b,f,f2,ac,li]=ROOMS[rm]||ROOMS.peach;
 rect(a,0,0,VW,VH,t);for(let x=0;x<VW;x+=12)rect(b,x,0,6,floorY,t);rect(li,0,floorY-4,VW,3,t);rect(f2,0,floorY-1,VW,1,t);rect(f,0,floorY,VW,VH,t);
 for(let y=floorY+6,i=0;y<VH;y+=7,i++){rect(f2,0,y,VW,1,t);for(let x=i%2*14;x<VW;x+=28)rect(f2,x,y-6,1,6,t)}
 // bunting
 for(let x=0,i=0;x<VW;x+=9,i++){const y=2+Math.round(Math.sin(x/VW*Math.PI*3)**2*3);rect(li,x,y,9,1,t);for(let j=0;j<5;j++)rect([ac,li,'#8fd3f5','#ffd45e'][i%4],x+1+j*.6,y+1+j,6-j*1.2,1,t)}
 // window
 const wx=R-46,wy=13,ww=32,wh=30,night=h<6||h>=21,dusk=h>=18&&h<21||h>=6&&h<8;rect('#3b2540',wx-3,wy-3,ww+6,wh+6,t);rect(li,wx-2,wy-2,ww+4,wh+4,t);
 const sky=night?['#1f2550','#2c3569','#3d4884']:dusk?['#8f7fd0','#f09aa8','#ffcf9a']:['#7cc7f0','#a5dcf7','#d6f1fb'];sky.forEach((c,i)=>rect(c,wx,wy+i*10,ww,10,t));
 if(night){for(const[x,y]of[[4,4],[11,9],[20,14],[27,20],[7,18],[15,3]])rect('#fff',wx+x,wy+y,1,1,t);t.save();t.translate(wx+20,wy+3);art(t,'moon',0,0);t.restore()}
 else{const sy=dusk?wy+16:wy+4;rect('#ffe27a',wx+21,sy,7,7,t);rect('#ffe27a',wx+22,sy-1,5,9,t);rect('#ffe27a',wx+20,sy+1,9,5,t);rect('#fff',wx+3,wy+9,11,3,t);rect('#fff',wx+5,wy+7,6,2,t)}
 for(let x=0;x<ww;x++){const y=5+Math.round(Math.sin(x*.28)*2);rect(night?'#26415a':'#6cba7c',wx+x,wy+wh-y,1,y,t)}rect(li,wx+15,wy,2,wh,t);rect(li,wx,wy+14,ww,2,t);rect(ac,wx-5,wy-5,ww+10,3,t);rect(ac,wx-5,wy-2,5,wh-6,t);rect(ac,wx+ww,wy-2,5,wh-6,t);
 if(!night){t.fillStyle=dusk?'rgba(255,170,110,.20)':'rgba(255,250,205,.22)';t.beginPath();t.moveTo(wx,floorY);t.lineTo(wx+ww,floorY);t.lineTo(wx+ww-26,VH);t.lineTo(wx-34,VH);t.fill()}
 win={x:wx,y:wy,w:ww,h:wh,wet:((d.getFullYear()*372+d.getMonth()*31+d.getDate())*7919>>>3)%4===0,snow:[11,0,1].includes(d.getMonth())};
 // clock and the days-together frame
 const tm=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0');if(UP)t.translate(0,26);rect('#3b2540',L-2,11,40,16,t);rect('#fffaf0',L-1,12,38,14,t);digits(t,tm,L+1,14,2,'#3b2540');
 if(dt){const n=String(dt.n),w=14+n.length*4;rect('#3b2540',L-2,31,w,13,t);rect('#ffe3ea',L-1,32,w-2,11,t);art(t,'heart',L,34);digits(t,n,L+10,35,1,'#b92f50')}
 t.setTransform(1,0,0,1,0,0);
 // plant and rug
 rect('#3c8a55',R-7,floorY-15,3,12,t);for(const[x,y]of[[-3,-3],[3,-6],[-4,-9],[2,-12],[-1,-15]]){rect('#5fb865',R-7+x,floorY-6+y,6,4,t);rect('#3c8a55',R-7+x,floorY-3+y,6,1,t)}rect('#3b2540',R-12,floorY-5,13,10,t);rect(ac,R-11,floorY-4,11,8,t);
 const cx=(L+R)/2;for(let y=-6;y<=6;y++){const w=44*Math.sqrt(1-y*y/42);rect(Math.abs(y)>4?li:ac,cx-w,VH-29+y,w*2,1,t);if(Math.abs(y)<4)rect(li,cx-w*.72,VH-29+y,w*1.44,1,t)}}
function egg(){const a=A(),x=P.x+(a.warm>20?Math.sin(fr*.5)*a.warm/60:0);g.fillStyle='#0003';g.fillRect(Math.round(P.x-10),P.y-1,20,2);if(a.warm>60){g.fillStyle='rgba(255,226,122,'+(.1+.12*Math.sin(fr*.3))+')';g.beginPath();g.arc(P.x,P.y-15,22,0,7);g.fill()}
 drawEgg(g,x,Math.round(P.y-P.hop),a.sp,a.warm>35?Math.min(18,(a.warm-30)/3):0);const y=P.y-44;rect('#3b2540',P.x-13,y,28,6);rect('#fff',P.x-12,y+1,26,4);rect('#f0506a',P.x-12,y+1,26*Math.min(1,a.warm/100),4)}
function weather(){if(!win||!win.wet)return;for(let i=0;i<14;i++){const x=win.x+(i*13+(win.snow?Math.round(Math.sin(fr*.05+i)*2):0)+64)%win.w,y=win.y+(i*7+fr*(win.snow?.35:1.7)*(1+i%3*.25))%(win.h-(win.snow?1:3));g.fillStyle=win.snow?'#fff':'#cfe9ff99';g.fillRect(Math.round(x),Math.round(y),1,win.snow?1:3)}}
let tl=0,running=true;
function tick(){fr++;const t=now(),dt=Math.min(t-tl,1000),a=A();tl=t;pass(dt/HOUR);talk();if(fr%200===0){save();if(mode==='home')bar()}if(fr%60===0&&mode==='home'){grow();petMail();daily();deliver()}if(fr%600===0)trouble();if(fr%20===0&&!UP&&mode==='home'&&!$('bar').hidden&&shy())$('bar').hidden=true;
 if(hd!==isHD(a.sp)){layout();bgKey=''}
 hd?hdRoom():(room(),g.drawImage(bg,0,0),weather());if(P.hop>0)P.hop=Math.max(0,P.hop-.8);
 if(!a.born){hd?hdEgg():egg();particles();return}
 if(mo&&!moTick(a,t)){hdScene(a,'idle',false,null,t);return}
 if(mode==='home'&&!a.asleep){
  if(food){act=null;food.y=Math.min(food.y+(UP?5:3),P.y-9);if(food.y>=P.y-9){const side=food.x>P.x?-1:1;P.tx=clamp(food.x+side*eatD,L+12,R-12);if(Math.abs(P.x-P.tx)<2){P.flip=-side;face('eat',300);food.n++;if(food.n%9===0){food.bites++;for(let i=0;i<4;i++)add('dot',food.x,food.y+5,rnd(-.6,.6),rnd(-.9,0),12,'#ffe0a8')}
    if(food.bites>=4){const k=food.k,fav=k===cfg.fav;a.food=clamp(a.food+(fav?28:20));a.joy=clamp(a.joy+(fav?10:3));bond(fav?3:1.5);hearts(fav?9:3);if(a.cross>0)soothe(fav?60:40);else say(fav?'My favourite!':'Yum!',1600);face('happy',1600);if(!a.poopAt)a.poopAt=t+rnd(15,70)*6e4;food=null;granted('snack',k);save();bar()}}}}
  else if(sq){P.tx=P.x;idleAt=t+3000}
  else if(held())idleAt=t+4000;
  else if(act&&act.k==='hut'){if(Math.abs(P.x-P.tx)<2)moment('peep')}
  else if(act){if(act.k==='scratch'&&Math.abs(P.x-P.tx)<2&&Math.abs(P.y-poleY())<1){P.flip=-1;act.n=(act.n||0)+1;if(act.n%9===0)add('dot',(poleX()+8)/KX,P.y-24,rnd(-.4,.6),rnd(-.6,0),14,'#e3bf87');if(act.n===12)seen('scratch');if(act.n>70){act=null;A().joy=clamp(A().joy+2);face('happy',1200);idleAt=t+3000}}}
  else if(back&&t>squishAt&&!down&&!P.hop&&t-lastRub>800){if(t<back&&hd&&!(a.cross>0)){P.tx=P.x;squish()}back=0}
  else if(t>idleAt&&t-lastRub>1500){if(hd&&idle(a,t)){}else P.tx=hd?rnd(L+24,R-22):rnd(L+14,R-14);idleAt=t+rnd(3500,9000);if(hd&&t-touchAt>30000&&t>squishAt&&!S.want&&!letter&&!P.hop&&!(a.cross>0)&&!fly&&!mo){P.tx=P.x;squish()}}
  if(S.want&&t>S.want.until){S.want=null;S.nextWant=t+HOUR}
  const h=new Date().getHours();if(hd)flyTick(t);if(!S.want&&t>S.nextWant&&S.nextWant&&!letter&&!food&&!(a.cross>0)&&(TRY||h>=8&&h<23))wish();
  if((h>=23||h<8)&&t-touchAt>25000&&a.energy<95&&!TRY){a.asleep=true;bar()}}
 if(mode==='bath'&&t>bathT)home();
 if(peek&&peek.wait&&t>peek.wait){peek.wait=0;P.tx=(L+R)/2;if(peek.n>=5)endPeek()}
 const sp=mode==='game'?3.4:mode==='peek'?3:food?1.4:.7,dx=P.tx-P.x,ty=hd&&act&&act.k==='scratch'?poleY():GY,dy=ty-P.y;if(hd&&Math.abs(dy)>.5&&!a.asleep)P.y+=Math.sign(dy)*Math.min(Math.abs(dy),UP?1:.7);else P.y=ty;const mv=Math.abs(dx)>sp&&!a.asleep&&mode!=='bath'&&mode!=='note';if(mv&&t-lastRub>600){P.x+=Math.sign(dx)*sp;P.flip=Math.sign(dx)}
 const step=mv?1+(fr>>2)%2:0,low=NEEDS.find(k=>a[k]<30);
 let fc=a.asleep?'sleep':t<P.until?P.face:low&&mode==='home'?'sad':fr%70<3?'blink':'idle';if(mode==='bath'&&t-lastRub<400)fc='happy';
 if(game){if(t>game.next){game.next=t+rnd(380,650);game.items.push({x:rnd(L+8,R-8),y:UP?32:-8,v:(rnd(1.1,1.9)+game.score*.02)*(UP?1.7:1),k:Math.random()<.24?'drop':'heart'})}
  game.items=game.items.filter(i=>{i.y+=i.v;if(i.y>P.y-32&&i.y<P.y-8&&Math.abs(i.x-P.x)<15){if(i.k==='heart'){game.score++;hearts(1);face('happy',350);buzz(10)}else{game.score=Math.max(0,game.score-2);face('sad',600);buzz(35)}return false}return i.y<VH})}
 if(hd){hdScene(a,fc,mv,low,t);return}
 for(let i=0;i<a.poops;i++){art(g,'poop',poopX(i)-5,P.y-6);if(fr%24<12){rect('#7aa95c',poopX(i)-3,P.y-10,1,2);rect('#7aa95c',poopX(i)+3,P.y-11,1,2)}}
 const im=petSprite({species:a.sp,coat:a.coat,face:fc,step,hat:a.hat,size:a.stage,form:a.form,dirty:a.clean<45,wag:a.asleep?0:fr%46<(fc==='happy'?40:14)?(fr>>2)%2:0,ear:!a.asleep&&fr%130<4?1:0});
 g.fillStyle='#0003';g.fillRect(Math.round(P.x-10),P.y-1,20,2);const land=P.hop>0&&P.hop<1.7?2:0,br=land||(!mv&&fr%(a.asleep?40:24)<(a.asleep?20:12)?1:0);
 if(glow>0){glow--;g.fillStyle='rgba(255,236,150,'+Math.min(.5,glow/60)+')';g.beginPath();g.arc(P.x,P.y-20,16+Math.sin(glow*.5)*4+(50-glow)*.3,0,7);g.fill();if(glow%3===0)add('spark',P.x+rnd(-20,20),P.y+rnd(-40,0),0,-.5,22,'#ffd45e');if(glow===0)boom(['#ffd45e','#fff','#ff9fb8'])}
 g.save();g.translate(Math.round(P.x),Math.round(P.y-43-P.hop*(P.hop>4?1.2:.8)+br));if(P.flip<0)g.scale(-1,1);g.drawImage(im,-24,0,48,48-br);if(glow>0&&(glow>>2)%2){g.globalCompositeOperation='lighter';g.drawImage(im,-24,0,48,48-br)}g.restore();
 if(a.form==='sparkle'&&!a.asleep&&fr%26===0)add('spark',P.x+rnd(-18,18),P.y+rnd(-38,-6),0,-.1,18,'#ffe27a');
 if(food){g.save();g.beginPath();g.rect(food.x-5+(P.x>food.x?0:food.bites*2.5),0,10-food.bites*2.5,VH);g.clip();art(g,food.k,Math.round(food.x-5),Math.round(food.y));g.restore()}
 if(letter){if(letter.k!=='letter'&&fr%16===0)add('spark',letter.x+rnd(-9,9),letter.y+rnd(-8,4),0,-.2,16,'#ffd45e');art(g,letter.k,letter.x-7,Math.round(letter.y-5+Math.sin(fr*.25)*1.5))}
 const ask=low?{food:cfg.fav,joy:'star',clean:'bubble',energy:'moon'}[low]:S.want?wishIcon():null;
 if(ask&&mode==='home'&&!food&&!a.asleep&&t>sayT&&fr%160<110){const x=Math.round(clamp(P.x+20,L,R-10)),y=P.y-52,c=low?'#3b2540':'#d6304f',hb=ask==='heart';rect(c,x-8,y-1,16,16);rect(low?'#fff':'#ffe9ee',x-7,y,14,14);rect(low?'#fff':'#ffe9ee',x-10,y+15,2,2);art(g,ask,x-(hb?4:5),y+(hb?4:2))}
 if(game){for(const i of game.items)art(g,i.k,Math.round(i.x-4),Math.round(i.y));rect('#3b2540',L-2,VH-13,R-L+2,9);rect('#fff',L-1,VH-12,R-L,7);rect('#f0506a',L-1,VH-12,Math.max(0,(R-L)*(game.end-t)/20000),7);digits(g,String(game.score),L+2,VH-11,1,'#3b2540');if(t>game.end)endGame()}
 if(a.asleep){g.fillStyle='rgba(20,16,60,.55)';g.fillRect(0,0,VW,VH);if(fr%22===0)add('z',P.x+12,P.y-34,.25,-.4,40)}
 particles()}
function particles(){if(hd)return hdParticles();parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;if(--p.life<0)return false;const x=Math.round(p.x),y=Math.round(p.y);if(p.k==='mini')art(g,'mini',x,y);else if(p.k==='dot')rect(p.c,x,y,2,2);else if(p.k==='coin'){rect('#eda63c',x-2,y-2,5,5);rect('#ffd45e',x-1,y-2,3,4)}else if(p.k==='spark'){const n=p.life%8<4?1:2;rect(p.c,x-n,y,n*2+1,1);rect(p.c,x,y-n,1,n*2+1);rect('#fff',x,y,1,1)}else if(p.k==='bub'){rect('#fff',x-2,y-1,5,3);rect('#fff',x-1,y-2,3,5);rect('#c8ecfb',x,y,2,2)}else{rect('#fff',x,y,4,1);rect('#fff',x+2,y+1,1,1);rect('#fff',x+1,y+2,1,1);rect('#fff',x,y+3,4,1)}return true});
 if(burst>0){g.fillStyle='rgba(255,255,255,'+burst/10+')';g.fillRect(0,0,VW,VH);g.strokeStyle='#ffe27a';g.lineWidth=2;g.beginPath();g.arc(P.x,P.y-16,(10-burst)*7,0,7);g.stroke();burst--}}
// ---- the detailed style: room, cat and things on the fine grid
const poleX=()=>SP.pole[0]+16,poleY=()=>UP?(SP.pole[1]+56)/KX:GY;
let squishAt=now()+(TRY?35000:rnd(6,14)*6e4),sqEl=null,sqT=0,sqF=0,sq=null;
// Your own cat, from where it stands: it looks at you, crouches, jumps and lands with its cheek on the glass. Rub or tap to make it let go; it drops back to its spot.
const SQ_SPOT=()=>UP?[HW/2+6,HH-52]:[117/183*HW,60/112*HH],SQ_BIG=()=>UP?2.95:2.95*HW/183;
function squish(){if(sq||!hd||mode!=='home'||food||A().asleep||!A().born||!hdSquish.complete)return;squishAt=now()+(TRY?90000:rnd(12,30)*6e4);act=null;mo=null;P.tx=P.x;P.y=GY;P.hop=0;P.flip=-1;$('bar').hidden=true;$('say').style.opacity=0;sayQ=[];sayT=0;sq={k:'in',n:0}}
function squishDraw(o){const n=sq.n++,x0=K(P.x),y0=K(P.y),[X,Y]=SQ_SPOT(),big=SQ_BIG();g.fillStyle='rgba(90,30,50,.22)';
 const at=(k,cx,cy,pose,face,sy=1)=>{const c=el('canvas');c.width=c.height=96;hdCat(c.getContext('2d'),48,80,{...o,pose,face,flip:-1,fr:pose==='sit'?20:fr});const hp=HDO[pose][2],hx=48-36+32+hp[0],hy=80-61+26+hp[1],w=Math.round(96*k),h=Math.round(96*k*sy);g.drawImage(c,Math.round(cx-hx*k),Math.round(cy-hy*k*sy),w,h)};
 const home=[x0-4,y0-35],up=[x0-2,y0-32],sh=q=>{const w=Math.max(6,Math.round(22*q));g.fillRect(x0-w,y0-1,w*2,3)};
 if(sq.k==='in'){
  if(n<9){sh(1);at(1,...home,'sit',n<3?'blink':'look')}// notices you
  else if(n<17){sh(1);const w=n%2?1:-1;at(1,home[0]+w,home[1]+5,'sit','look',.86)}// crouch and wiggle
  else{const t=Math.min(1,(n-16)/9),e=t*t*(3-2*t)*.5+t*t*.5,k=1+(big*1.02-1)*e;if(n===17){buzz(15);for(let i=0;i<6;i++)add('dot',P.x+rnd(-10,10),P.y,rnd(-.8,.8),rnd(-.6,0),12,'#fff3e0')}
   if(t>=1){squishGlass();return}
   sh(1-t);at(k,up[0]+(X-up[0])*e,up[1]+(Y-up[1])*e-Math.sin(t*Math.PI)*16,'reach','happy',t<.4?1.08:1)}}
 else if(sq.k==='glass')sh(.3);
 else{const t=Math.min(1,n/9),e=t*t,k=big*.95+(1-big*.95)*Math.sqrt(t);if(n<=9){sh(t);at(k,X+(up[0]-X)*Math.sqrt(t),Y+8+(up[1]-Y-8)*e,'reach','blink')}
  else if(n<13){sh(1);if(n===10){buzz(20);for(let i=0;i<8;i++)add('dot',P.x+rnd(-12,12),P.y,rnd(-1,1),rnd(-.7,0),14,'#fff3e0')}at(1,home[0],home[1]+7,'sit','blink',.8)}
  else{sq=null;P.hop=5;face('happy',1500);if(mode==='home')bar();hdCat(g,x0,y0,{...o,pose:'sit',face:'happy',flip:-1,fr})}}}
function squishGlass(){sq={k:'glass',n:0};const c=sqEl=el('canvas');c.width=183;c.height=UP?150:112;c.style.cssText=UP?`position:absolute;left:calc(var(--f)*${Math.round(HW/2)-111});bottom:0;width:calc(var(--f)*183);height:calc(var(--f)*150);z-index:4`:'position:absolute;left:0;top:0;width:100%;height:100%;z-index:4';seen('squish');
 c.onpointerdown=e=>{e.stopPropagation();touchAt=now();if(sqF>13&&sqF<52){sqF=52;hearts(8);A().joy=clamp(A().joy+5);bond(1);buzz(25)}};const l=document.querySelector('.lens');l?l.before(c):document.body.append(c);sqF=12;drawSquish()}
function drawSquish(){if(!sqEl)return;if(!running){stopSquish();return}if(sqF>=54){sqEl.remove();sqEl=null;sq={k:'out',n:0};return}
 const t=sqEl.getContext('2d'),a=A(),j=sqF-14,sl=j<5?0:j<6?1:j<12?2:j<13?3:j<20?4:j<21?5:j<28?6:j<29?7:8,p=sqF<52?'bigA_':'bigB_',[dx,dy]=sqF===12?[4,-1]:sqF===13?[0,0]:sqF<52?[0,sl]:[0,0];t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,183,150);const oy=UP?38:0,su=SUITS[a.hat];t.translate(0,oy);t.drawImage(hdSquish,sqF%8*183,(sqF>>3)*112,183,112,0,0,183,112);if(su)suitUp(t,p,a.hat,dx,dy,oy);else if(UP)earTips(t,oy);
 if(a.clean<45)hdPut(t,p+'dirty',dx,dy);if(a.form&&!su)hdPut(t,p+a.form,dx,dy);if(!su&&a.hat&&a.hat!=='none')hdPut(t,p+a.hat,dx,dy+(a.hat==='scarf'?9:0));
 if(sqF===12)buzz(35);sqF++;sqT=setTimeout(drawSquish,70)}
// The close-up was drawn for the wide screen, which cuts the ears off. Upright there is room, so finish the tips.
function earTips(t,oy){const q=t.getImageData(0,oy,183,1).data;let x=0;while(x<183){if(q[x*4+3]<99){x++;continue}let e=x;while(e<183&&q[e*4+3]>98)e++;for(let y=1,a=x,b=e;b-a>1&&y<18;y++){a+=1;b-=y%2?2:1;if(b-a<1)break;t.fillStyle='#1f1424';t.fillRect(a,-y,b-a,1);if(b-a>4){t.fillStyle='#3b3650';t.fillRect(a+2,-y,b-a-4,1)}}x=e}}
function suitUp(t,p,hat,dx,dy,oy){t.globalCompositeOperation='destination-out';hdPut(t,p+'cut',dx,dy);t.globalCompositeOperation='source-over';const n=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),[f,h]=SUITS[hat].map(n);
 for(const[y,x,w]of p==='bigA_'?[[100,0,183],[86,46,28],[86,146,32]]:[[104,0,183]]){const m=t.getImageData(x,y+oy,w,112-y),d=m.data;for(let i=0;i<d.length;i+=4){const c=Math.abs(d[i]-59)+Math.abs(d[i+1]-54)+Math.abs(d[i+2]-80)<14?f:Math.abs(d[i]-48)+Math.abs(d[i+1]-43)+Math.abs(d[i+2]-69)<24?h:null;if(c){d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}}t.putImageData(m,x,y+oy)}
 hdPut(t,p+hat,dx,dy)}
function stopSquish(){clearTimeout(sqT);if(sqEl){sqEl.remove();sqEl=null}if(sq){sq=null;if(mode==='home')bar()}}
// ---- moments: the funny things she can catch the kitten doing. The first time each one goes in the book
const MOM={hello:['Hello','Hatch the egg'],squish:['Cheek squish','Come back after a few hours, or tap the cat house'],catch:['Catch it!','Tap the butterfly when it flies past'],laugh:['Belly laugh','A long, long belly rub'],zoom:['Zoomies','Happens after a bath, or with lots of energy'],pounce:['Pounce','Move a finger slowly over the floor'],
 melt:['Melted','A tired kitten, or a warm afternoon'],hmph:['Hmph','Someone was left alone too long'],wave:['Hi you','When a letter arrives'],scratch:['Scratchy','Tap the scratching pole'],peek:['Peekaboo','Find the kitten in the peekaboo game'],find:['Little find','The kitten brings something home after a few hours']};
const FINDS={leaf:'a crisp leaf',button:'a blue button',shell:'a pink shell',feather:'a soft feather',acorn:'an acorn',bell:'a tiny bell'},MOOD={sparkle:'sweet',sunny:'silly',rascal:'grumpy'};
let lastPose='',mo=null,fly=null,hide=null,belly=0,bellyT=0,flyAt=now()+rnd(40,90)*1000;
const t0rub=(v,d)=>{const t=now(),k=t-bellyT>1600?0:v;bellyT=t;return k+d};
function seen(k,quiet){const a=A();if(!isHD(a.sp)||a.mom[k])return;a.mom[k]=now();const n=Object.keys(a.mom).length;if(!quiet){say('New: '+MOM[k][0]+'  '+n+'/12',3200);earn(5);confetti(16)}if(n===12){earn(100);say('All 12 moments! +100 coins',5000);confetti(70);buzz(80)}save()}
const cv2=(w,f)=>{const c=el('canvas');c.width=c.height=w;f(c.getContext('2d'));return c};
const findCv=k=>cv2(30,t=>hdPut(t,'f_'+k,6,6));
function momCv(k,dark){const h=A().hat;return cv2(80,t=>{const o={hat:dark?'none':h,fr:20,flip:-1,face:'idle'};
 if(k==='squish'){const w=80,q=w/150;t.imageSmoothingEnabled=true;t.drawImage(hdSquish,20%8*183,(20>>3)*112,183,112,-28*q,(80-112*q)/2+6,183*q,112*q)}
 else{hdCat(t,41,74,{...o,hold:k==='find'?'leaf':'',pose:HDS['kitten_m_'+k]?k:{catch:'reach',scratch:'scratch',find:'walk'}[k]||'sit',face:{catch:'happy',scratch:'look',peek:'happy'}[k]||'idle'});if(k==='catch')hdPut(t,'fly0',64,18);}
 if(dark){t.globalCompositeOperation='source-in';t.fillStyle='#d9bcc6';t.fillRect(0,0,80,80)}})}
// One photo from the book, with whatever she wears today
function photo(k){const c=el('canvas');c.width=88;c.height=108;const t=c.getContext('2d'),X=8,Y=12,h=A().hat,o={hat:h,fr:20,flip:-1};t.save();t.beginPath();t.rect(X,Y,72,66);t.clip();hdPut(t,'al_bg_'+k,X,Y);
 if(k==='squish')hdPut(t,'al_squish',X,Y);else if(k==='peek')hdPut(t,'peek3',X+14,Y-6);else{hdCat(t,X+36,Y+61,{...o,hold:k==='find'?'leaf':'',pose:HDS['kitten_m_'+k]?k:{catch:'reach',scratch:'scratch'}[k]||'sit',face:{catch:'happy',scratch:'look'}[k]||'idle'});if(k==='catch')hdPut(t,'fly0',X+58,Y+5)}
 t.restore();hdPut(t,'al_frame',X-6,Y-6);hdPut(t,'al_tape0',X-10,Y-10);hdPut(t,'al_tape1',X+54,Y-12);c.style.cssText='width:calc(var(--f)*88);height:calc(var(--f)*108);margin:0 auto calc(var(--f)*-23)';
 card(MOM[k][0],new Date(A().mom[k]).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}));const e=$('note');e.prepend(c);e.classList.add('photo');e.onclick=()=>{e.classList.remove('photo');home();menu('moments')}}
function moment(k){const a=A();if(mo&&k!=='aim'||sq||a.asleep||!a.born||food||mode!=='home')return;act=null;P.tx=P.x;P.hop=0;if(k!=='wave')$('bar').hidden=$('bar').hidden;
 if(k==='laugh'){mo={k,p:'laugh',n:0};hearts(6);buzz(30);a.joy=clamp(a.joy+6);bond(2)}
 if(k==='zoom')mo={k,p:'zoom',n:0,d:P.x>(L+R)/2?1:-1,c:0};
 if(k==='aim')mo={k,p:'pounce',n:0,x:P.x,go:0};
 if(k==='melt')mo={k,p:'melt',n:0};
 if(k==='wave')mo={k,p:'wave',n:0};
 if(k==='peep')mo={k,p:'',n:0,i:0};
 if(k==='catch'&&fly){mo={k,p:'reach',f:'happy',n:0,fx:fly.x};fly=null}
 if(mo)idleAt=now()+4000}
// Runs the moment for one step. Returns true while the normal room life should wait.
function moTick(a,t){const n=mo.n++,k=mo.k;mo.dx=mo.dy=0;mo.sy=0;
 if(k==='laugh'){mo.dx=n%4<2?1:0;mo.dy=n%8<4?0:-1;if(n%7===0)hearts(1);if(n===6)seen('laugh');if(n>56)done()}
 else if(k==='zoom'){P.flip=mo.d;P.x+=mo.d*6.2;mo.dy=[0,-2,-4,-2][n>>1&3];if(n%3===0)add('dot',P.x-mo.d*14,P.y-1,-mo.d*rnd(.2,.8),rnd(-.5,0),12,'#fff3e0');if(n===5)seen('zoom');
  if(P.x<L-34||P.x>R+34){mo.d*=-1;mo.c++;buzz(8)}if(mo.c>=3&&Math.abs(P.x-(L+R)/2)<5){P.x=P.tx=(L+R)/2;P.hop=5;a.joy=clamp(a.joy+4);a.energy=clamp(a.energy-3,5);done();face('happy',1200)}}
 else if(k==='aim'){mo.x=clamp(mo.x,L+14,R-14);mo.dx=n%6<3?1:-1;if(down)P.flip=mo.x>P.x?1:-1;if(mo.go||!down||n>70){mo={k:'leap',p:'zoom',n:0,x0:P.x,x1:mo.x};buzz(15)}}
 else if(k==='leap'){const q=Math.min(1,n/9);P.x=P.tx=mo.x0+(mo.x1-mo.x0)*q;P.hop=Math.sin(q*Math.PI)*12;if(q>=1){P.hop=0;for(let i=0;i<7;i++)add('dot',P.x+rnd(-12,12),P.y,rnd(-1,1),rnd(-.7,0),14,'#fff3e0');a.joy=clamp(a.joy+3);bond(1);done();face('happy',900);seen('pounce')}}
 else if(k==='melt'){mo.sy=n<6?1.06-n*.015:n%50<25?1:.97;if(n===20)seen('melt');if(n>260)done()}
 else if(k==='hiss'){P.hop=n<4?3:0;if(n>22)done()}
 else if(k==='wave'){mo.dy=n%8<4?0:-1;if(n===8)seen('wave');if(n>70)done()}
 else if(k==='catch'){if(n<3)P.hop=10;P.hop=Math.max(0,P.hop-.8);P.x+=clamp(mo.fx-P.x,-2.5,2.5);P.x=clamp(P.x,L+22,R-22);P.tx=P.x;P.flip=-1;if(n===4){a.joy=clamp(a.joy+5);bond(1);hearts(4);buzz(20);seen('catch')}if(n>40){fly={x:P.x+16,y:P.y-34,v:1.4,n:0,out:1};done()}}
 else if(k==='peep'){const w=a.hat!=='none';mo.i=n<14?0:n<18?1:n<40?0:n<44?1:n<80?0:n<110||w?2:n<150?3:0;if(n>165)peepOut(0)}
 if(t-touchAt>6e5&&k!=='melt')done();return!mo}
const done=()=>{mo=null;idleAt=now()+rnd(2500,5000);if(mode==='home')bar()};
const held=()=>letter&&letter.k==='find'?letter.v:'';
function peepOut(hit){mo=null;P.x=P.tx=clamp((SP.tree[0]+10)/KX,L+20,R-18);P.hop=9;P.flip=-1;idleAt=now()+4000;for(let i=0;i<8;i++)add('dot',P.x+rnd(-10,10),P.y,rnd(-.8,.8),rnd(-.6,0),13,'#fff3e0');if(hit){face('happy',1800);hearts(6);say('Boo!',1100);buzz(25);bond(1);seen('peek')}bar()}
function moDraw(x,y){if(mo.k==='catch'){const f=fr>>1&1;hdPut(g,'fly'+f,x+22+(f?0:0),y-56)}if(mo.k==='leap'&&mo.n>7)return}
// What the kitten does when nobody asks for anything. Its character decides what happens most.
function idle(a,t){if(Math.abs(P.y-GY)>.5)return false;const r=Math.random(),c=a.form,h=new Date().getHours();if(a.cross>0){if(r<.6){P.tx=P.x;return true}return false}
 let p=.18;if(r<p&&!a.mess.includes('pole')){act={k:'scratch'};P.tx=(poleX()+31)/KX;return true}
 if(letter||S.want||fly)return false;
 p+=a.energy>75?(c==='sunny'?.14:.06):0;if(r<p){moment('zoom');return true}
 p+=.06;if(r<p){act={k:'hut'};P.tx=clamp((SP.tree[0]+12)/KX,L+20,R-16);return true}
 p+=a.energy<45||h>=13&&h<16?.14:.02;if(r<p){moment('melt');return true}
 p+=c==='rascal'?.12:0;if(r<p){face('hmph',4000);P.tx=P.x;return true}
 p+=c==='sparkle'?.12:0;if(r<p){moment('wave');return true}
 return false}
function flyTick(t){if(fly){fly.n++;fly.x+=fly.v;fly.y+=Math.sin(fly.n*.22)*1.1-(fly.out?.9:0);if(fly.x<L-14||fly.x>R+14||fly.y<-10){fly=null;flyAt=t+rnd(90,240)*1000}return}
 const h=new Date().getHours();if(t<flyAt||mo||sq||letter||S.want||A().cross>0||!TRY&&(h<8||h>=21)||t-touchAt>120000)return;const d=Math.random()<.5?1:-1;fly={x:d>0?L-10:R+10,y:P.y-rnd(38,52),v:d*.55,n:0}}
const flyDraw=()=>hdPut(g,'fly'+(fly.n>>1&1),K(fly.x)-5,K(fly.y)-4);
function comeHome(){S.trip=now();const v=S.find=FINDS[S.find]?S.find:pick(Object.keys(FINDS).filter(k=>!S.finds[k]).concat(Object.keys(S.finds).length>5?Object.keys(FINDS):[]));letter={k:'find',v,x:0,y:0};P.x=UP?-16:R+18;P.tx=(L+R)/2+8;idleAt=now()+9000;say('I went for a walk. Look!',3200)}
// ---- left alone too long. Hours only count while people are awake, so a night's sleep is never her fault
const MESS=[['pot',20],['yarn',26],['bowl',32],['curt',38],['wall',44],['fluff',50],['pole',55],['tp',60]];
function wakeHours(from,to){let h=0;for(let t=Math.max(from,to-7*DAY);t<to;t+=18e5){const q=new Date(t).getHours();if(q>=8&&q<23)h+=Math.min(18e5,to-t)/HOUR}return h}
function trouble(){const a=A();if(!isHD(a.sp)||!a.born||away)return;if(!a.care){a.care=now();return}const h=wakeHours(a.care,now());let n=0;for(const[k,q]of MESS)if(h>=q&&!a.mess.includes(k)){a.mess.push(k);n++}
 if(n){a.cross=Math.max(a.cross,Math.min(100,25+a.mess.length*10));a.joy=Math.min(a.joy,45);mo=null;save()}}
const sulk=()=>{if(A().cross>0){home();say('Hmph! Cuddle first.',1800);buzz(20);return true}};
function soothe(n){const a=A();if(!(a.cross>0))return;const b=a.cross;a.cross=Math.max(0,b-n);if(a.cross>0){if(b>50&&a.cross<=50)say('...keep going.',1500);if(Math.random()<.1)hearts(1);return}
 say('Okay. I forgive you.',3000);face('happy',2500);hearts(12);bond(5);buzz(50);a.joy=clamp(a.joy+20);P.hop=6;save();if(mode==='home')bar()}
const MSIZE={pot:[42,18],yarn:[76,20],bowl:[48,22],curt:[74,68],wall:[34,28],pole:[32,54],fluff:[54,20],tp:[80,22]};
function tidy(p){const a=A();for(const k of[...a.mess].reverse()){const[w,h]=MSIZE[k],[x,y]=SP.m[k];if(!inBox(p,[x-3,y-4],w+6,h+8)||onPet(p)&&!inBox(p,[x+w*.2,y+h*.35],w*.6,h*.65))continue;
  a.mess=a.mess.filter(q=>q!==k);S.coins+=2;buzz(20);for(let j=0;j<10;j++)add(j%3?'bub':'spark',(x+rnd(0,w))/KX,(y+rnd(0,h))/KX,rnd(-.3,.3),rnd(-.6,-.1),22,'#ffd45e');
  if(a.mess.length)say(pick(['All better.','Tidy!','One less.']),1100);else{say('Good as new!',2000);bond(3);confetti(30)}soothe(6);save();return true}return false}
// ---- peekaboo: watch where the ears go, then tap that spot
const SPOTS=()=>[[SP.win[0]+37,SP.win[1]+58],UP?[SP.tree[0]+32,SP.tree[1]+13]:[SP.tree[0]+22,SP.tree[1]+62],[SP.rug[0]+54,SP.rug[1]+5]];
function startHide(){if(tired())return;home();mode='hide';bar();mo=fly=null;hide={n:0,win:0,seq:[],i:0,t:0,ph:'go',ok:0};sayQ=[];sayT=0;say('Watch where I hide!',1500)}
function hideTick(){const q=hide;q.t++;if(q.ph==='go'&&q.t>(q.n?8:28)){q.seq=[];for(let i=0;i<1+Math.min(3,q.n);i++)q.seq.push(pick([0,1,2].filter(v=>v!==q.seq[i-1])));q.i=0;q.t=0;q.ph='show'}
 else if(q.ph==='show'){const len=Math.max(9,17-q.n*2);if(q.t>len+4){q.t=0;if(++q.i>=q.seq.length){q.ph='ask';sayQ=[];sayT=0;say('Where am I?',1400)}}}
 else if(q.ph==='boo'&&q.t>26){q.t=0;q.n++;if(q.n>=5){const w=q.win;hide=null;home();P.x=P.tx=(L+R)/2;P.hop=6;played(w);if(w)earn(w*3);say('Found me '+w+' of 5! +'+w*3+' coins',2800);face(w>2?'happy':'idle',1500);granted('peek');save();return}q.ph='go'}}
function hideTap(p){const q=hide;if(!q||q.ph!=='ask')return;const at=q.seq[q.seq.length-1],S0=SPOTS();let b=0,bd=1e9;S0.forEach(([x,y],i)=>{const d=Math.hypot(fx(p)-x,fy(p)-y+12);if(d<bd){bd=d;b=i}});q.ok=b===at;q.ph='boo';q.t=0;sayQ=[];sayT=0;
 if(q.ok){q.win++;S.st.peek++;say('Boo!',900);buzz(25);hearts(5,S0[at][0]/KX,S0[at][1]/KX-10);seen('peek')}else{say('Over here!',900);buzz(8)}}
// Ears and eyes above an edge: spot 0 is the window sill, 1 the bed on top of the tree, 2 the rug
function peepDraw(i,up,f){const[x,y]=SPOTS()[i],a=A(),h=Math.round(34*up);if(h<2)return;g.save();g.beginPath();g.rect(x-40,y-70,80,70);g.clip();const su=SUITS[a.hat]?a.hat+'_':'',yy=y-h-6;hdPut(g,'kitten_'+su+'h_'+f,x-32,yy);if(!su&&a.hat!=='none'&&a.hat!=='scarf')hdPut(g,'kitten_'+a.hat,x-32,yy);g.restore();
 if(i===2){g.fillStyle='#4a2b33';g.fillRect(x-24,y-1,48,1);g.fillStyle='#f7a7a0';g.fillRect(x-23,y,46,2)}}
function hideDraw(){const q=hide;if(!q)return;const len=Math.max(9,17-q.n*2);if(q.ph==='show'&&q.i<q.seq.length){const k=q.t,up=Math.min(1,k/3,Math.max(0,(len-k)/3));peepDraw(q.seq[q.i],up*.72,'look')}
 if(q.ph==='boo')peepDraw(q.seq[q.seq.length-1],Math.min(1,q.t/3),q.ok?'happy':'idle');
 if(q.ph==='ask')for(const[x,y]of SPOTS()){const b=fr%16<8?0:1;rect('#4a2b33',x-7,y-24-b,14,14);rect('#fff6e6',x-6,y-23-b,12,12);rect('#f0506a',x-1,y-21-b,3,5);rect('#f0506a',x-1,y-14-b,3,2)}
 hideTick()}
// ---- the front screen: name, coins and the player's settings
let topKey='';
function topBar(){let e=$('top');if(!UP){if(e)e.remove();topKey='';return}const a=A(),k=[a.name,S.coins,a.born?1:0,innerWidth,mode].join();if(e&&k===topKey)return;topKey=k;if(!e){e=el('div');e.id='top';document.body.append(e)}e.textContent='';e.hidden=mode==='menu'||mode==='game';
 const pic=n=>{const q=hdImg(n),c=el('canvas');c.width=q.w;c.height=q.h;c.getContext('2d').drawImage(q.c,0,0);c.style.cssText=`width:calc(var(--f)*${q.w});height:calc(var(--f)*${q.h})`;return c};
 const cog=btn(pic('u_cog'),settings,'Settings');cog.className='cog';e.append(cog);
 const n=btn(pic('u_cat'),()=>{if(a.born)menu('moments')},a.name);n.className='name';n.append(el('b','',a.name));if(isHD(a.sp))e.append(n);
 const c=btn(pic('u_coin'),()=>{if(a.born)menu('shop')},S.coins+' coins');c.className='coin';c.append(el('b','',S.coins));e.append(c)}
function settings(msg){sayQ=[];sayT=0;$('say').style.opacity=0;mode='menu';touchAt=now();$('bar').hidden=$('tray').hidden=true;topBar();const m=$('menu');m.hidden=false;m.className='set';m.textContent='';let s={};try{if(N&&N.status)s=JSON.parse(N.status())}catch(e){}
 const h=el('div','tabs');h.append(el('h2','','Settings'),btn('X',home,'Close'));m.append(h);const row=(t,d,b,f,on)=>{const r=el('div','line'),x=el('div');x.append(el('b','',t));if(d)x.append(el('small','',d));r.append(x);if(b){const q=btn(b,f);if(on)q.className='on';r.append(q)}m.append(r);return r};
 if(!N||!N.status){row('Back screen','Only in the app on the phone')}
 else{row('On the back screen',s.rear?(s.on?A().name+' lives on the back too':'Turn it on, then turn the phone over'):'This phone has no back screen',s.rear?(s.on?'On':'Off'):'',()=>{N.show(!s.on);setTimeout(settings,600)},s.on);
  if(s.rear&&s.on){if(!s.overlay)row('Allow: over other apps','So '+A().name+' can come back when the back wakes','Open',()=>N.open('overlay'));if(!s.battery)row('Allow: no battery limits','So HyperOS does not close it','Open',()=>N.open('battery'));if(!s.auto)row('Allow: autostart','Brings '+A().name+' back after a restart','Open',()=>{N.open('autostart')})}
  if(s.error)row('Last problem',s.error);
  const u=s.news;row(u?'New version ready':'Updates',u?s.news:s.checking?'Looking...':s.hub||'You have the latest version',u?'Update':'Check',()=>{if(u){card('Installing...','Your kitten is safe');N.install()}else{N.check();settings()}},!!u);
  if(u&&s.canInstall===false)row('Allow: install updates','Android asks for this once','Open',()=>N.open('install'));
  const v=el('p','ver','Rear Pet, version '+s.build);let tm=0;v.onpointerdown=()=>{tm=setTimeout(()=>{buzz(40);N.sender()},1500)};v.onpointerup=v.onpointerleave=v.onpointercancel=()=>clearTimeout(tm);m.append(v)}}
// The phone's back gesture: closes what is open, and only then leaves the game
window.petBack=()=>{if(mode==='home'||mode==='bath'||away)return false;if(mode==='game')endGame();else if(mode==='hide'){hide=null;home()}else if(mode==='note'&&$('note').onclick)$('note').onclick();else home();return true};
window.petSettings=()=>{if(mode==='menu'&&$('menu').className==='set')settings()};
function hdRoom(){const d=new Date(),h=d.getHours(),mi=d.getMinutes(),dt=daysTogether(),rm=A().room||S.room||cfg.room,key=['hd',rm,h,mi,HW,HH,dt&&dt.n].join(),fy=SP.fy,[wx,wy]=SP.win,[cx,cy]=SP.clk,ms=A().mess,M=k=>ms.includes(k);
 if(key!==bgKey){bgKey=key;bg.width=HW;bg.height=HH;const t=bg.getContext('2d'),[a,b,f,f2,ac,li]=rm==='peach'||!ROOMS[rm]?['#ffdcc2','#ffd2b4','#d58e66','#b8704f',ROOMS.peach[4],'#fff3e2']:ROOMS[rm],pw=hdMix(b,f,.22);
  rect(a,0,0,HW,HH,t);for(let x=0;x<HW;x+=24)rect(b,x,0,12,fy,t);
  for(let j=0;8+j*26<fy-16;j++)for(let x=6+j%2*24;x<HW;x+=48)['..p.p..','p.p.p.p','p.....p','..ppp..','.ppppp.','.pp.pp.'].forEach((r,y)=>[...r].forEach((q,i)=>q==='p'&&rect(pw,x+i,8+j*26+y,1,1,t)));
  rect(li,0,fy-10,HW,2,t);rect(hdMix(li,a,.4),0,fy-8,HW,7,t);rect(f2,0,fy-1,HW,1,t);rect(f,0,fy,HW,HH,t);
  for(let y=fy,j=0;y<HH;j++){const q=7+j*2;rect(hdMix(f,'#ffffff',.14),0,y,HW,1,t);rect(f2,0,y+q-1,HW,1,t);for(let x=j*37%61;x<HW;x+=61){rect(f2,x,y,1,q,t);rect(hdMix(f,f2,.45),x+14,y+(q>>1),11,1,t)}y+=q}
  const sx=wx+16,sy=wy+13,n=h<6||h>=21,dusk=h>=18&&h<21||h>=6&&h<8;(n?['#232a5c','#2c3569','#3d4884']:dusk?['#8f7fd0','#f09aa8','#ffcf9a']:['#7cc7f0','#a5dcf7','#d6f1fb']).forEach((c,i)=>rect(c,sx,sy+i*14,42,14,t));
  if(n){for(const[x,y]of[[4,6],[13,14],[27,18],[36,29],[7,27],[19,4]])rect('#fff3c4',sx+x,sy+y,1,1,t);t.drawImage(hdImg('moon').c,sx+24,sy+2)}
  else{const y=dusk?sy+20:sy+5;rect('#ffe27a',sx+27,y,9,9,t);rect('#ffe27a',sx+28,y-1,7,11,t);rect('#ffe27a',sx+26,y+1,11,7,t);rect('#fff',sx+4,sy+13,14,4,t);rect('#fff',sx+7,sy+10,7,4,t)}
  for(let x=0;x<42;x++){const y=6+Math.round(Math.sin(x*.22+1)*2.5);rect(n?'#2c4a5e':'#6cba7c',sx+x,sy+42-y,1,y,t)}
  win={x:sx,y:sy,w:42,h:42,wet:((d.getFullYear()*372+d.getMonth()*31+d.getDate())*7919>>>3)%4===0,snow:[11,0,1].includes(d.getMonth())}}
 g.drawImage(bg,0,0);weather();const put=(n,x,y)=>hdPut(g,n,x,y,rm),sw=Math.round(2+2*Math.sin(fr*.16));
 put('window',wx,wy);if(M('curt'))put('m_curt',wx,wy);if(SP.pic)put('u_pic',...SP.pic);put('ctail'+sw,cx+22,cy+36);put('clock',cx,cy);if(WID)widHearts(cx+10,cy+21);else digits(g,String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0'),cx+10,cy+20,2,'#4a2b45');
 if(dt){const n=String(dt.n),w=15+n.length*4,x=UP?HW-w>>1:HL+41,y=UP?35:cy+44;rect('#4a2b33',x,y,w,13);rect('#ffe3ea',x+1,y+1,w-2,11);art(g,'heart',x+2,y+3);digits(g,n,x+12,y+4,1,'#b92f50')}
 if(UP||!dt)put(M('pot')?'shelf0':'shelf',...SP.shelf);if(M('wall'))put('m_wall',...SP.m.wall);
 g.fillStyle='rgba(90,40,50,.22)';g.fillRect(SP.tree[0]+2,SP.tree[1]+101,46,4);g.fillRect(SP.pole[0]-2,SP.pole[1]+49,34,3);
 const[tx,ty]=SP.tree;put(M('pole')?'pole_x':'pole',...SP.pole);put('tree',tx,ty);put('pom'+sw,tx+16,ty+21);
 if(fr%260>40&&fr%97>2){rect('#ffe08a',tx+19,ty+46,2,2);rect('#ffe08a',tx+24,ty+46,2,2)}
 if(M('pot'))put('m_pot',...SP.m.pot);if(M('fluff'))put('m_fluff',...SP.m.fluff);
 put('rug',...SP.rug);M('yarn')?put('m_yarn',...SP.m.yarn):put('yarn',...SP.yarn);if(SP.mouse)put('mouse',...SP.mouse);if(M('tp'))put('m_tp',...SP.m.tp);M('bowl')?put('m_bowl',...SP.m.bowl):put('bowl',...SP.bowl)}
function hdEgg(){const a=A(),x=K(P.x)+(a.warm>20?Math.round(Math.sin(fr*.5)*a.warm/45):0),y=K(P.y);g.fillStyle='#0003';g.fillRect(K(P.x)-15,y-2,30,3);if(a.warm>60){g.fillStyle='rgba(143,216,255,'+(.12+.12*Math.sin(fr*.3))+')';g.beginPath();g.arc(K(P.x),y-23,34,0,7);g.fill()}
 hdPut(g,'egg'+(a.warm>85?3:a.warm>65?2:a.warm>40?1:0),x-20,y-48-K(P.hop));const b=y-60;rect('#3b2540',K(P.x)-20,b,40,7);rect('#fff',K(P.x)-19,b+1,38,5);rect('#f0506a',K(P.x)-19,b+1,38*Math.min(1,a.warm/100),5)}
function hdScene(a,fc,mv,low,t){const ghost=mode==='hide'||mo&&mo.k==='peep';const x=K(P.x),y=K(P.y),hop=Math.round(P.hop*(P.hop>4?1.8:1.2)),item=(n,X,Y)=>hdPut(g,n,X-9,Y);
 for(let i=0;i<a.poops;i++){item('poop',K(poopX(i)),y-14);if(fr%24<12){rect('#7aa95c',K(poopX(i))-5,y-19,1,3);rect('#7aa95c',K(poopX(i))+4,y-20,1,3)}}
 if(!ghost){g.fillStyle='rgba(90,30,50,.22)';const sw=a.asleep?24:20-Math.min(8,hop/2|0);g.fillRect(x-sw,y-1,sw*2,3);g.fillRect(x-sw+4,y-2,sw*2-8,5)}
 if(glow>0){glow--;g.fillStyle='rgba(255,236,150,'+Math.min(.5,glow/60)+')';g.beginPath();g.arc(x,y-30,26+Math.sin(glow*.5)*5+(50-glow)*.4,0,7);g.fill();if(glow%3===0)add('spark',P.x+rnd(-20,20),P.y+rnd(-40,0),0,-.5,22,'#ffd45e');if(glow===0)boom(['#ffd45e','#fff','#8fd8ff'])}
 if(sq){squishDraw({size:a.stage,hat:a.hat,form:a.form,dirty:a.clean<45});hdParticles();return}
 if(mo&&mo.k==='peep'){hdPut(g,'peek'+mo.i,...SP.tree);hdParticles();return}if(mode==='hide'){hideDraw(a);hdParticles();return}if(fly)flyDraw();
 const eating=fc==='eat',scr=act&&act.k==='scratch'&&!mv,sulky=a.cross>0&&!eating&&mode==='home',hold=held(),pose=mo&&HDS['kitten_m_'+mo.p]?mo.p:mo&&mo.p?mo.p:a.asleep?'sleep':mv?'walk':hold?'find':scr?'scratch':sulky&&!P.hop?(t-lastRub>1500&&a.cross>55&&(fr>>7)%3===1?'shred':(fr>>7)%3===2?'mad':'hmph'):P.hop>3&&fc==='happy'?'reach':'sit';
 const f=eating?(fr>>2&1?'eat2':'eat1'):scr?'look':mo&&mo.f?mo.f:pose==='shred'?'hiss':pose==='mad'?'angry':sulky||fc==='sad'&&low==='joy'?'hmph':fly&&fc==='idle'?'look':fc==='sleep'?'blink':fc;
 hdCat(g,x,y-hop,{pose,face:f,flip:P.flip,size:a.stage,hat:a.hat,form:a.form,dirty:a.clean<45,wag:fc==='happy',fr,dx:eating?-4:mo&&mo.dx||0,dy:eating?6:mo&&mo.dy||0,sy:mo&&mo.sy,hold});lastPose=pose;if(sulky&&pose==='hmph'&&!a.asleep)seen('hmph');if(mo)moDraw(x,y-hop);
 if(a.form==='sparkle'&&!a.asleep&&fr%26===0)add('spark',P.x+rnd(-18,18),P.y+rnd(-38,-6),0,-.1,18,'#ffe27a');
 if(food){const fx=K(food.x),fy=K(food.y)-4,cut=food.bites*4;g.save();g.beginPath();g.rect(fx-9+(P.x>food.x?0:cut),0,18-cut,HH);g.clip();item(food.k,fx,fy);g.restore()}
 if(letter&&!held()){if(letter.k!=='letter'&&fr%16===0)add('spark',letter.x+rnd(-9,9),letter.y+rnd(-8,4),0,-.2,16,'#ffd45e');hdPut(g,letter.k,K(letter.x)-11,K(letter.y)-10+Math.round(Math.sin(fr*.25)*1.6))}
 const ask=low?{food:cfg.fav,joy:'star',clean:'bubble',energy:'moon'}[low]:S.want?wishIcon():null;
 if(ask&&mode==='home'&&!food&&!a.asleep&&!mv&&t>sayT&&fr%160<110){const side=P.x>(L+R)/2+14?-1:1,X=x+side*36,Y=y-62,c=low?'#3b2540':'#d6304f',i=low?'#fff':'#ffe9ee';rect(c,X-12,Y,24,24);rect(c,X-13,Y+1,26,22);rect(i,X-12,Y+1,24,22);rect(c,X-side*9-2,Y+24,4,2);rect(i,X-side*9-1,Y+22,2,3);item(ask,X,Y+3)}
 if(game){for(const i of game.items)item(i.k,K(i.x),K(i.y));const y=HH-(UP?28:19);rect('#3b2540',HL,y,HR-HL,13);rect('#fff',HL+1,y+1,HR-HL-2,11);rect('#f0506a',HL+1,y+1,Math.max(0,(HR-HL-2)*(game.end-t)/20000),11);digits(g,String(game.score),HL+4,y+2,2,'#3b2540');if(t>game.end)endGame()}
 if(a.asleep){g.fillStyle='rgba(20,16,60,.5)';g.fillRect(0,0,HW,HH);if(fr%22===0)add('z',P.x-10,P.y-26,.25,-.4,40)}
 hdParticles()}
function hdParticles(){parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;if(--p.life<0)return false;const x=K(p.x),y=K(p.y);
  if(p.k==='mini')hdPut(g,'mini',x,y);else if(p.k==='dot')rect(p.c,x,y,3,3);else if(p.k==='coin')hdPut(g,'u_coin',x-5,y-5);
  else if(p.k==='spark'){const n=p.life%8<4?1:3;rect(p.c,x-n,y,n*2+1,1);rect(p.c,x,y-n,1,n*2+1);rect('#fff',x,y,1,1)}
  else if(p.k==='bub'){rect('#fff',x-3,y-2,7,5);rect('#fff',x-2,y-3,5,7);rect('#c8ecfb',x-2,y-2,5,5);rect('#fff',x-1,y-2,2,2)}
  else{rect('#fff',x,y,6,1);rect('#fff',x+3,y+1,2,1);rect('#fff',x+2,y+2,2,1);rect('#fff',x+1,y+3,2,1);rect('#fff',x,y+4,6,1)}return true});
 if(burst>0){g.fillStyle='rgba(255,255,255,'+burst/10+')';g.fillRect(0,0,HW,HH);burst--}}
let timer=0,ok=0;const loop=()=>{timer=0;if(!running)return;try{tick();if(ok<20&&++ok===20&&!TRY&&N&&N.ok)N.ok()}catch(e){console.error(e)}timer=setTimeout(loop,50)};
// One pet, two screens. Android says which screen has it; the other shows the empty room and never writes the save.
const mine=()=>{try{return TRY||!N||!N.mine||N.mine()}catch(e){return true}};
let setOpen=false;function leaveRoom(){setOpen=setOpen||mode==='menu'&&$('menu').className==='set';if(!away){save();away=true}running=false;stopSquish();clearTimeout(timer);timer=0;mo=fly=letter=food=game=peek=hide=null;act=null;sayQ=[];mode='home';for(const i of['bar','tray','menu'])$(i).hidden=true;$('note').style.display='none';
 if(!W)layout();if(!UP&&hd&&W){hdRoom();$('say').firstChild.textContent=A().name+' is on the front screen';$('say').style.opacity=1}try{N&&N.ok&&N.ok()}catch(e){}}
window.petYield=leaveRoom;
window.petTake=()=>{if(!mine()){away=true;leaveRoom();return}S=load();away=false;petConfig();parts=[];page={};$('say').style.opacity=0;sayT=0;layout();home();running=false;petResume();if(setOpen){setOpen=false;settings()}if(!A().born)say('Rub the egg to warm it',4000)};
// While it sleeps, the widget or the other screen may care for the pet, so waking always reads the save again.
window.petPause=()=>{if(WID)return;if(!TRY){if(!away){save();away=true}game=peek=hide=food=null}running=false;stopSquish();clearTimeout(timer);timer=0;save()};
window.petResume=()=>{if(!mine()){away=true;leaveRoom();return}if(away){petTake();return}if(running&&timer)return;running=true;touchAt=tl=now();hello();if(!timer)loop()};
window.petConfig=s=>{const old=cfg;cfg=readConfig(s!==undefined?s:get('config'));bgKey='';const a=S.pets[0];a.name=cfg.petName;if(TRY||!a.born&&S.pets.length===1){a.sp=cfg.species;a.coat=cfg.coat;S.eggs=S.eggs.filter(e=>e!==old.species);if(!S.eggs.includes(cfg.species))S.eggs.unshift(cfg.species)}if(TRY){S.room='';for(const p of S.pets)delete p.room}if(!S.rooms.includes(cfg.room))S.rooms.push(cfg.room);S.nextNote=Math.min(S.nextNote,now()+cfg.every*HOUR);if(mode==='home')bar();petMail()};
window.petReset=()=>{S=fresh();letter=food=game=peek=hide=null;mo=fly=null;parts=[];page={};P.x=P.tx=(L+R)/2;home();save();say('Rub the egg to warm it',4000)};
window.petMail=petMail;
window.petUpdateFailed=t=>{if(mode==='note'){home();say(t||'The update did not work',4000)}};
document.addEventListener('visibilitychange',()=>WID?0:document.hidden?petPause():petResume());
addEventListener('message',e=>{const d=e.data||{};if(!TRY)return;if(d.config)petConfig(JSON.stringify(d.config));if(d.egg)petReset();if(d.mail){if(!A().born){A().warm=100;hatch()}home();letter=null;S.inbox.unshift({id:'',t:now(),...d.mail});deliver()}if(d.grow&&A().born){if(A().stage>1){A().stage=0;A().form='';A().born=now()}else A().born=now()-GROW[A().stage+1]*DAY-1000;home();grow()}});
addEventListener('resize',()=>{layout();if(away)leaveRoom();else if(mode==='home')bar()});
if(TRY||Q.has('test'))window.petTest={P,squish,get pose(){return lastPose},moment,trouble,startHide,comeHome,seen,settings,get SP(){return SP},get KX(){return KX},get s0(){return s},get hide(){return hide},get mo(){return mo},set fly(v){fly=v},get fly(){return fly},set act(v){act=v},scratch(){act={k:'scratch'};P.tx=(poleX()+31)/KX},feed(k){food={k,x:clamp(P.x+(P.x>(L+R)/2?-28:28),L+(hd?16:8),R-(hd?14:8)),y:-10,bites:0,n:0}},sleep,startGame,bath,get s(){return s},set sqF(v){sqF=v},get sq(){return sq},openLetter,deliver,menu,wish,grow,pass,checkEggs,get S(){return S},get A(){return A()},get mode(){return mode},get letter(){return letter},get L(){return L},get VW(){return VW},get VH(){return VH}};
// ---- the home screen widget. The phone opens this page unseen with ?widget and asks for pictures; one tap there is one petAct here.
// petAct also works in a game that is open. It returns the name of the reaction to show.
const nightNow=()=>{const h=new Date().getHours();return h>=23||h<8};
window.petAct=k=>{if(WID){S=load();const h=(now()-S.t)/HOUR;pass(h);if(k==='nap'&&!A().asleep&&nightNow()&&now()-(S.up||0)>12e4)A().asleep=true}
 let a=A(),out='';if(!a.born){a.warm=Math.min(100,a.warm+25);out='egg';if(a.warm>=100){hatch();out='pet'}else save();return out}
 if(WID){daily();grow();checkEggs();trouble()}
 if(a.cross>0&&k!=='nap'&&!a.asleep){a.care=now();if(k==='play'||k==='wash')out='full';else{if(k==='feed'){a.food=clamp(a.food+28);soothe(40);out='feed'}else{soothe(8);out=a.cross>0?'full':'pet'}}if(!WID){P.hop=out==='full'?0:6;bar()}else{sayQ=[];sayT=0}save();return out}
 if(k==='nap'){if(a.asleep){a.asleep=false;S.up=now();out='pet';face('happy',1500)}else{a.asleep=true;S.up=0}}
 else if(k==='pet'&&(a.asleep||WID&&nightNow()&&now()-(S.up||0)>12e4)){bond(.5);a.care=now();save();return'purr'}
 else if(a.asleep=false);
 else if(k==='feed'){if(a.food>=98)out='full';else{a.food=clamp(a.food+28);a.joy=clamp(a.joy+10);bond(3);if(!a.poopAt)a.poopAt=now()+rnd(15,70)*6e4;granted('snack',cfg.fav);out='feed'}}
 else if(k==='play'){if(a.energy<12)out='full';else{a.joy=clamp(a.joy+12);a.energy=clamp(a.energy-8,5);a.food=clamp(a.food-3,5);bond(3);S.st.wid=(S.st.wid||0)+1;out='play'}}
 else if(k==='wash'){if(a.poops){earn(a.poops);a.poops=0}if(a.clean>=99&&!(S.want&&S.want.k==='bath'))out='pet';else{a.clean=clamp(a.clean+34);bond(1);if(a.clean>=100){S.st.baths++;granted('bath')}out='wash'}}
 else{a.joy=clamp(a.joy+3);bond(.5);if(S.want&&S.want.k==='cuddle'&&++cuddle>=5)granted('cuddle');out='pet'}
 if(out)S.up=now();if(out&&out!=='full')a.care=now();if(!WID){P.hop=6;face(out==='full'?'sad':'happy',1200);bar()}checkEggs();save();return out};
function widHearts(x,y){const a=A(),n=Math.max(1,Math.ceil(NEEDS.reduce((q,k)=>q+a[k],0)/4/34));for(let i=0;i<3;i++)['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'].forEach((r,j)=>[...r].forEach((q,c)=>q==='x'&&rect(i<n?'#e8506a':'#dccdd6',x+1+i*11+c,y+1+j,1,1)))}
function widBar(){const a=A(),n=4,w=Math.min(64,Math.floor((HW-10-(n-1)*4)/n)),x0=Math.round((HW-(w*n+4*(n-1)))/2),h=hd?25:14,y=HH-h-(hd?5:3);[['food',cfg.fav],['joy','star'],['clean','bubble'],['energy','moon']].forEach(([k,ic],i)=>{const x=x0+i*(w+4),v=Math.round((h-2)*a[k]/100),low=a[k]<30;
  rect('#3b2540',x+1,y,w-2,h+2);rect('#3b2540',x,y+1,w,h);rect('#fff6e6',x+1,y+1,w-2,h-2);rect(low?'#ff8f8f':'#b5e3c4',x+1,y+h-1-v,w-2,v);
  if(hd)hdPut(g,ic,x+(w>>1)-9,y+4);else art(g,ic,x+(w>>1)-5,y+2)})}
function widFrame(re,i,n){const a=A(),up=!re&&nightNow()&&now()-(S.up||0)>12e4,zz=a.asleep,low=re?null:NEEDS.find(k=>a[k]<30);if(up)a.asleep=true;
 parts=[];food=null;act=null;P.hop=0;P.flip=-1;P.x=P.tx=HW>250?(L+R)/2-4:(L+R)/2;sayT=0;mode='home';fr=re?8+i*4:[4,24,60,44][i%4];
 let fc=a.asleep?'sleep':low?'sad':!re&&i===2?'blink':'idle';const last=i===n-1,put=(k,m,sp)=>{for(let j=0;j<m;j++)parts.push({k,x:P.x+Math.sin(j*2.4+i)*sp,y:P.y-22-((j*13+i*9)%34),vx:0,vy:0,life:99})};
 if(re==='feed'){fc=last?'happy':'eat';if(!last)food={k:cfg.fav,x:P.x-eatD,y:P.y-9,bites:Math.min(3,i)};else put('mini',4,24)}
 if(re==='play'){fc='happy';P.hop=[0,7,11,7,0,8][i%6];put('mini',2,28)}
 if(re==='pet'){fc='happy';put('mini',3+i%2,24)}
 if(re==='wash'){fc='happy';put('bub',9,22)}
 if(re==='purr'){a.asleep=true;fc='sleep';put('mini',3,20)}
 if(re==='egg'){P.hop=[0,7,2,9,4,0][i%6];put('mini',4,26)}
 if(re==='full')fc='hmph';
 if(a.asleep)parts.push({k:'z',x:P.x-10+i*3,y:P.y-26-i*5,vx:0,vy:0,life:99});
 if(!a.born){if(hd){hdRoom();hdEgg()}else{room();g.drawImage(bg,0,0);egg()}if(!re)widTap(i%2);particles()}
 else if(hd){hdRoom();hdScene(a,fc,false,low,now())}
 else{room();g.drawImage(bg,0,0);rect('#fffaf0',L-1,12,38,14);widHearts(L+1,14);const im=petSprite({species:a.sp,coat:a.coat,face:fc==='hmph'?'sad':fc,step:0,hat:a.hat,size:a.stage,form:a.form,dirty:a.clean<45,wag:i%2,ear:0});g.drawImage(im,Math.round(P.x-24),Math.round(P.y-43-P.hop+(i%2)));particles()}
 if(a.born)widBar();a.asleep=zz;return cv.toDataURL('image/png')}
// 'TAP' beside the egg, because a home screen keeps rubbing for itself
function widTap(up){const x=(hd?K(P.x)+30:P.x+17),y=(hd?K(P.y)-46:P.y-34)-up*2;rect('#3b2540',x+1,y,31,17);rect('#3b2540',x,y+1,33,15);rect('#fff6e6',x+1,y+1,31,15);rect('#3b2540',x-3,y+7,3,3);
 [['###','.#.','.#.','.#.','.#.'],['.#.','#.#','###','#.#','#.#'],['##.','#.#','##.','#..','#..']].forEach((l,n)=>l.forEach((q,j)=>[...q].forEach((c,i)=>c==='#'&&rect('#e8506a',x+5+n*8+i*2,y+3+j*2,2,2))))}
// Pictures of w x h fine pixels, without touching the save. Returns {ms, f:[data url...], say}
window.petFrames=(w,h,re)=>{if(!WID)return'';wide=[w,h];S=load();cfg=readConfig(get('config'));dry=true;pass((now()-S.t)/HOUR);trouble();layout();if(!hd){wide=[Math.round(w*98/149),Math.round(h*98/149)];s=1;W=wide[0];H=wide[1];VW=HW=W;VH=HH=H;KX=1;cv.width=W;cv.height=H;L=5;R=VW-6;floorY=VH-40;bgKey='';P.y=VH-27}
 burst=glow=0;const a=A(),n=re?6:a.asleep||nightNow()?2:4,f=[];for(let i=0;i<n;i++)f.push(widFrame(re,i,n));dry=false;
 const low=NEEDS.find(k=>a[k]<30);return JSON.stringify({ms:re?230:800,f,born:!!a.born,say:a.name+', '+(!a.born?'an egg. Tap to warm it':a.asleep?'asleep':a.cross>0?'cross with you':low?{food:'hungry',joy:'bored',clean:'needs a wash',energy:'tired'}[low]:'happy')})};
layout();tl=now();if(WID){home();running=false}else if(mine()){home();hello();loop();if(!A().born)say('Rub the egg to warm it',5000)}else{away=true;leaveRoom()}if(TRY&&parent!==window)parent.postMessage('ready','*');
}
