{
const Q=new URLSearchParams(location.search),TRY=Q.has('try'),N=window.Native;
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
const now=()=>Date.now(),clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const DAY=864e5,HOUR=36e5,GROW=[0,1,4];// baby from day 0, child from day 1, grown-up from day 4
let mem={};
const get=k=>{try{if(TRY)return mem[k]||'';if(N)return N.get(k)||'';return localStorage.getItem(k)||''}catch(e){return mem[k]||''}};
const put=(k,v)=>{try{if(TRY)mem[k]=v;else if(N)N.set(k,v);else localStorage.setItem(k,v)}catch(e){mem[k]=v}};
const buzz=ms=>{try{if(!TRY&&N)N.buzz(ms)}catch(e){}};
const mailbox=()=>{try{const a=JSON.parse(get('mail')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
let cfg=readConfig(get('config'));
const newPet=(sp,coat,name)=>({sp,coat,name,born:0,warm:0,food:70,joy:70,energy:85,clean:90,bond:0,hat:'none',asleep:false,slip:0,low:0,stage:0,form:'',poops:0,poopAt:0});
const fresh=()=>({v:2,t:now(),act:0,pets:[newPet(cfg.species,cfg.coat,cfg.petName)],eggs:[cfg.species],coins:10,hats:['none'],rooms:[cfg.room],room:'',st:{streakBest:0,caught:0,baths:0,grown:0,read:0,peek:0,wish:0,spark:0},streak:0,day:'',album:{},letters:[],got:mailbox().map(m=>m.id),inbox:[],want:null,nextWant:0,nextNote:0,seen:[],best:0});
// Saves only ever gain fields, so an update can never lose her pets.
function load(){const f=fresh();f.got=[];let o={};try{o=JSON.parse(get('save')||'{}')||{}}catch(e){}
 if(o.v===1){const p=newPet(cfg.species,cfg.coat,cfg.petName);for(const k of['born','warm','food','joy','energy','clean','bond','hat','asleep'])if(k in o)p[k]=o[k];if(o.grown){p.stage=2;p.form='sunny'}return{...f,t:o.t||now(),pets:[p],hats:['none',o.hat].filter((x,i,a)=>x&&a.indexOf(x)===i),seen:o.seen||[],best:o.best||0,nextNote:o.nextNote||0}}
 const s={...f,...o,st:{...f.st,...o.st}};s.pets=(s.pets||[]).map(p=>({...newPet(p.sp,p.coat,p.name),...p}));if(!s.pets.length)s.pets=f.pets;if(!s.pets[s.act])s.act=0;return s}
let S=load();const A=()=>S.pets[S.act];
if(TRY){Object.assign(A(),{born:now()-2*DAY,stage:1,bond:20,food:55,clean:80});Object.assign(S,{coins:60,nextNote:now()+9e9,nextWant:now()+12000,day:'x'})}
const save=()=>{S.t=now();put('save',JSON.stringify(S))};
// ---- layout
let W,H,s,VW,VH,L,R,floorY,win=null;
function layout(){const d=devicePixelRatio||1;W=innerWidth*d;H=innerHeight*d;if(!W||!H)return;s=TRY?H/98:Math.max(1,Math.round(H/98));VW=Math.ceil(W/s);VH=Math.ceil(H/s);
 const cut=+Q.get('cut')||W*.303;L=Math.ceil(cut/s)+3;R=VW-6;floorY=VH-40;cv.width=VW;cv.height=VH;cv.style.width=VW*s/d+'px';cv.style.height=VH*s/d+'px';
 document.documentElement.style.setProperty('--u',s/d+'px');document.documentElement.style.setProperty('--l',L);g.imageSmoothingEnabled=false;bgKey='';P.x=P.tx=(L+R)/2;P.y=VH-27;
 document.querySelectorAll('.lens').forEach(e=>e.remove());if(TRY)for(const[x,y,r]of[[145,143,133],[141,444,134]]){const e=document.createElement('div');e.className='lens';const k=innerWidth/976;e.style.cssText=`left:${(x-r)*k}px;top:${(y-r)*k}px;width:${2*r*k}px;height:${2*r*k}px`;document.body.append(e)}}
const P={x:0,tx:0,y:0,hop:0,face:'idle',until:0,flip:1};
let mode='home',parts=[],food=null,letter=null,game=null,peek=null,bgKey='',bg=document.createElement('canvas'),rub=0,lastRub=0,cuddle=0,down=null,idleAt=now()+3000,bathT=0,touchAt=now(),glow=0,burst=0,fr=0;
// ---- speech, one line at a time
let sayQ=[],sayT=0;
const say=(t,ms=2400)=>{if(sayQ.length<4)sayQ.push([t,ms]);if(sayT-now()>1100)sayT=now()+1100};
function talk(){if(now()<sayT)return;const n=sayQ.shift(),e=$('say');if(n){e.firstChild.textContent=n[0];e.style.opacity=1;sayT=now()+n[1]}else e.style.opacity=0}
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
function grow(){const a=A();if(!a.born)return;const age=(now()-a.born)/DAY,st=age>=GROW[2]?2:age>=GROW[1]?1:0;if(st<=a.stage)return;a.stage=st;glow=50;buzz(60);
 if(st===2){a.form=a.slip<=2?'sparkle':a.slip<=5?'sunny':'rascal';S.album[a.sp+':'+a.form]=now();S.st.grown++;if(a.form==='sparkle')S.st.spark++;earn(25);say(a.name+' grew up!',3000);say('A '+FORMS[a.form]+' '+SPECIES[a.sp]+'!',4000);say('Pick a new egg in the book',4000)}
 else say(a.name+' is growing!',3000);checkEggs();save()}
function checkEggs(){for(const sp of STARTERS){const q=eggGoal(sp,cfg.species);if(!S.eggs.includes(sp)&&q&&S.st[q.k]>=q.n){S.eggs.push(sp);say('New egg: '+SPECIES[sp]+'!',3500);confetti(30);buzz(40)}}}
function hello(){const away=(now()-S.t)/HOUR;pass(away);daily();grow();checkEggs();petMail();const a=A();
 if(a.born&&!a.asleep&&away>2){say(cfg.her?'Hi '+cfg.her+'!':'You are back!');face('happy',2500);P.hop=8;hearts(6)}save();bgKey='';bar()}
// ---- wishes
function wish(){const a=A();S.want={k:pick(['snack','snack','catch','peek','bath','cuddle']),until:now()+3*HOUR};if(S.want.k==='snack')S.want.f=pick(FOODS);if(S.want.k==='bath')a.clean=Math.min(a.clean,75);cuddle=0;P.hop=5;buzz(15)}
const wishIcon=()=>({snack:S.want.f,catch:'star',peek:'star',bath:'bubble',cuddle:'heart'})[S.want.k];
function granted(k,f){if(!S.want||S.want.k!==k||f&&S.want.f!==f)return;S.want=null;S.nextWant=now()+rnd(1.5,3.5)*HOUR;S.st.wish++;earn(8);bond(4);hearts(8);say('Wish granted! +8');checkEggs()}
// ---- buttons
const icon=n=>{const c=document.createElement('canvas');c.width=c.height=10;art(c.getContext('2d'),n,0,0);return c};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const btn=(x,f,label)=>{const b=el('button');b.append(typeof x==='string'?el('b','',x):x);if(label)b.setAttribute('aria-label',label);b.onclick=()=>{touchAt=now();buzz(12);f()};return b};
const BTN=[['food',()=>cfg.fav,()=>tray('food'),'Feed'],['joy',()=>'star',()=>tray('play'),'Play'],['clean',()=>'bubble',()=>bath(),'Wash'],['energy',()=>'moon',()=>sleep(),'Sleep'],['book',()=>'book',()=>menu('eggs'),'Book']];
function bar(){const e=$('bar'),a=A();e.textContent='';e.hidden=!a.born||mode!=='home'&&mode!=='bath';if(!a.born)return;for(const[k,ic,fn,lb]of BTN){const b=btn(icon(ic()),fn,lb),i=el('i');if(k!=='book'){i.style.height=a[k]+'%';if(a[k]<30)b.className='low'}else i.style.height=0;if(k==='clean'&&mode==='bath'||k==='energy'&&a.asleep)b.className='on';b.prepend(i);e.append(b)}}
const zzz=()=>{if(A().asleep){say('Shh... sleeping');return true}};
function tray(kind){if(zzz())return;mode='tray';$('bar').hidden=true;const e=$('tray');e.hidden=false;e.textContent='';touchAt=now();
 if(kind==='food')for(const f of FOODS)e.append(btn(icon(f),()=>{home();if(A().food>=98){say('So full!');face('happy',1200);return}food={k:f,x:clamp(P.x+(P.x>(L+R)/2?-28:28),L+8,R-8),y:-10,bites:0,n:0}},f));
 if(kind==='play'){e.append(btn('Catch',startGame),btn('Which way',startPeek))}}
function home(){mode='home';$('tray').hidden=$('menu').hidden=true;$('note').style.display='none';bar()}
function sleep(){const a=A();if(a.asleep){a.asleep=false;say('Good morning!');face('happy',1500)}else{a.asleep=true;mode='home';P.tx=P.x;say('Night night...')}save();bar()}
function bath(){if(zzz())return;if(mode==='bath'){home();return}if(A().clean>=99){say('Already clean!');return}mode='bath';bathT=now()+20000;say('Rub to wash!');bar()}
const tired=()=>{if(A().energy<12){home();say('Too sleepy to play');face('sad',1500);return true}};
const played=(n)=>{const a=A();a.joy=clamp(a.joy+12+n*2);a.energy=clamp(a.energy-8,5);a.food=clamp(a.food-3,5);bond(3)};
function startGame(){if(tired())return;home();mode='game';bar();game={end:now()+20000,score:0,items:[],next:0};say('Drag to catch hearts!',1600)}
function endGame(){const n=game.score,best=n>S.best,c=Math.floor(n/2);S.best=Math.max(S.best,n);S.st.caught+=n;game=null;home();played(n);if(c)earn(c);say(best&&n?'New record: '+n+'! +'+c:n+' hearts! +'+c+' coins',3000);face('happy',2000);granted('catch');checkEggs();save()}
function startPeek(){if(tired())return;home();mode='peek';peek={n:0,win:0,wait:0};P.tx=(L+R)/2;const e=$('tray');bar();e.hidden=false;e.textContent='';e.append(btn('<',()=>guess(-1),'Left'),btn('>',()=>guess(1),'Right'));say('Which way will I hop?',1800)}
function guess(d){if(!peek||peek.wait)return;const w=Math.random()<.5?-1:1,ok=w===d;P.tx=(L+R)/2+w*26;P.hop=8;peek.wait=now()+1100;peek.n++;if(ok){peek.win++;S.st.peek++;face('happy',900);hearts(3);buzz(15)}else face('sad',900);sayQ=[];sayT=0;say(ok?'Yes!':'Other way!',800)}
function endPeek(){const w=peek.win;peek=null;home();played(w);if(w)earn(w*3);say(w+' of 5! +'+w*3+' coins',2800);face(w>2?'happy':'idle',1500);granted('peek');checkEggs();save()}
// ---- the book
const petCv=(o,dark)=>{const c=el('canvas');c.width=c.height=48;const t=c.getContext('2d');t.drawImage(petSprite({face:'idle',step:0,hat:'none',size:2,...o}),0,0);if(dark){t.globalCompositeOperation='source-in';t.fillStyle='#c9a9b8';t.fillRect(0,0,48,48)}return c};
const eggCv=(sp,dark)=>{const c=el('canvas');c.width=c.height=48;const t=c.getContext('2d');drawEgg(t,24,40,sp,0);if(dark){t.globalCompositeOperation='source-in';t.fillStyle='#c9a9b8';t.fillRect(0,0,48,48)}return c};
let page={};
function menu(tab){sayQ=[];sayT=0;$('say').style.opacity=0;mode='menu';$('bar').hidden=$('tray').hidden=true;const m=$('menu');m.hidden=false;m.textContent='';touchAt=now();
 const h=el('div','tabs');for(const[k,i,l]of[['eggs','egg','Eggs'],['album','book','Album'],['shop','bag','Shop'],['mail','mail','Letters'],['stats','bars','Care']]){const b=btn(icon(i),()=>menu(k),l);if(k===tab)b.className='on';h.append(b)}h.append(btn('X',home,'Close'));m.append(h);
 const body=el('div','cards'),foot=el('div','foot');let cards=[],hint='';
 if(tab==='eggs'){hint=S.eggs.length+' of '+Object.keys(SPECIES).length+' eggs found';cards=Object.keys(SPECIES).map(sp=>{const own=S.eggs.includes(sp),q=eggGoal(sp,cfg.species);return{c:eggCv(sp,!own),t:own?SPECIES[sp]:q?Math.min(S.st[q.k],q.n)+'/'+q.n:'???',f:()=>{if(!own)return q?q.t:'A secret egg. Someone has to give it to you';if(A().stage<2)return A().born?'Raise '+A().name+' to grown-up first':'Hatch this egg first';hatchNew(sp)}}})}
 if(tab==='album'){const all=[];S.pets.forEach((p,i)=>{if(p.born)all.push({c:petCv({species:p.sp,coat:p.coat,size:p.stage,form:p.form,hat:p.hat}),t:p.name,on:i===S.act,f:()=>{if(i===S.act)return p.name+' is with you now';if(A().born&&A().stage<2)return 'Raise '+A().name+' to grown-up first';visit(i)}})});
  for(const sp of Object.keys(SPECIES))for(const f in FORMS)if(!S.album[sp+':'+f])all.push({c:petCv({species:sp,coat:'cream',form:f},1),t:'???',f:()=>S.eggs.includes(sp)?FORMS[f]+' '+SPECIES[sp]+': '+{sparkle:'care very well',sunny:'care well',rascal:'let it run wild'}[f]:'Find this egg first'});
  hint=Object.keys(S.album).length+' of '+Object.keys(SPECIES).length*3+' grown-ups met';cards=all}
 if(tab==='shop'){hint=S.coins+' coins';cards=[...HATS.map(k=>({own:S.hats.includes(k),on:A().hat===k,c:petCv({species:A().sp,coat:A().coat,size:A().stage,form:A().form,hat:k}),n:HATNAME[k],p:PRICE[k],buy:()=>S.hats.push(k),use:()=>{A().hat=k}})),
   ...Object.keys(ROOMS).map(k=>({own:S.rooms.includes(k),on:(S.room||cfg.room)===k,c:(()=>{const c=el('canvas');c.width=c.height=48;const t=c.getContext('2d'),q=ROOMS[k];t.fillStyle=q[0];t.fillRect(8,8,32,20);t.fillStyle=q[2];t.fillRect(8,28,32,12);t.fillStyle=q[4];t.fillRect(26,11,10,11);t.fillStyle='#fff';t.fillRect(28,13,6,7);return c})(),n:k[0].toUpperCase()+k.slice(1)+' room',p:PRICE.room,buy:()=>S.rooms.push(k),use:()=>{S.room=k;bgKey=''}}))].map(o=>({c:o.c,on:o.on,t:o.own?(o.on?'On':'Use'):o.p+' c',f:()=>{if(o.own){o.use();save();menu('shop');return}if(S.coins<o.p)return o.n+' costs '+o.p+'. You have '+S.coins;if(page.ask!==o.n){page.ask=o.n;return 'Tap again to buy '+o.n}page.ask='';S.coins-=o.p;o.buy();o.use();buzz(30);save();menu('shop')}}))}
 if(tab==='mail'){const l=S.letters;body.className='one';const i=page.mail=clamp(page.mail||0,0,Math.max(0,l.length-1));body.append(el('p','',l.length?l[i].text:'No letters yet'));if(l.length)body.append(el('small','',(l[i].from?'love, '+l[i].from+', ':'')+new Date(l[i].t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})));foot.append(btn('<',()=>{page.mail=i-1;menu('mail')},'Newer'),el('span','',l.length?(i+1)+' of '+l.length:''),btn('>',()=>{page.mail=i+1;menu('mail')},'Older'))}
 if(tab==='stats'){const a=A();body.className='one';body.append(el('p','',a.name+' the '+(a.form?FORMS[a.form]+' ':'')+SPECIES[a.sp]));const care=a.slip<=2?'Excellent':a.slip<=5?'Good':'Wild';for(const x of['Age: '+Math.floor((now()-a.born)/DAY)+' days'+(a.stage<2?', grows up on day '+GROW[2]:''),'Care: '+care,'Love: '+Math.floor(a.bond),'Coins: '+S.coins+'   Streak: '+S.streak])body.append(el('small','',x))}
 if(cards.length){const n=3,max=Math.ceil(cards.length/n)-1,i=page[tab]=clamp(page[tab]||0,0,max),sp=el('span','',hint);for(const c of cards.slice(i*n,i*n+n)){const b=btn(c.c,()=>{const r=c.f();if(typeof r==='string')sp.textContent=r});b.append(el('b','',c.t));if(c.on)b.className='on';body.append(b)}
  foot.append(btn('<',()=>{page[tab]=i?i-1:max;menu(tab)},'Back'),sp,btn('>',()=>{page[tab]=i<max?i+1:0;menu(tab)},'Next'))}
 m.append(body);if(foot.childNodes.length)m.append(foot)}
function leave(){const a=A();a.poops=0;a.poopAt=0;a.asleep=false;food=null;S.want=null;S.nextWant=now()+HOUR;parts=[]}
function hatchNew(sp){leave();const used=S.pets.map(p=>p.name),free=NAMES.filter(n=>!used.includes(n));S.pets.push(newPet(sp,pick(Object.keys(COATS)),free.length?pick(free):pick(NAMES)+' '+S.pets.length));S.act=S.pets.length-1;P.x=P.tx=(L+R)/2;home();save();say('Rub the egg to warm it',3500)}
function visit(i){leave();if(!A().born){S.pets.splice(S.act,1);if(i>S.act)i--}S.act=i;const a=A();for(const k of NEEDS)a[k]=Math.max(a[k],65);home();P.hop=8;hearts(8);face('happy',2000);say(a.name+' is back!');save()}
// ---- letters, gifts and updates
function petMail(){const t0=cfg.link?cfg.link.t0:0;let n=0;for(const m of mailbox())if(m&&m.id&&!S.got.includes(m.id)&&!(m.at>now())){S.got.push(m.id);if((m.t||0)>=t0){S.inbox.push(m);n++}}if(S.got.length>300)S.got=S.got.slice(-200);if(n)save()}
function deliver(){const a=A();if(letter||mode!=='home'||!a.born)return;const put=(k,v)=>{letter={k,v,x:P.x>(L+R)/2?L+14:R-24,y:P.y-5};P.hop=6;buzz(25)};
 if(S.inbox.length){const m=S.inbox[0];put(m.k==='note'?'letter':'gift',m);say(m.k==='note'?'You have mail!':'A present!');return}
 if(!TRY&&N&&N.update){let u='';try{u=N.update()}catch(e){}if(u){try{u=JSON.parse(u)}catch(e){u=0}if(u&&S.skip!==u.build+dayKey()){put('parcel',u);say('A parcel! An update');return}}}
 if(cfg.notes.length&&now()>S.nextNote){let left=cfg.notes.filter(x=>!S.seen.includes(x));if(!left.length){S.seen=[];left=cfg.notes}const t=S.seen.length||S.first?pick(left):left[0];S.first=1;S.seen.push(t);S.nextNote=now()+cfg.every*HOUR;S.inbox.push({id:'',k:'note',text:t,from:cfg.from,t:now()});save()}}
function card(text,small,btns){const e=$('note');e.textContent='';e.append(el('p','',text));if(small)e.append(el('small','',small));e.style.fontSize=text.length>150?'calc(var(--u)*5.5)':text.length>80?'calc(var(--u)*6.5)':'';e.style.display='flex';sayQ=[];sayT=0;$('say').style.opacity=0;mode='note';$('bar').hidden=true;e.onclick=btns?null:()=>{home();hearts(8);face('happy',1600)};if(btns){const d=el('div','foot');for(const[t,f]of btns)d.append(btn(t,f));e.append(d)}}
function openLetter(){const{k,v}=letter;letter=null;buzz(30);
 if(k==='parcel'){card('Update ready!',(v.news||'New things for your pet').slice(0,120),[['Later',()=>{S.skip=v.build+dayKey();save();home()}],['Install',()=>{save();card('Installing...','Your pets are safe');try{N.install()}catch(e){home()}}]]);return}
 S.inbox.shift();
 if(v.k==='egg'&&SPECIES[v.sp]){const nw=!S.eggs.includes(v.sp);if(nw)S.eggs.push(v.sp);else S.coins+=50;confetti(50);card(nw?'A '+SPECIES[v.sp]+' egg!':'50 coins!',(v.text||(nw?'Find it in the book':'You already had this egg'))+(v.from?' - '+v.from:''))}
 else if(v.k==='coins'){S.coins+=clamp(v.n|0,0,999);confetti(20);card(clamp(v.n|0,0,999)+' coins!',(v.text||'A little present')+(v.from?' - '+v.from:''))}
 else{S.letters.unshift({text:String(v.text||''),from:v.from||'',t:v.t||now()});S.letters=S.letters.slice(0,60);S.st.read++;page.mail=0;A().joy=clamp(A().joy+10);bond(3);card(String(v.text||''),v.from?'love, '+v.from:'with love')}
 checkEggs();save()}
// ---- touch. Everything important is a single tap or a rub, because HyperOS uses double tap itself
const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*VW,y:(e.clientY-r.top)/r.height*VH}};
const onPet=p=>Math.abs(p.x-P.x)<17&&p.y>P.y-42&&p.y<P.y+6,poopX=i=>[L+24,R-32,(L+R)/2+8][i];
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}touchAt=now();down={...pos(e),d:0};if(mode==='tray'||mode==='menu')home();else if(letter&&mode==='home'&&Math.abs(down.x-letter.x)<14&&Math.abs(down.y-letter.y)<13){down=null;openLetter()}};
cv.onpointermove=e=>{if(!down)return;touchAt=now();const p=pos(e),d=Math.hypot(p.x-down.x,p.y-down.y),a=A();down.d+=d;down.x=p.x;down.y=p.y;
 if(mode==='game'){P.tx=clamp(p.x,L+10,R-10);return}
 if(!a.born){if(mode==='home'&&Math.abs(p.x-P.x)<22){a.warm+=d*.12;rub+=d;if(rub>25){rub=0;hearts(1);buzz(10)}if(a.warm>=100)hatch()}return}
 if(!onPet(p)||mode!=='home'&&mode!=='bath')return;rub+=d;lastRub=now();
 if(mode==='bath'){a.clean=clamp(a.clean+d*.22);if(Math.random()<.5)add('bub',p.x+rnd(-5,5),p.y+rnd(-4,4),rnd(-.2,.2),rnd(-.5,-.1),30);if(a.clean>=100){S.st.baths++;home();say('Squeaky clean!');face('happy',1800);bond(3);hearts(6);granted('bath');checkEggs();save()}return}
 if(a.asleep)return;face('happy',500);if(rub>30){rub=0;hearts(2);a.joy=clamp(a.joy+1.5);bond(.5);buzz(8);if(S.want&&S.want.k==='cuddle'&&++cuddle>=5)granted('cuddle')}};
