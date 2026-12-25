// a slow pair: only ONE of the two moves at any time, with a pause before every press
const S=require('./sim.js');
const DT=1/60,W=S.COLS,N=W*S.ROWS;
const PAUSE=+process.argv[2]||.3;
function run(lv,seed,solo,pause=PAUSE){let a=seed;const rnd=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const s=S.fresh(lv,solo);S.start(s,lv);const ids=s.pl.map((_,i)=>i);const tick=()=>{S.step(s,DT,rnd);ids.forEach(i=>S.whack(s,i));if(s.phase==='dead'||s.phase==='win'||s.t>900)throw s.phase};
 const adj=c=>[c-W,c+W,c-1,c+1].filter(n=>n>=0&&n<N&&Math.abs((n%W)-(c%W))<2);
 const cellOf=i=>Math.floor(s.pl[i].y)*W+Math.floor(s.pl[i].x);
 const bfs=i=>{const st=cellOf(i),d={[st]:null},q=[st];for(const c of q)for(const n of adj(c))if(!(n in d)&&S.tile(lv,n)==='.'){d[n]=c;q.push(n)}return d};
 const stand=(i,c)=>{const d=bfs(i);let b=-1,bl=99;for(const n of adj(c))if(n in d){let l=0,k=n;while(d[k]!==null){k=d[k];l++}if(l<bl){bl=l;b=n}}return b<0?null:{n:b,l:bl,d}};
 const wait=t=>{for(let k=0;k<t;k+=DT)tick()};
 const go=(i,c)=>{for(;;){const ep=s.ep,w=stand(i,c);if(!w)return false;const path=[];for(let k=w.n;k!==null;k=w.d[k])path.unshift(k);
   for(const k of path){let g=0;while(s.ep===ep&&Math.hypot((k%W)+.5-s.pl[i].x,Math.floor(k/W)+.5-s.pl[i].y)>.12){S.walk(lv,s.pl[i],((k%W)+.5-s.pl[i].x)*4,(Math.floor(k/W)+.5-s.pl[i].y)*4,DT);tick();if(g++>400)throw 'stuck'}if(s.ep!==ep)break}
   if(s.ep!==ep)continue;s.pl[i].dx=(c%W)-(w.n%W);s.pl[i].dy=Math.floor(c/W)-Math.floor(w.n/W);wait(pause);if(s.ep!==ep)continue;if(S.target(lv,s.pl[i])!==c)throw 'target '+c+' '+S.target(lv,s.pl[i]);return true}};
 const cells=f=>[...Array(N).keys()].filter(f),near=(i,cs)=>cs.map(c=>[c,stand(i,c)]).filter(e=>e[1]).sort((a,b)=>a[1].l-b[1].l)[0]?.[0];
 const press=(i,c)=>{const e=s.evn;S.grab(s,i,c);const k=s.ev.at(-1);if(k[1]==='no'||k[1]==='wrong')throw k[1]+' '+S.tile(lv,c)+' '+s.pl[i].h+' on '+s.cells[c]};
 const plain=()=>cells(c=>S.tile(lv,c)==='#'&&!s.cells[c]);
 const busy=i=>s.pl[i].h!=='';
 const drop=i=>{while(busy(i)){const c=near(i,plain());if(go(i,c))press(i,c)}};
 // move what i holds to a cell in set(); returns holder
 const carry=(i,set)=>{for(let g=0;g<30;g++){const c=near(i,set());if(c!==undefined){if(!go(i,c))continue;press(i,c);return[i,c]}
   const o=1-i;if(busy(o))drop(o);const sh=plain().filter(c=>stand(0,c)&&stand(1,c));const h=near(i,sh);if(h===undefined){throw'nohand'}if(!go(i,h))continue;press(i,h);if(go(o,h)){press(o,h);i=o}else{go(i,h);press(i,h)}}throw 'carry'};
 const pick=set=>{for(let g=0;g<30;g++){const cs=set();if(!cs.length){wait(.2);g+=.5;continue}for(const i of ids){const c=near(i,cs);if(c===undefined)continue;if(busy(i))drop(i);if(!go(i,c))break;press(i,c);return i}}throw 'pick'};
 const T=t=>()=>cells(c=>S.tile(lv,c)===t&&!s.cells[c]);
 const mash=(c,k)=>{while(S.work(s,c)===k){const i=ids.find(i=>stand(i,c));if(!go(i,c))continue;const ep=s.ep;while(S.work(s,c)===k&&s.ep===ep){S.act(s,i,c);wait(.16)}}};
 const chopped=k=>{const i=pick(T(k)),[,c]=carry(i,T('C'));mash(c,'切');return pick(()=>[c])};
 const cook=()=>{for(;;){if(!s.orders.length){tick();continue}const o=s.orders[0].r;
  while(S.LV[lv].plates!=null&&!s.clean){const i=pick(()=>s.dirty?T('R')():[]);const[,c]=carry(i,T('W'));mash(c,'洗');const j=pick(()=>[c]);carry(j,T('P'))}
  let i=pick(T('P')),dish;[i,dish]=carry(i,plain);const onto=i=>carry(i,()=>[dish]);
  for(const p of [...o].sort((a,b)=>'KTBMN'.indexOf(a)-'KTBMN'.indexOf(b))){
   if(p==='B'){onto(pick(T('b')));continue}
   if(p==='K'||p==='T'){onto(chopped(p.toLowerCase()));continue}
   let j=p==='M'?chopped('m'):pick(T('n'));const pots=()=>cells(c=>S.tile(lv,c)==='S'&&s.cells[c]==='o');
   if(!pots().length){drop(j);const q=pick(T('G'));carry(q,T('S'));j=pick(()=>cells(c=>s.cells[c]===(p==='M'?'c':'n')&&S.tile(lv,c)!=='S'))}
   const[,st]=carry(j,pots);while(S.COOK[s.cells[st][1]])tick();if(s.cells[st]==='ox')throw 'burnt';[j]=onto(pick(()=>[st]));if(s.pl[j].h!=='o')throw 'pour '+s.pl[j].h;carry(j,T('S'))}
  i=pick(()=>[dish]);
  if(s.orders.some(q=>q.r===o)){[i]=carry(i,T('O'))}else{[i]=carry(i,T('X'));[i]=carry(i,T('P'))}
 }};
 /* something was stolen or an order ran out: clear up and start the next dish */
 const tidy=()=>{for(const i of ids)drop(i);for(;;){const c=cells(c=>s.cells[c]&&S.tile(lv,c)!=='S'&&s.cells[c][0]!=='d'&&s.cells[c]!=='o')[0];if(c===undefined)return;
  let i=pick(()=>[c]);if(s.pl[i].h!=='p')[i]=carry(i,T('X'));if(s.pl[i].h==='p')carry(i,T('P'));else if(s.pl[i].h==='o')carry(i,()=>[...T('S')(),...T('G')()])}};
 const flow=[];for(let slip=0;;){try{if(slip)tidy();cook()}catch(e){if(e instanceof Error)throw e;if(s.phase!=='play'||slip++>60)return{r:s.phase,hp:s.hp,served:s.served,score:s.score,n:S.rank(s),slip,t:Math.round(s.t)};flow.push(e)}}}
for(const solo of[false,true])for(let lv=0;lv<6;lv++)console.log(solo?'solo':'pair',lv+1,[1,2,3,4,5].map(k=>{const r=run(lv,k*77,solo);return `${r.r}:${r.score}分${r.n}★ ${r.served}道 ♥${r.hp} s${r.slip}`}).join('  '));