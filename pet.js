// Shared art: everything is drawn from code onto a small pixel grid, then scaled up.
const SPECIES={midnight:'Black cat',cat:'Cat',bunny:'Bunny',dog:'Dog',bear:'Bear',frog:'Frog',axolotl:'Axolotl',penguin:'Penguin',fox:'Fox',hamster:'Hamster',dragon:'Dragon',redpanda:'Red panda',koala:'Koala',axo:'Dark axolotl',pup:'Puppy',monkey:'Monkey',hammy:'Tiny hamster'};
const STARTERS=Object.keys(SPECIES).filter(k=>!['dragon','redpanda','koala','axo','pup','monkey','hammy'].includes(k));
// Goals hand out the other eggs, in this order. The dragon is secret: only a gift from the sender page unlocks it.
const GOALS=[{k:'streakBest',n:3,t:'Visit 3 days in a row'},{k:'caught',n:60,t:'Catch 60 hearts'},{k:'baths',n:6,t:'Give 6 baths'},{k:'grown',n:1,t:'Raise a pet to grown-up'},{k:'read',n:8,t:'Read 8 letters'},{k:'peek',n:12,t:'Guess right 12 times in Which way'},{k:'wish',n:15,t:'Grant 15 wishes'},{k:'spark',n:1,t:'Raise a Sparkle grown-up'},{k:'grown',n:3,t:'Raise 3 grown-ups'}];
const eggGoal=(sp,starter)=>['dragon','redpanda','koala','axo','pup','monkey','hammy'].includes(sp)?null:GOALS[STARTERS.filter(k=>k!==starter).indexOf(sp)];
const FORMS={sparkle:'Sparkle',sunny:'Sunny',rascal:'Rascal'};
const NAMES=['Pip','Noodle','Biscuit','Bean','Olive','Pepper','Waffle','Tofu','Poppy','Fudge','Kiwi','Miso','Pudding','Clover','Nori','Peanut','Ziggy','Mango','Dumpling','Button'];
const PRICE={bow:15,flower:15,beanie:30,party:30,scarf:40,crown:80,halo:100,room:60,berry:90,frog:90,bee:110,shark:140};
// main, shade, belly, outline, accent
const COATS={cream:['#fff0d2','#f0cfa0','#fffaf0','#5b3a3a','#f7a8a0'],peach:['#ffbe8f','#ee9468','#ffe6cc','#5c2f33','#ff8f8f'],
rose:['#ffb3c7','#ee87a6','#ffe3ea','#5e2a48','#ff7d9d'],mint:['#a9e8bf','#70c79a','#e4fbe6','#24504a','#ff9fa0'],
sky:['#a9d6f7','#76acdf','#e6f5ff','#2a3f6b','#ff9fb5'],cocoa:['#b98263','#935c48','#e8c3a0','#3f2430','#f0a08c'],ink:['#5d587c','#423d60','#8d88ae','#1d1a33','#f590a8']};
// Animals with colours of their own, whatever coat is picked: main, shade, belly, outline, accent, eyes
const OWN={midnight:['#393445','#262230','#f6f1ff','#0f0c17','#ff93ad','#6fe0cc'],redpanda:['#cf6238','#93402a','#fff1e0','#3a1a1c','#f7a8a0']};
const ROOMS={peach:['#ffd9b8','#ffcaa0','#c9785c','#a95d4b','#ff8c7a','#fff3e0'],mint:['#c5ead6','#b0dec6','#7a9a78','#5f8064','#ff9d8a','#f5fff5'],
lilac:['#dccbf5','#cdb8ec','#8a6bab','#6f528f','#ffa9c4','#fbf5ff'],night:['#465184','#3b4574','#5a4470','#463559','#ffc36b','#dfe6ff']};
const PAL={r:'#f0506a',R:'#b92f50',g:'#5fb865',G:'#3c8a55',y:'#ffd45e',Y:'#eda63c',w:'#ffffff',c:'#fbe9cf',b:'#b9753f',B:'#7d4730',k:'#3b2540',p:'#ff9fb8',P:'#e06f93',o:'#ff9860',s:'#8fd3f5',S:'#5aa7dc',n:'#2f4a45',l:'#c9bdf0',L:'#9384cf'};
const ART={
strawberry:['....gg.g..','...gGggg..','..rrgGrr..','.rrrrrrrr.','.rwrrrwrr.','.rrrrrrrr.','.rrrwrrrR.','..rrrrwR..','...rrrR...','....rR....'],
sushi:['..........','..oooooo..','.oowoowoo.','.ooowoowo.','.ooowoowoo','.wwwnnwwww','.wwwnnwwww','.wwwnnwwww','..wwnnwww.','..........'],
cookie:['...bbbb...','.bbbbbbbb.','.bbkbbbbb.','bbbbbbkbbB','bbbbbbbbbB','bkbbkbbbbB','bbbbbbbkbB','.bbbbbbbB.','.bbkbbbBB.','...BBBB...'],
pizza:['.BbbbbbbB.','.bbbbbbbb.','.yyyyyyyy.','.yyrryyyy.','..yrryyy..','..yyyyry..','...yyyy...','...ygyy...','....yy....','....Y.....'],
boba:['.....RR...','.....R....','.wwwwRww..','.sssssss..','..cbbbc...','..bbbbb...','..bbbbb...','..kbkbb...','..bkbkb...','...bbb....'],
dumpling:['..........','....cc....','...cBcc...','..ccBcBc..','.cccccccc.','cccccccccc','cccccccccb','cckcccckcb','.cccccccb.','..bbbbbb..'],
star:['....yy....','....yy....','...yyyy...','yyyyyyyyyy','.yyyyyyyY.','..yyyyyY..','..yyyyyY..','.yyyYYyyY.','.yyY..YyY.','..........'],
bubble:['...ssss...','..sswwss..','.sswsssss.','.swsssssS.','.sssssssS.','.ssssssSS.','..ssssSS..','...SSSS...','.ss.......','.ss....s..'],
moon:['...yyy....','..yyy.....','.yyy......','.yyy......','.yyy......','.yyyy...y.','.Yyyyyyyy.','..Yyyyyy..','...YYYY...','..........'],
bow:['..........','rr......rr','rrrr..rrrr','rRrrrrrrRr','rrRrRRrRrr','rrRrRRrRrr','rRrrrrrrRr','rrrr..rrrr','rr......rr','..........'],
heart:['.rr..rr.','rwrrrrrr','rrrrrrrr','rrrrrrrR','.rrrrrR.','..rrrR..','...rR...'],
mini:['p.p','ppp','.p.'],
drop:['..s..','..s..','.sws.','sssss','sssSS','.sSS.'],
egg:['...wwww...','..wwwwww..','..wwyyww..','.wwwyywww.','.wwwwwwww.','wppwwwwwyw','wppwwppwww','.wwwwppwc.','.cwwwwwcc.','..cccccc..'],
book:['BBBBBBBBB.','BrrrrrrrB.','BrrwrwrrBw','BrwwwwwrBw','BrwwwwwrBw','BrrwwwrrBw','BrrrwrrrBw','BrrrrrrrBw','BBBBBBBBBw','.wwwwwwww.'],
coin:['..yyyyyy..','.yywwyyyY.','yywyyyyyYY','yyyyrryryY','yyyrrrrryY','yyyrrrrryY','yyyyrrryyY','yYyyyryyYY','.YYyyyyYY.','..YYYYYY..'],
bag:['...BBBB...','..B....B..','.pppppppp.','.pppppppp.','.pprppprp.','.pprrrrpp.','.ppprrppp.','.pppppppP.','.PPPPPPPP.','..........'],
mail:['..........','PPPPPPPPPP','PwPppppPwP','PwwPppPwwP','PwwwrrwwwP','PwwwrrwwwP','PwwwwwwwwP','PwwwwwwwwP','PPPPPPPPPP','..........'],
bars:['..........','.......gg.','.......gg.','...yy..gg.','...yy..gg.','rr.yy..gg.','rr.yy..gg.','rr.yy..gg.','rr.yy..gg.','..........'],
poop:['....b.....','...bb.....','..bbbb....','..bbbbb...','.bbbbbbb..','.bkbbkbb..','bbbbbbbbb.','bBBBBBBBb.'],
parcel:['BBBBBrrBBBBB','BbbbbrrbbbbB','rrrrrrrrrrrr','BbbbbrrbbbbB','BbbbbrrbbbbB','BbbbbrrbbbbB','BbbbbrrbbbbB','BBBBBrrBBBBB'],
gift:['..rr....rr..','...rr..rr...','.LLLLrrLLLL.','.LLLLrrLLLL.','..lllrrlll..','..lllrrlll..','..lllrrlll..','..LLLrrLLL..'],
letter:['PPPPPPPPPPPPPP','PwPppppppppPwP','PwwPppppppPwwP','PwwwPprrpPwwwP','PwwwwrrrrwwwwP','PwwwwwrrwwwwwP','PwwwwwwwwwwwwP','PwwwwwwwwwwwwP','PPPPPPPPPPPPPP']};
const FOODS=['strawberry','sushi','cookie','pizza','boba','dumpling'];
const HATS=['none','bow','flower','beanie','party','crown','scarf','halo','berry','frog','bee','shark','pirate'];
const HATNAME={none:'Nothing',bow:'Bow',flower:'Flower',beanie:'Beanie',party:'Party hat',crown:'Crown',scarf:'Scarf',halo:'Halo',berry:'Berry suit',frog:'Frog suit',bee:'Bee suit',shark:'Shark suit',pirate:'Pirate hat'};
const DEFAULTS={petName:'Mochi',species:'midnight',coat:'cream',room:'peach',fav:'strawberry',her:'',from:'',since:'',every:6,
notes:null};
// Written by the pet itself, for everybody who did not get letters of their own
const PETNOTES=['You make ordinary days feel like a holiday.','I kept your spot warm. I also napped in it.','Drink some water. I had some too. Most of it is on the floor.','Today I looked out of the window for you. No news. One bird.','Reminder: somebody is thinking about you right now. It is me.','I practised my serious face. It did not work.','If today was long, you may borrow my rug.','I counted my paws again. Still four. All good here.','You smell like outside. Tell me everything.','I had a dream about snacks. You were in it. You had the snacks.','Being brave is easier with a nap first.','I hid something for you. I forgot where. It was love, I think.','You are my favourite big one.','I heard a noise. I was very brave. It was me.','Did you eat something? Something nice? Is there any left?','Nothing happened today and it was lovely.','I would share my bowl with you. The left side.','Stretch. No, longer. Now yawn. See?','I told the plant about you. It agrees.','If you are sad, sit here. I am soft for a reason.','You did a lot today. I watched. Well done.','I looked at the moon. It is round, like dinner.','My tail did a thing without me again.','Tomorrow I will do something important. Today I will lie here.'];
const OLDNOTES=['You make ordinary days feel like a holiday.','Drink some water, pretty lady.','Reminder: somebody is thinking about you right now.'];
DEFAULTS.notes=PETNOTES;const ownNotes=n=>n.length===PETNOTES.length&&n.every((x,i)=>x===PETNOTES[i]);
function art(g,name,x,y){const a=ART[name];for(let j=0;j<a.length;j++)for(let i=0;i<a[j].length;i++){const c=PAL[a[j][i]];if(c){g.fillStyle=c;g.fillRect(x+i|0,y+j|0,1,1)}}}
const spriteCache=new Map();
// A 48x48 sprite; feet stand on y=43. face: idle blink happy sad eat sleep. step: 0,1,2
function petSprite(o){
 const Z=o.size===undefined?(o.baby?0:2):o.size,wag=o.wag|0,twitch=o.ear|0,key=[o.species,o.coat,o.face,o.step,o.hat,Z,!!o.dirty,o.form,wag,twitch].join();if(spriteCache.has(key))return spriteCache.get(key);if(spriteCache.size>500)spriteCache.clear();
 const N=48,G=new Array(N*N).fill(null),[M,S,B,O,A,I]=OWN[o.species]||COATS[o.coat]||COATS.cream,cat=o.species==='cat'||o.species==='midnight',mid=o.species==='midnight';
 const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<N&&y<N)G[y*N+x]=c};
 const ell=(cx,cy,rx,ry,c,shade)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const u=(x-cx)/rx,v=(y-cy)/ry;if(u*u+v*v<=1)set(x,y,shade&&(u*.35+v)>.62?shade:c)}};
 const outline=()=>{const add=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!G[y*N+x]&&((x&&G[y*N+x-1]&&G[y*N+x-1]!==O)||(x<N-1&&G[y*N+x+1]&&G[y*N+x+1]!==O)||(y&&G[y*N+x-N]&&G[y*N+x-N]!==O)||(y<N-1&&G[y*N+x+N]&&G[y*N+x+N]!==O)))add.push(y*N+x);for(const i of add)G[i]=O};
 const b=Z===0,X=23.5,hr=[9.5,11,12.5][Z],hh=[8,9,10][Z],by=[38,37,36][Z],hy=by-[7,8.5,10][Z],panda=o.species==='redpanda',sp=panda?'fox':o.species,sq=o.step===2?1:0;
 // tail + ears sit behind the head
 if(cat)for(let i=0;i<8;i++)ell(X+(b?6:8)+i*.7,by+2-i*(b?.8:1.3)+(wag&&i>3?i-3:0),1.6,1.6,i>5?(mid?B:S):M);
 if(sp==='dog')for(let i=0;i<5;i++)ell(X+(b?6:8)+i*(wag?1.1:.7),by-i*(wag?.7:1),1.8,1.8,M);
 if(sp==='bunny')ell(X+(b?6:9),by+2,2.6,2.6,B);
 if(sp==='fox')for(let i=0;i<9;i++)ell(X+(b?5:7)+i*.9,by+2-i*(wag?.7:1.1),1.6+Math.sin(i/8*3)*1.9,1.6+Math.sin(i/8*3)*1.9,panda?(i%3===2?'#f0b07a':M):i>6?B:M);
 if(sp==='dragon'){for(let i=0;i<8;i++)ell(X+(b?5:7)+i*.9,by+4-i*(wag?.4:.8),2.4-i*.2,2.2-i*.2,i>6?A:M);for(const d of[-1,1])for(let i=0;i<7;i++)for(let k=0;k<7-i;k++)set(X+d*((b?6:8)+i),by-4-i*.6+k-wag,k===0?S:A)}
 if(sp==='axolotl')for(let i=0;i<7;i++)ell(X+7+i,by+3-i*.3-(wag&&i>3?1:0),2.4-i*.2,2.6-i*.1,M);
 const hy0=hy;for(const d of[-1,1]){const x=n=>X+d*n,hy=hy0+(twitch&&d>0?1:0);
  if(cat){const h=b?7:9;for(let i=0;i<h;i++)for(let k=0;k<=i*.8;k++)set(x(hr-2-k+(h-i)*.12),hy-hh-(b?2:3)+i+1,(k>1&&k<i*.8-1.2&&i>3)?A:M)}
  if(sp==='bunny'){const l=b?6:9;ell(x(5),hy-hh-l+4,3.1,l,M);ell(x(5),hy-hh-l+5,1.3,l-3,A)}
  if(sp==='fox'){const h=b?8:11;for(let i=0;i<h;i++)for(let k=0;k<=i*.75;k++)set(x(hr-2-k+(h-i)*.18),hy-hh-(b?3:4)+i+1,i<3?S:(k>1&&k<i*.75-1.2&&i>4)?A:M)}
  if(sp==='hamster'){ell(x(hr-4),hy-hh+1.5,3.2,3.2,M);ell(x(hr-4),hy-hh+1.8,1.5,1.5,A)}
  if(sp==='dragon')for(let i=0;i<(b?5:7);i++)for(let k=0;k<=i*.45;k++)set(x((b?4:5)+(7-i)*.4+k),hy-hh-(b?3:5)+i+1,i%3===2?'#eda63c':'#ffe27a');
  if(sp==='penguin')ell(x(b?6.5:9),by-1+wag,1.8,b?3.5:5,S);
  if(sp==='bear'){ell(x(hr-3),hy-hh+2,4.2,4.2,M);ell(x(hr-3),hy-hh+2,2,2,A)}
  if(sp==='frog'){ell(x(hr-5.5),hy-hh+1,4.4,4.2,M)}
  if(sp==='axolotl')for(let j=-1;j<2;j++)for(let i=0;i<(b?5:7);i++)ell(x(hr-1+i*.9),hy+j*4-i*(j<1?.55:-.2)-1,1.5-i*.09,1.4,i>3?'#ff6f92':A);
 }
 ell(X-(b?3:4),by+(b?4:6)-(o.step===1?1:0),b?2.4:3.2,2,mid?B:S);ell(X+(b?3:4),by+(b?4:6)-(o.step===2?1:0),b?2.4:3.2,2,mid?B:S);
 ell(X,by,b?6:8,b?5:7,M,S);mid?ell(X,by-1,b?2.4:3.4,b?2.6:4,B):ell(X,by+1,b?3.6:5,b?3:5,B);
 outline();
 ell(X,hy+sq,hr+1,hh+1,O);ell(X,hy+sq,hr,hh,M,S);
 if(sp==='penguin'){for(const d of[-1,1])ell(X+d*(b?3.6:4.8),hy+1+sq,b?4.6:6,b?5:6.4,B);ell(X,hy+4+sq,b?6:8,b?3.4:4.6,B)}
 if(sp==='fox')for(const d of[-1,1])ell(X+d*(hr-5),hy+4.5+sq,4.4,hh-6.2,B);
 if(sp==='hamster')for(const d of[-1,1])ell(X+d*(hr-4),hy+3.5+sq,b?3.4:4.4,b?3:4,B);
 if(sp==='dragon')ell(X,hy+4+sq,b?4.4:5.8,b?2.6:3.5,B);
 if(sp==='frog')for(const d of[-1,1])ell(X+d*(hr-5.5),hy-hh+2+sq,3.6,3.4,M);
 if(sp==='dog'){for(const d of[-1,1]){ell(X+d*(hr-1),hy-1,3.8,b?6:8,O);ell(X+d*(hr-1),hy-1,2.8,b?5:7,S)}ell(X+5,hy-2,4,4,B)}
 if(sp==='bear'||sp==='dog'||cat)ell(X,hy+4+sq,b?3.6:4.8,b?2.4:3.2,B);
 if(sp==='cat')for(const i of[-3,0,3])for(let k=0;k<3;k++)set(X+i,hy-hh+1+k+sq,S);
 const fy=hy+1+sq,e=b?(mid?4.6:4):6,K='#2c1b34',E=I||K,V=mid?'#77708c':O;
 for(const d of[-1,1]){const ex=Math.round(X+d*e-(d<0?.5:.5)),ey=sp==='frog'?hy-hh+3+sq+(b?1:0):fy-2;
  if(o.face==='idle'||o.face==='eat'||o.face==='sad'){if(I){for(let i=-2;i<3;i++)for(let j=-1;j<3;j++)if(Math.abs(i)<2||j===0||j===1)set(ex+i,ey+j,I);for(let j=-1;j<3;j++)set(ex,ey+j,K);set(ex-1,ey-1,'#fff')}else for(let i=0;i<3;i++)for(let j=0;j<4;j++)if(!((i===0||i===2)&&(j===0||j===3)&&b))set(ex-1+i,ey-1+j,K);if(!I){set(ex-1,ey-1,'#fff');set(ex,ey-1,'#fff');set(ex+1,ey+2,'#8a6a92')}if(o.face==='sad')set(ex+d,ey-3,V),set(ex,ey-4,V),set(ex-d,ey-4,V)}
  else if(o.face==='happy'){set(ex-2,ey+1,E);set(ex-1,ey,E);set(ex,ey-1,E);set(ex+1,ey,E);set(ex+2,ey+1,E)}
  else{for(let i=-2;i<3;i++)set(ex+i,ey+1+(Math.abs(i)<2?1:0),E)}
  const cx=X+d*(e+3);for(let i=-1;i<2;i++){set(cx+i,fy+3,A);if(i)set(cx+i*.6,fy+4,A)}}
 const m=Math.round(X),my=fy+3;
 if(sp==='penguin'){for(let j=0;j<3;j++)for(let i=-2+j;i<2-j+(j===2?1:0);i++)set(m+i,my-1+j,j?'#ee9a3c':'#ffb84d')}else if(sp!=='frog'&&sp!=='axolotl'&&sp!=='dragon'){set(m,my-1,sp==='bunny'||cat?'#e8627f':K);set(m-1,my-1,sp==='bunny'||cat?'#e8627f':K)}
 if(o.face==='eat'){for(let i=-2;i<2;i++)for(let j=0;j<3;j++)set(m+i,my+j,j===2?'#ff7d8f':K)}
 else if(o.face==='happy'){for(let i=-2;i<2;i++){set(m+i,my,K);if(i>-2&&i<1)set(m+i,my+1,'#ff7d8f')}}
 else if(o.face==='sad'){set(m-2,my+2,K);set(m-1,my+1,K);set(m,my+1,K);set(m+1,my+2,K)}
 else{set(m-3,my,K);set(m-2,my+1,K);set(m-1,my,K);set(m,my,K);set(m+1,my+1,K);set(m+2,my,K)}
 if(sp==='dragon'){set(m-2,my-1,S);set(m+1,my-1,S)}
 if(o.form==='sparkle')for(const[x,y]of[[0,-2],[-1,-1],[0,-1],[1,-1],[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1],[0,1],[1,1],[0,2]])set(m+x-(sp==='cat'?0:0),hy-hh+4+y+sq,Math.abs(x)+Math.abs(y)<2?'#fff6c4':'#ffd45e');
 if(o.form==='sunny'){for(const d of[-1,1])for(const[x,y]of[[-1,0],[1,0],[-1,1],[0,1],[1,1],[0,2]])set(X+d*(e+3)+x,fy+2+y,'#ff6f8f');for(const[x,y]of[[-1,0],[1,0],[-1,1],[0,1],[1,1],[0,2]])set(m+x,by+y,'#ff6f8f')}
 if(o.form==='rascal'){for(const[x,y]of[[0,0],[0,-1],[1,-2],[2,-3],[3,-3],[-1,-2],[-2,-2]])set(m+x,hy-hh+y+sq,y<-1?'#5fb865':'#3c8a55');set(m+1,my+1,'#fff');set(m+1,my+2,'#fff');for(let i=0;i<4;i++)set(X+e-3+i,fy-5-i*.5,V),set(X-e+3-i,fy-5-i*.5,V)}
 if(o.dirty)for(const[x,y]of[[-8,-4],[6,-6],[9,2],[-4,8],[3,11],[-9,3]]){set(X+x,hy+y,'#8b6a4a');set(X+x+1,hy+y,'#8b6a4a');set(X+x,hy+y+1,'#8b6a4a')}
 const T=hy-hh+sq,H=o.hat,stamp=(n,x,y)=>ART[n].forEach((r,j)=>[...r].forEach((c,i)=>PAL[c]&&set(x+i,y+j,PAL[c])));
 if(H==='bow')stamp('bow',m+(b?0:3),T-5);
 if(H==='flower'){for(const[x,y]of[[0,-3],[3,-1],[2,2],[-2,2],[-3,-1]])ell(m+7+x,T+1+y,1.8,1.8,'#fff');ell(m+7,T+1,1.6,1.6,'#ffd45e')}
 if(H==='beanie'){ell(X,T+2,hr-3,6,'#ef5f6e');for(let x=-hr+3;x<=hr-3;x++)for(let y=3;y<7;y++)set(X+x,T+y,x%2|0?'#fff3e0':'#f3d3c0');for(let x=-hr;x<=hr;x++)for(let y=7;y<9;y++){};ell(X,T-5,2.6,2.6,'#fff3e0')}
 if(H==='party')for(let i=0;i<11;i++)for(let k=-i*.5;k<=i*.5;k++)set(X+k,T-9+i,(i+(k|0))%4<2?'#7cc7f0':'#ffd45e');
 if(H==='crown')for(let i=-6;i<=6;i++)for(let j=0;j<6;j++)if(j>2||Math.abs(i)%4===0&&j>0||(Math.abs(i)%4===1||Math.abs(i)%4===3)&&j>1)set(X+i,T-3+j,j===4&&i%3===0?'#f0506a':j===5?'#eda63c':'#ffd45e');
 if(H==='scarf'){ell(X,hy+hh+1,b?7:9,2.2,'#e8506a');for(let j=0;j<6;j++)for(let i=0;i<4;i++)set(X+3+i,hy+hh+2+j,j%2?'#e8506a':'#ffd9b8')}
 if(H==='halo')for(let a=0;a<40;a++)set(X+Math.cos(a)*7,T-6+Math.sin(a)*2,'#ffe27a');
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');
 G.forEach((v,i)=>{if(v){g.fillStyle=v;g.fillRect(i%N,i/N|0,1,1)}});spriteCache.set(key,c);return c}
function readConfig(s){let c={};try{c=JSON.parse(s||'{}')||{}}catch(e){}const o={...DEFAULTS};for(const k in DEFAULTS)if(typeof c[k]===typeof DEFAULTS[k])o[k]=c[k];
 if(!Array.isArray(o.notes))o.notes=[];if(o.notes.length===3&&o.notes.every((x,i)=>x===OLDNOTES[i]))o.notes=PETNOTES;o.notes=o.notes.map(String).filter(x=>x.trim()).slice(0,200);if(c.link&&/^[\w.-]+\/[\w.-]+$/.test(c.link.repo||'')&&c.link.key)o.link={repo:c.link.repo,key:c.link.key,t0:+c.link.t0||0};if(!STARTERS.includes(o.species))o.species='cat';if(!COATS[o.coat])o.coat='cream';if(!ROOMS[o.room])o.room='peach';if(!FOODS.includes(o.fav))o.fav='strawberry';if(!(o.every>0))o.every=6;return o}