cv.onpointerup=cv.onpointercancel=e=>{if(!down)return;const t=down.d<4&&e.type==='pointerup',p=down,a=A();down=null;if(!t||mode!=='home')return;
 if(!a.born){say('Rub the egg to warm it');P.hop=2;return}
 for(let i=0;i<a.poops;i++)if(Math.abs(p.x-poopX(i))<9&&Math.abs(p.y-(P.y+1))<10&&!(onPet(p)&&Math.abs(P.x-poopX(i))<4)){a.poops--;earn(1);buzz(15);say('All tidy!',1200);for(let j=0;j<5;j++)add('bub',poopX(i)+rnd(-5,5),P.y,rnd(-.3,.3),rnd(-.6,-.2),20);save();return}
 if(onPet(p)){if(a.asleep){say('Zzz...');return}P.hop=6;face('happy',800);hearts(1);buzz(12)}
 else if(daysTogether()&&p.x>L-2&&p.x<L+34&&p.y>24&&p.y<46){say(daysTogether().n.toLocaleString('en')+' days together');hearts(3)}
 else if(!a.asleep&&!food){P.tx=clamp(p.x,L+14,R-14);idleAt=now()+4000}};
function hatch(){const a=A();a.born=S.t=now();S.nextNote=Math.min(S.nextNote||Infinity,now()+15000);S.nextWant=now()+5*6e4;boom(['#fff0d2','#ffd45e',EGGC[a.sp][1],'#fff']);confetti(40);hearts(10);buzz(80);say('Hi'+(cfg.her?' '+cfg.her:'')+"! I'm "+a.name,4500);face('happy',3500);P.hop=9;down=null;home();daily();save()}
// ---- drawing
const EGGC={midnight:['#4a4359','#6fe0cc'],cat:['#fff0d2','#f7b97f'],bunny:['#ffe3ea','#ff9fb8'],dog:['#f3dcc3','#b98263'],bear:['#e8c3a0','#935c48'],frog:['#d9f5df','#70c79a'],axolotl:['#ffd9e2','#ff7d9d'],penguin:['#dff1ff','#5d7fb8'],fox:['#ffd9b8','#ee7d4a'],hamster:['#fff3cf','#eda63c'],dragon:['#cdb8ec','#6f528f']};
function drawEgg(t,x,y,sp,crack){const[C,D]=EGGC[sp]||EGGC.cat;x=Math.round(x);for(let j=0;j<30;j++){const v=j/29*2-1,w=Math.sqrt(1-v*v)*(11+v*2.5);rect('#5b3a3a',x-w-1,y-29+j,w*2+2,1,t)}for(let j=0;j<29;j++){const v=j/29*2-1,w=Math.sqrt(1-v*v)*(11+v*2.5);for(let i=-Math.round(w);i<w;i++){const k=sp==='midnight'?0:sp.length+Object.keys(SPECIES).indexOf(sp),dot=k%3===0?(j%9<3&&(i+40+(j/9|0)*5)%10<4):k%3===1?(j>12&&j<19&&(i+j+40)%6<3):((i*i+(j-16)**2)%47<9);rect(dot?D:C,x+i,y-29+j,1,1,t);if(v>.5&&i>-w*.6||i>w*.72){t.fillStyle='#5b3a3a22';t.fillRect(x+i,y-29+j,1,1)}}}rect('#ffffffbb',x-6,y-23,2,4,t);
 for(let i=0;i<crack;i++)rect('#5b3a3a',x-9+i,y-15+[0,-1,-2,-1,0,1][i%6],1,1,t)}
const rect=(c,x,y,w,h,t=g)=>{t.fillStyle=c;t.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const GL=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function digits(t,str,x,y,k,c){t.fillStyle=c;for(const ch of str){if(ch===':'){t.fillRect(x,y+k,k,k);t.fillRect(x,y+3*k,k,k);x+=2*k;continue}const a=GL[+ch];for(let i=0;i<15;i++)if(a[i]==='1')t.fillRect(x+i%3*k,y+(i/3|0)*k,k,k);x+=4*k}return x}
function room(){const d=new Date(),h=d.getHours(),mi=d.getMinutes(),dt=daysTogether(),rm=S.room||cfg.room,key=[rm,h,mi,VW,VH,dt&&dt.n,0].join();if(key===bgKey)return;bgKey=key;bg.width=VW;bg.height=VH;const t=bg.getContext('2d'),[a,b,f,f2,ac,li]=ROOMS[rm]||ROOMS.peach;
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
 const tm=String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0');rect('#3b2540',L-2,11,40,16,t);rect('#fffaf0',L-1,12,38,14,t);digits(t,tm,L+1,14,2,'#3b2540');
 if(dt){const n=String(dt.n),w=14+n.length*4;rect('#3b2540',L-2,31,w,13,t);rect('#ffe3ea',L-1,32,w-2,11,t);art(t,'heart',L,34);digits(t,n,L+10,35,1,'#b92f50')}
 // plant and rug
 rect('#3c8a55',R-7,floorY-15,3,12,t);for(const[x,y]of[[-3,-3],[3,-6],[-4,-9],[2,-12],[-1,-15]]){rect('#5fb865',R-7+x,floorY-6+y,6,4,t);rect('#3c8a55',R-7+x,floorY-3+y,6,1,t)}rect('#3b2540',R-12,floorY-5,13,10,t);rect(ac,R-11,floorY-4,11,8,t);
 const cx=(L+R)/2;for(let y=-6;y<=6;y++){const w=44*Math.sqrt(1-y*y/42);rect(Math.abs(y)>4?li:ac,cx-w,VH-29+y,w*2,1,t);if(Math.abs(y)<4)rect(li,cx-w*.72,VH-29+y,w*1.44,1,t)}}
function egg(){const a=A(),x=P.x+(a.warm>20?Math.sin(fr*.5)*a.warm/60:0);g.fillStyle='#0003';g.fillRect(Math.round(P.x-10),P.y-1,20,2);if(a.warm>60){g.fillStyle='rgba(255,226,122,'+(.1+.12*Math.sin(fr*.3))+')';g.beginPath();g.arc(P.x,P.y-15,22,0,7);g.fill()}
 drawEgg(g,x,Math.round(P.y-P.hop),a.sp,a.warm>35?Math.min(18,(a.warm-30)/3):0);const y=P.y-44;rect('#3b2540',P.x-13,y,28,6);rect('#fff',P.x-12,y+1,26,4);rect('#f0506a',P.x-12,y+1,26*Math.min(1,a.warm/100),4)}
function weather(){if(!win||!win.wet)return;for(let i=0;i<14;i++){const x=win.x+(i*13+(win.snow?Math.round(Math.sin(fr*.05+i)*2):0)+64)%win.w,y=win.y+(i*7+fr*(win.snow?.35:1.7)*(1+i%3*.25))%(win.h-(win.snow?1:3));g.fillStyle=win.snow?'#fff':'#cfe9ff99';g.fillRect(Math.round(x),Math.round(y),1,win.snow?1:3)}}
let tl=0,running=true;
function tick(){fr++;const t=now(),dt=Math.min(t-tl,1000),a=A();tl=t;pass(dt/HOUR);talk();if(fr%200===0){save();if(mode==='home')bar()}if(fr%60===0&&mode==='home'){grow();petMail();daily();deliver()}
 room();g.drawImage(bg,0,0);weather();if(P.hop>0)P.hop=Math.max(0,P.hop-.8);
 if(!a.born){egg();particles();return}
 if(mode==='home'&&!a.asleep){
  if(food){food.y=Math.min(food.y+3,P.y-9);if(food.y>=P.y-9){const side=food.x>P.x?-1:1;P.tx=clamp(food.x+side*15,L+12,R-12);if(Math.abs(P.x-P.tx)<2){P.flip=-side;face('eat',300);food.n++;if(food.n%9===0){food.bites++;for(let i=0;i<4;i++)add('dot',food.x,food.y+5,rnd(-.6,.6),rnd(-.9,0),12,'#ffe0a8')}
    if(food.bites>=4){const k=food.k,fav=k===cfg.fav;a.food=clamp(a.food+(fav?28:20));a.joy=clamp(a.joy+(fav?10:3));bond(fav?3:1.5);hearts(fav?9:3);say(fav?'My favourite!':'Yum!',1600);face('happy',1600);if(!a.poopAt)a.poopAt=t+rnd(15,70)*6e4;food=null;granted('snack',k);save();bar()}}}}
  else if(t>idleAt&&t-lastRub>1500){P.tx=rnd(L+14,R-14);idleAt=t+rnd(3500,9000)}
  if(S.want&&t>S.want.until){S.want=null;S.nextWant=t+HOUR}
  const h=new Date().getHours();if(!S.want&&t>S.nextWant&&S.nextWant&&!letter&&!food&&(TRY||h>=8&&h<23))wish();
  if((h>=23||h<8)&&t-touchAt>25000&&a.energy<95&&!TRY){a.asleep=true;bar()}}
 if(mode==='bath'&&t>bathT)home();
 if(peek&&peek.wait&&t>peek.wait){peek.wait=0;P.tx=(L+R)/2;if(peek.n>=5)endPeek()}
 const sp=mode==='game'?3.4:mode==='peek'?3:food?1.4:.7,dx=P.tx-P.x,mv=Math.abs(dx)>sp&&!a.asleep&&mode!=='bath'&&mode!=='note';if(mv&&t-lastRub>600){P.x+=Math.sign(dx)*sp;P.flip=Math.sign(dx)}
 const step=mv?1+(fr>>2)%2:0,low=NEEDS.find(k=>a[k]<30);
 let fc=a.asleep?'sleep':t<P.until?P.face:low&&mode==='home'?'sad':fr%70<3?'blink':'idle';if(mode==='bath'&&t-lastRub<400)fc='happy';
 if(game){if(t>game.next){game.next=t+rnd(380,650);game.items.push({x:rnd(L+8,R-8),y:-8,v:rnd(1.1,1.9)+game.score*.02,k:Math.random()<.24?'drop':'heart'})}
  game.items=game.items.filter(i=>{i.y+=i.v;if(i.y>P.y-32&&i.y<P.y-8&&Math.abs(i.x-P.x)<15){if(i.k==='heart'){game.score++;hearts(1);face('happy',350);buzz(10)}else{game.score=Math.max(0,game.score-2);face('sad',600);buzz(35)}return false}return i.y<VH})}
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
function particles(){parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;if(--p.life<0)return false;const x=Math.round(p.x),y=Math.round(p.y);if(p.k==='mini')art(g,'mini',x,y);else if(p.k==='dot')rect(p.c,x,y,2,2);else if(p.k==='coin'){rect('#eda63c',x-2,y-2,5,5);rect('#ffd45e',x-1,y-2,3,4)}else if(p.k==='spark'){const n=p.life%8<4?1:2;rect(p.c,x-n,y,n*2+1,1);rect(p.c,x,y-n,1,n*2+1);rect('#fff',x,y,1,1)}else if(p.k==='bub'){rect('#fff',x-2,y-1,5,3);rect('#fff',x-1,y-2,3,5);rect('#c8ecfb',x,y,2,2)}else{rect('#fff',x,y,4,1);rect('#fff',x+2,y+1,1,1);rect('#fff',x+1,y+2,1,1);rect('#fff',x,y+3,4,1)}return true});
 if(burst>0){g.fillStyle='rgba(255,255,255,'+burst/10+')';g.fillRect(0,0,VW,VH);g.strokeStyle='#ffe27a';g.lineWidth=2;g.beginPath();g.arc(P.x,P.y-16,(10-burst)*7,0,7);g.stroke();burst--}}
let timer=0,ok=0;const loop=()=>{timer=0;if(!running)return;try{tick();if(ok<20&&++ok===20&&!TRY&&N&&N.ok)N.ok()}catch(e){console.error(e)}timer=setTimeout(loop,50)};
window.petPause=()=>{running=false;clearTimeout(timer);timer=0;save()};
window.petResume=()=>{if(running&&timer)return;running=true;touchAt=tl=now();hello();if(!timer)loop()};
window.petConfig=s=>{const old=cfg;cfg=readConfig(s!==undefined?s:get('config'));bgKey='';const a=S.pets[0];a.name=cfg.petName;if(TRY||!a.born&&S.pets.length===1){a.sp=cfg.species;a.coat=cfg.coat;S.eggs=S.eggs.filter(e=>e!==old.species);if(!S.eggs.includes(cfg.species))S.eggs.unshift(cfg.species)}if(TRY)S.room='';if(!S.rooms.includes(cfg.room))S.rooms.push(cfg.room);S.nextNote=Math.min(S.nextNote,now()+cfg.every*HOUR);if(mode==='home')bar();petMail()};
window.petReset=()=>{S=fresh();letter=food=game=peek=null;parts=[];page={};P.x=P.tx=(L+R)/2;home();save();say('Rub the egg to warm it',4000)};
window.petMail=petMail;
window.petUpdateFailed=t=>{if(mode==='note'){home();say(t||'The update did not work',4000)}};
document.addEventListener('visibilitychange',()=>document.hidden?petPause():petResume());
addEventListener('message',e=>{const d=e.data||{};if(!TRY)return;if(d.config)petConfig(JSON.stringify(d.config));if(d.egg)petReset();if(d.mail){if(!A().born){A().warm=100;hatch()}home();letter=null;S.inbox.unshift({id:'',t:now(),...d.mail});deliver()}if(d.grow&&A().born){if(A().stage>1){A().stage=0;A().form='';A().born=now()}else A().born=now()-GROW[A().stage+1]*DAY-1000;home();grow()}});
addEventListener('resize',layout);
if(TRY||Q.has('test'))window.petTest={P,openLetter,deliver,menu,wish,grow,pass,checkEggs,get S(){return S},get A(){return A()},get mode(){return mode},get letter(){return letter},get L(){return L},get VW(){return VW},get VH(){return VH}};
layout();tl=now();home();hello();loop();if(!A().born)say('Rub the egg to warm it',5000);if(TRY&&parent!==window)parent.postMessage('ready','*');
}
