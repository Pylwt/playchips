'use strict';
/* ================= BLACKJACK ================= */
const bjVal=c=>c.r===1?11:Math.min(10,c.r);
function bjTotal(cs){let t=sum(cs.map(bjVal)),a=cs.filter(c=>c.r===1).length;while(t>21&&a){t-=10;a--}return{t,soft:a>0}}
GAMES.push({id:'blackjack',name:'Blackjack',grp:1,felt:1,ic:'<rect x="7" y="9" width="21" height="30" rx="3" fill="#fbf9f2" transform="rotate(-9 17 24)"/><rect x="20" y="9" width="21" height="30" rx="3" fill="#fff"/><path d="M30.500 16c-2 4-6 6-6 9.500a3.300 3.300 0 0 0 5.500 2.300l-1 3.200h3l-1-3.200a3.300 3.300 0 0 0 5.500-2.300c0-3.500-4-5.500-6-9.500z" fill="#1b2321"/>',
rules:'Get closer to 21 than the dealer without going over. Six decks, dealer stands on every 17. Blackjack pays 3 to 2. You can double on your first two cards and split a pair once; split aces get one card each. If the dealer shows an ace you can take insurance for half your bet; it pays 2 to 1 if the dealer has blackjack. The dealer checks for blackjack before you play.',
mount(x){const draw=shoe(6);let D=[],H=[],cur=0,dEl=h('div',{class:'fan'}),dT=h('div',{class:'tot'}),hs=h('div',{class:'hands'});
 x.stage.append(h('div',{class:'hand'},dT,dEl),h('div',{class:'print',html:'<svg viewBox="0 0 340 62"><path id="bjarc" d="M14 14Q170 62 326 14" fill="none"/><path d="M8 30Q170 80 332 30" fill="none" stroke="#ffd98a" stroke-opacity=".35" stroke-width="1.500"/><text font-size="17" font-weight="800" letter-spacing="1.500" fill="#ffd98a" text-anchor="middle" font-family="Archivo,sans-serif"><textPath href="#bjarc" startOffset="50%">Blackjack pays 3 to 2</textPath></text></svg>'}),hs);
 const mk=(bet)=>{const e=h('div',{class:'fan'}),t=h('div',{class:'tot'}),w=h('div',{class:'hand'},e,t);return{cs:[],bet,e,t,w,done:false}};
 const tot=o=>{const r=bjTotal(o.cs);o.t.textContent=(r.soft&&r.t<21?(r.t-10)+' / '+r.t:r.t)+(H.length>1?' · '+fmt(o.bet):'')};
 const give=async o=>{const c=draw();o.cs.push(c);o.e.append(cardEl(c));snd.card();tot(o);await x.sleep(330)};
 const deal=async down=>{const c=draw();D.push(c);dEl.append(cardEl(c,down));snd.card();if(!down)dT.textContent=bjVal(D[0]);await x.sleep(330)};
 const idle=()=>{x.lock(false);x.actions([{label:'Deal',kind:'go',fn:start}])};
 async function start(){const b=r2(S.bet);if(!x.bet(b))return;x.lock(true);x.actions([{label:'Dealing',kind:'go',off:1}]);D=[];H=[mk(b)];cur=0;dEl.replaceChildren();dT.textContent='';hs.className='hands';hs.replaceChildren(H[0].w);
  await give(H[0]);await deal(false);await give(H[0]);await deal(true);
  let ins=0;if(D[0].r===1&&S.bal>=r2(b/2)&&r2(b/2)>0){x.say('Dealer shows an ace');if(await new Promise(r=>x.actions([{label:'No insurance',kind:'go',fn:()=>r(0)},{label:`Insure ${fmt(r2(b/2))}`,fn:()=>r(1)}]))){ins=r2(b/2);if(!x.bet(ins))ins=0}x.actions([{label:'Checking',kind:'go',off:1}]);await x.sleep(400)}
  const p=bjTotal(H[0].cs).t===21,d=bjTotal(D).t===21;
  if(d||p){await show();x.settle((p&&d?b:p?b*2.5:0)+(d?ins*3:0));x.say((p&&!d?'Blackjack! ':d?'Dealer blackjack. ':'')+x.msg.textContent,x.msg.className);if(p&&!d)FX.burst(50);return idle()}
  if(ins)x.say('No dealer blackjack. Insurance lost');
  turn()}
 async function show(){flip(dEl.children[1],D[1]);dT.textContent=bjTotal(D).t;await x.sleep(450)}
 function turn(){while(cur<H.length&&(H[cur].done||bjTotal(H[cur].cs).t>=21))cur++;H.forEach((o,i)=>o.w.classList.toggle('on',H.length>1&&i===cur));if(cur>=H.length)return dealer();
  const o=H[cur],two=o.cs.length===2;x.actions([{label:'Hit',kind:'cash',fn:hit},{label:'Stand',kind:'go',fn:()=>{o.done=true;turn()}},{label:'Double',off:!two||S.bal<o.bet,fn:dbl},{label:'Split',off:!(two&&H.length===1&&bjVal(o.cs[0])===bjVal(o.cs[1])&&S.bal>=o.bet),fn:split}])}
 const wait=()=>x.actions([{label:'Hit',kind:'cash',off:1},{label:'Stand',kind:'go',off:1},{label:'Double',off:1},{label:'Split',off:1}]);
 async function hit(){wait();await give(H[cur]);turn()}
 async function dbl(){const o=H[cur];if(!x.bet(o.bet))return;wait();o.bet=r2(o.bet*2);await give(o);o.done=true;turn()}
 async function split(){const o=H[0];if(!x.bet(o.bet))return;wait();const n=mk(o.bet),c=o.cs.pop(),ace=c.r===1;n.cs.push(c);n.e.append(o.e.lastChild);H.push(n);hs.classList.add('sp');hs.append(n.w);tot(o);tot(n);await give(o);await give(n);if(ace)o.done=n.done=true;turn()}
 async function dealer(){wait();const live=H.some(o=>bjTotal(o.cs).t<=21);await show();while(live&&bjTotal(D).t<17){const c=draw();D.push(c);dEl.append(cardEl(c));snd.card();dT.textContent=bjTotal(D).t;await x.sleep(480)}
  const d=bjTotal(D).t;let pay=0;const w=H.map(o=>{const t=bjTotal(o.cs).t,r=t>21?'Bust':d>21||t>d?'Win':t===d?'Push':'Lose';pay+=r==='Win'?o.bet*2:r==='Push'?o.bet:0;o.t.textContent=t+' · '+r;return r});
  x.settle(pay);if(H.length===1&&w[0]==='Bust')x.say('Bust. '+x.msg.textContent,'lose');else if(d>21)x.say('Dealer busts. '+x.msg.textContent,x.msg.className);idle()}
 idle()}});
/* ================= ROULETTE ================= */
const WH=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
const REDS=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
const rCol=n=>n&&n<37?REDS.has(n)?'r':'k':'z';
function rouletteMult(k,n){if(k[0]==='n')return+k.slice(1)===n?36:0;if(!n||n===37)return 0;switch(k){case'red':return REDS.has(n)?2:0;case'black':return REDS.has(n)?0:2;case'even':return n%2?0:2;case'odd':return n%2?2:0;case'low':return n<19?2:0;case'high':return n>18?2:0}
 return k[0]==='d'?(Math.ceil(n/12)===+k[1]?3:0):((n-1)%3+1===+k[1]?3:0)}
GAMES.push({id:'roulette',name:'Roulette',grp:0,felt:1,chip:1,ic:'<circle cx="24" cy="24" r="20" fill="#7a4a14"/><circle cx="24" cy="24" r="16" fill="#d8373f"/><path d="M24 24 24 8A16 16 0 0 1 35.300 12.700zM24 24l16 0a16 16 0 0 1-4.700 11.300zM24 24v16a16 16 0 0 1-11.300-4.700zM24 24H8a16 16 0 0 1 4.700-11.300z" fill="#1b2321"/><circle cx="24" cy="24" r="7" fill="#ffb52e"/><circle cx="34" cy="17" r="3" fill="#fff"/>',
rules:'European wheel with a single zero. Set your chip size, then tap the table to place chips. A single number pays 35 to 1, dozens and columns 2 to 1, and red/black, odd/even, low/high pay 1 to 1. Zero loses everything except a bet on 0. Your chips stay down for the next spin. Returns 97.3% on average.',
mount:x=>rouletteMount(x,WH)});
function rouletteMount(x,WH){const N=WH.length,lab=n=>n===37?'00':n,B=new Map(),log=[],cells={},Z=276,[cv,g]=canvas(Z,Z),R=Z/2,step=Math.PI*2/N;let wa=0,ba=-Math.PI/2,br=.6,sp=0;const hist=x.hist();
 const [face,f]=canvas(Z,Z);f.translate(R,R);const rad=(r0,r1,...s)=>{const q=f.createRadialGradient(0,0,r0*R,0,0,r1*R);s.forEach(([o,c])=>q.addColorStop(o,c));return q},disc=(r,c)=>{f.beginPath();f.arc(0,0,r*R,0,7);f.fillStyle=c;f.fill()};
 WH.forEach((n,i)=>{f.save();f.rotate(i*step);const wedge=r=>{f.beginPath();f.moveTo(0,0);f.arc(0,0,r*R,-Math.PI/2-step/2,-Math.PI/2+step/2);f.closePath()};wedge(.82);const[c1,c2]={r:['#ef4a50','#a81c25'],k:['#2a3231','#0b0f0e'],z:['#1fae6b','#0b6238']}[rCol(n)];f.fillStyle=rad(.4,.82,[0,c2],[1,c1]);f.fill();f.strokeStyle='#f0d08a';f.lineWidth=.9;f.stroke();f.fillStyle='#fff';f.font='750 11.500px Archivo,sans-serif';f.textAlign='center';f.fillText(lab(n),0,-.715*R);f.restore()});
 const ring=(r,w)=>{f.beginPath();f.arc(0,0,r*R,0,7);f.strokeStyle='#e9c678';f.lineWidth=w;f.stroke()};ring(.82,2);ring(.685,1.5);disc(.515,rad(0,.515,[0,'#b5752f'],[.75,'#7c4718'],[1,'#4c290b']));ring(.515,2);
 for(let i=0;i<4;i++){f.save();f.rotate(i*Math.PI/2);const q=f.createLinearGradient(-5,0,5,0);q.addColorStop(0,'#9c7427');q.addColorStop(.5,'#ffeab0');q.addColorStop(1,'#9c7427');f.fillStyle=q;f.fillRect(-3,-.32*R,6,.32*R);f.beginPath();f.arc(0,-.33*R,6.5,0,7);f.fill();f.restore()}disc(.14,rad(0,.14,[0,'#fff3cf'],[.6,'#e3b75c'],[1,'#8c641c']));
 const [rim,q]=canvas(Z,Z);q.translate(R,R);{const w=q.createRadialGradient(0,0,.82*R,0,0,R);w.addColorStop(0,'#2b1505');w.addColorStop(.3,'#6d3b12');w.addColorStop(.62,'#a7682a');w.addColorStop(.85,'#7a4417');w.addColorStop(1,'#3b1e08');q.beginPath();q.arc(0,0,R-1,0,Math.PI*2);q.moveTo(.825*R,0);q.arc(0,0,.825*R,0,Math.PI*2);q.fillStyle=w;q.fill('evenodd');for(let i=0;i<8;i++){q.save();q.rotate(i*Math.PI/4+.2);q.translate(0,-.905*R);q.rotate(i%2?Math.PI/2:0);q.fillStyle='#f3d793';q.beginPath();q.moveTo(0,-6);q.lineTo(2.6,0);q.lineTo(0,6);q.lineTo(-2.6,0);q.fill();q.restore()}
  const l=q.createLinearGradient(-R,-R,R,R);l.addColorStop(0,'#ffffff38');l.addColorStop(.42,'#ffffff00');l.addColorStop(1,'#00000059');q.beginPath();q.arc(0,0,R-1,0,7);q.fillStyle=l;q.fill()}
 const paint=()=>{g.clearRect(0,0,Z,Z);g.save();g.translate(R,R);g.save();g.rotate(wa);g.drawImage(face,-R,-R,Z,Z);g.restore();g.drawImage(rim,-R,-R,Z,Z);for(let k=sp>.02?7:0;k>=0;k--){const a=ba+k*sp*.5,X=Math.cos(a)*br*R,Y=Math.sin(a)*br*R;g.globalAlpha=k?.16*(1-k/8):1;if(!k){g.beginPath();g.arc(X+2,Y+3,6,0,7);g.fillStyle='#0007';g.fill()}const b=g.createRadialGradient(X-2,Y-2,.5,X,Y,6.5);b.addColorStop(0,'#fff');b.addColorStop(1,'#b9c2c0');g.beginPath();g.arc(X,Y,6.3,0,7);g.fillStyle=b;g.fill()}g.restore()};paint();
 const T=h('div',{class:'rt'});const cell=(k,t,c,r,rs=1,cs=1,cl='')=>{const b=h('button',{class:cl,style:`grid-column:${c}/span ${cs};grid-row:${r}/span ${rs}`,onclick:()=>put(k),'aria-label':'Bet on '+t},t);cells[k]=b;T.append(b)};
 if(N===38){cell('n0','0',3,1);cell('n37','00',4,1,1,2)}else cell('n0','0',3,1,1,3);for(let n=1;n<37;n++)cell('n'+n,n,3+(n-1)%3,2+((n-1)/3|0),1,1,rCol(n));[1,2,3].forEach(i=>{cell('c'+i,'2:1',2+i,14);cell('d'+i,['1st 12','2nd 12','3rd 12'][i-1],2,i*4-2,4)});
 [['low','1–18'],['even','Even'],['red','Red','r'],['black','Black','k'],['odd','Odd'],['high','19–36']].forEach(([k,t,c],i)=>cell(k,t,1,2+i*2,2,1,c||''));
 x.stage.append(hist.el,cv,T);
 const total=()=>r2(sum([...B.values()]));
 const chips=()=>{for(const k in cells){cells[k].querySelector('.chip')?.remove();if(B.has(k))cells[k].append((([a,b,c],v)=>h('span',{class:'chip',style:`background:${a};border-color:${b};color:${c}`},short(v)))(chipCol(B.get(k)),B.get(k)))}acts()};
 const acts=()=>x.actions([{label:B.size?`Spin ${fmt(total())}`:'Spin',kind:'go',off:x.busy||!B.size,fn:spin},{label:'2×',off:x.busy||!B.size||total()*2>S.bal,fn:()=>{for(const[k,v]of[...B]){B.set(k,r2(v*2));log.push([k,v])}snd.chip();chips()}},{label:'Undo',off:x.busy||!log.length,fn:()=>{const[k,v]=log.pop(),n=r2(B.get(k)-v);n>0?B.set(k,n):B.delete(k);chips()}},{label:'Clear',off:x.busy||!B.size,fn:()=>{B.clear();log.length=0;chips()}}]);
 function put(k){if(x.busy)return;const v=r2(S.bet);if(!(v>0))return toast('Enter a chip size first');if(total()+v>S.bal)return toast('Not enough money for that chip');B.set(k,r2((B.get(k)||0)+v));log.push([k,v]);snd.chip();chips()}
 async function spin(){if(x.busy||!x.bet(total()))return;x.lock(true);acts();Object.values(cells).forEach(c=>c.classList.remove('hit'));$('#main').scrollTo({top:0,behavior:'smooth'});
  const i=rint(N),n=WH[i],w0=wa,rel=i*step-Math.PI/2,out=p=>1-(1-p)**3;let last=-1,pl=0;
  await x.anim(6200,p=>{wa=w0+5.5*out(p);const left=(1-p)**2.2*Math.PI*2*7;ba=wa+rel-left;sp=pl?Math.min(.12,Math.max(0,pl-left)):0;pl=left;const q=Math.max(0,(p-.62)/.38);br=p<.62?.915:.915-(.915-.6)*Math.min(1,q*1.5)+Math.abs(Math.sin(q*13))*.055*(1-q);const tk=Math.floor(left/step/2);if(tk!==last&&p>.35&&p<.97){last=tk;snd.tick()}paint()});
  wa%=Math.PI*2;ba=wa+rel;br=.6;sp=0;paint();for(const k in cells)cells[k].classList.toggle('hit',k==='n'+n||(k[0]!=='n'&&rouletteMult(k,n)>0&&B.has(k)));hist.add(lab(n),rCol(n));let pay=0;for(const[k,v]of B)pay+=v*rouletteMult(k,n);x.settle(pay);x.say(`${lab(n)}${n&&n<37?REDS.has(n)?' red':' black':''}. ${x.msg.textContent}`,x.msg.className);x.lock(false);acts()}
 acts()}
/* ================= BACCARAT ================= */
const bacV=c=>c.r>9?0:c.r,bacT=cs=>sum(cs.map(bacV))%10;
function bacPlay(draw){const P=[draw(),draw()],B=[draw(),draw()];if(bacT(P)<8&&bacT(B)<8){let t=null;if(bacT(P)<6){t=draw();P.push(t)}const b=bacT(B);if(!t){if(b<6)B.push(draw())}else{const v=bacV(t);if(b<3||(b===3&&v!==8)||(b===4&&v>1&&v<8)||(b===5&&v>3&&v<8)||(b===6&&(v===6||v===7)))B.push(draw())}}
 const p=bacT(P),b=bacT(B);return{P,B,w:p>b?'p':b>p?'b':'t'}}
GAMES.push({id:'baccarat',name:'Baccarat',grp:1,felt:1,ic:'<rect x="6" y="8" width="17" height="25" rx="3" fill="#fff"/><rect x="25" y="15" width="17" height="25" rx="3" fill="#ffb52e"/><path d="M14.500 26C10 22.500 9 20 9 18a3 3 0 0 1 5.500-1.600A3 3 0 0 1 20 18c0 2-1 4.500-5.500 8z" fill="#d8373f"/><path d="m33.500 20 5.500 7.500-5.500 7.500-5.500-7.500z" fill="#6b2437"/>',
rules:'Bet on Player, Banker or Tie. The hand closest to 9 wins; tens and faces count 0 and only the last digit of the total matters. Third cards are drawn by the standard rules. Player pays 1 to 1, Banker 0.95 to 1, Tie 8 to 1. Player and Banker bets are returned on a tie.',
mount(x){const draw=shoe(8);let pick='p';const mk=n=>{const e=h('div',{class:'fan'}),t=h('div',{class:'tot'},n);return{e,t,n,w:h('div',{class:'hand'},t,e)}},P=mk('Player'),B=mk('Banker'),hist=x.hist();
 x.stage.append(hist.el,P.w,B.w);x.opts.append(spots([['p','Player','1 to 1'],['t','Tie','8 to 1'],['b','Banker','0.95 to 1']],'p',k=>pick=k));
 x.simple(async()=>{const b=r2(S.bet);if(!x.bet(b))return false;[P,B].forEach(o=>{o.e.replaceChildren();o.t.textContent=o.n;o.w.classList.remove('on')});const r=bacPlay(draw);
  const put=async(o,cs,i)=>{o.e.append(cardEl(cs[i]));snd.card();o.t.textContent=o.n+' '+bacT(cs.slice(0,i+1));await x.sleep(i>1?750:420)};
  await put(P,r.P,0);await put(B,r.B,0);await put(P,r.P,1);await put(B,r.B,1);if(r.P[2])await put(P,r.P,2);if(r.B[2])await put(B,r.B,2);
  if(r.w!=='t')(r.w==='p'?P:B).w.classList.add('on');hist.add({p:'P',b:'B',t:'T'}[r.w],{p:'k',b:'r',t:'z'}[r.w]);x.settle(r.w===pick?b*{p:2,b:1.95,t:9}[pick]:r.w==='t'?b:0);x.say({p:'Player wins. ',b:'Banker wins. ',t:'Tie. '}[r.w]+x.msg.textContent,x.msg.className)},'Deal')}});
/* ================= VIDEO POKER ================= */
const VP=[['Royal flush',800],['Straight flush',50],['Four of a kind',25],['Full house',9],['Flush',6],['Straight',4],['Three of a kind',3],['Two pair',2],['Jacks or better',1]];
function vpRank(cs){const v=cs.map(hi).sort((a,b)=>a-b),cnt={};v.forEach(n=>cnt[n]=(cnt[n]||0)+1);const g=Object.values(cnt).sort((a,b)=>b-a),fl=cs.every(c=>c.s===cs[0].s),st=g.length===5&&(v[4]-v[0]===4||v.join()==='2,3,4,5,14');
 if(fl&&st)return v[0]===10?0:1;if(g[0]===4)return 2;if(g[0]===3&&g[1]===2)return 3;if(fl)return 4;if(st)return 5;if(g[0]===3)return 6;if(g[1]===2)return 7;return Object.keys(cnt).some(k=>cnt[k]===2&&+k>10)?8:-1}
GAMES.push({id:'poker',name:'Video Poker',grp:1,ic:'<rect x="4" y="7" width="40" height="34" rx="5" fill="#1b2321"/><rect x="8" y="11" width="32" height="20" rx="2" fill="#2f6fd0"/><rect x="11" y="14" width="8" height="13" rx="1.500" fill="#fff"/><rect x="20" y="14" width="8" height="13" rx="1.500" fill="#fff"/><rect x="29" y="14" width="8" height="13" rx="1.500" fill="#ffb52e"/><circle cx="14" cy="36" r="2" fill="#ffb52e"/><circle cx="24" cy="36" r="2" fill="#ff7066"/><circle cx="34" cy="36" r="2" fill="#4be39f"/>',
rules:'Jacks or Better. You get five cards; tap the ones you want to hold, then draw to replace the rest. A pair of jacks or higher returns your bet, and better hands pay more. With perfect play it returns 99.5%.',
mount:x=>vpMount(x,VP,vpRank)});
function vpMount(x,VP,vpRank){let d,cs=[],held,phase=0;const row=h('div',{class:'row',style:'flex-wrap:nowrap;gap:5px;width:100%;padding-top:12px'}),pt=h('table',{class:'pt'});const table=r=>pt.replaceChildren(...VP.map((p,i)=>h('tr',{class:i===r?'on':''},h('td',null,p[0]),h('td',null,p[1]+'×'))));table(-1);
 const paint=()=>row.replaceChildren(...cs.map((c,i)=>{const e=cardEl(c,!c.show);e.style.cssText='width:19%;max-width:84px;height:auto;aspect-ratio:.68;transition:transform .15s';e.classList.toggle('hold',held.has(i));e.onclick=()=>{if(phase!==1)return;held.has(i)?held.delete(i):held.add(i);e.classList.toggle('hold',held.has(i));lab();snd.tick()};return e}));
 const tip=h('div',{class:'sub'},'Place a bet to deal'),lab=()=>tip.textContent=held.size?`Holding ${held.size}`:'Tap cards to hold';held=new Set();cs=range(5).map(i=>({r:10+i>13?1:10+i,s:1,show:1}));paint();x.stage.append(pt,row,tip);
 const idle=()=>x.actions([{label:'Deal',kind:'go',fn:deal}]);
 async function deal(){if(!x.bet())return;x.lock(true);x.actions([{label:'Draw',kind:'go',off:1}]);table(-1);d=deck();held=new Set();cs=range(5).map(()=>({...d.pop(),show:0}));paint();for(let i=0;i<5;i++){await x.sleep(130);cs[i].show=1;flip(row.children[i],cs[i])}phase=1;table(vpRank(cs));lab();x.actions([{label:'Draw',kind:'go',fn:draw}])}
 async function draw(){phase=2;x.actions([{label:'Draw',kind:'go',off:1}]);const n=[];for(let i=0;i<5;i++)if(!held.has(i)){cs[i]={...d.pop(),show:0};n.push(i)}paint();for(const i of n){await x.sleep(170);cs[i].show=1;flip(row.children[i],cs[i])}await x.sleep(300);const r=vpRank(cs);table(r);tip.textContent=r<0?'No winning hand':VP[r][0];x.settle(r<0?0:x.open*VP[r][1]);phase=0;x.lock(false);idle()}
 idle()}
/* ================= THREE CARD SHOWDOWN ================= */
function tcp(cs){const v=cs.map(hi).sort((a,b)=>b-a),fl=cs.every(c=>c.s===cs[0].s),low=v.join()==='14,3,2',st=low||(v[0]-v[1]===1&&v[1]-v[2]===1);let c=0,k=v;if(fl&&st)c=5;else if(v[0]===v[2])c=4;else if(st)c=3;else if(fl)c=2;else if(v[0]===v[1])c=1;else if(v[1]===v[2]){c=1;k=[v[1],v[1],v[0]]}if(st&&low)k=[3,2,1];return[c,...k]}
const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
const TN=['High card','Pair','Flush','Straight','Three of a kind','Straight flush'];
function tcpPay(p,d,b){const bonus=p[0]===3?1:p[0]===4?4:p[0]===5?5:0;let pay=bonus*b;const q=d[0]>0||d[1]>=12,c=cmp(p,d);if(!q)pay+=b*3;else pay+=c>0?b*4:c===0?b*2:0;return{pay,q,c}}
GAMES.push({id:'threecard',name:'Three Card Showdown',grp:1,felt:1,ic:'<rect x="4" y="13" width="17" height="25" rx="3" fill="#ffb52e" transform="rotate(-12 12 25)"/><rect x="27" y="13" width="17" height="25" rx="3" fill="#ff7066" transform="rotate(12 36 25)"/><rect x="15" y="8" width="18" height="27" rx="3" fill="#fff"/><path d="m24 14 6 7.500-6 7.500-6-7.500z" fill="#6b2437"/>',
rules:'You and the dealer get three cards each. After seeing yours, fold and lose the ante, or play by adding a bet equal to it. The dealer needs queen high or better; if not, the ante pays 1 to 1 and the play bet is returned. Beat a qualifying dealer and both bets pay 1 to 1. A straight, three of a kind or straight flush also earns a bonus of 1, 4 or 5 times the ante. A straight beats a flush here.',
mount(x){let P,D,b;const mk=n=>{const e=h('div',{class:'row',style:'flex-wrap:nowrap'}),t=h('div',{class:'tot'},n);return{e,t,w:h('div',{class:'hand'},t,e)}},d=mk('Dealer'),p=mk('You');x.stage.append(d.w,p.w);
 const idle=()=>{x.lock(false);x.actions([{label:'Deal (ante)',kind:'go',fn:start}])};
 async function start(){b=r2(S.bet);if(!x.bet(b))return;x.lock(true);x.actions([{label:'Dealing',kind:'go',off:1}]);const k=deck();P=k.splice(0,3);D=k.splice(0,3);d.e.replaceChildren();p.e.replaceChildren();d.t.textContent='Dealer';p.t.textContent='You';for(let i=0;i<3;i++){p.e.append(cardEl(P[i]));snd.card();await x.sleep(230);d.e.append(cardEl(D[i],true));snd.card();await x.sleep(230)}p.t.textContent=TN[tcp(P)[0]];x.actions([{label:`Play +${fmt(b)}`,kind:'cash',fn:()=>go(true)},{label:'Fold',fn:()=>go(false)}])}
 async function go(play){if(play&&!x.bet(b))return;x.actions([{label:'Play',kind:'cash',off:1}]);for(let i=0;i<3;i++){flip(d.e.children[i],D[i]);await x.sleep(260)}const r=tcp(D),o=tcpPay(tcp(P),r,b);d.t.textContent=TN[r[0]]+(o.q?'':' · does not qualify');x.settle(play?o.pay:0);if(!play)x.say(`Folded. Lost ${fmt(b)}`,'lose');idle()}
 idle()}});
/* ================= CARD BATTLE ================= */
GAMES.push({id:'war',name:'Card Battle',grp:1,felt:1,ic:'<rect x="5" y="10" width="17" height="27" rx="3" fill="#fff"/><rect x="26" y="10" width="17" height="27" rx="3" fill="#1b2321"/><path d="M13.500 16v14m-4-4 4 5 4-5" stroke="#d8373f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M34.500 31V17m-4 4 4-5 4 5" stroke="#ffb52e" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
rules:'One card each, high card wins 1 to 1. Aces are high. On a tie you can surrender and get half your bet back, or battle by matching your bet: win or tie the battle and you get both bets back plus one extra bet, lose and you lose both.',
mount(x){const draw=shoe(6),mk=n=>{const e=h('div',{class:'row'}),t=h('div',{class:'tot'},n);return{e,w:h('div',{class:'hand'},t,e)}},d=mk('Dealer'),p=mk('You');let b;x.stage.append(d.w,p.w);
 const idle=()=>{x.lock(false);x.actions([{label:'Deal',kind:'go',fn:go}])};
 const two=async()=>{const a=draw(),c=draw();p.e.append(cardEl(a));snd.card();await x.sleep(350);const e=cardEl(c,true);d.e.append(e);await x.sleep(350);flip(e,c);await x.sleep(450);return hi(a)-hi(c)};
 async function go(){b=r2(S.bet);if(!x.bet(b))return;x.lock(true);x.actions([{label:'Deal',kind:'go',off:1}]);d.e.replaceChildren();p.e.replaceChildren();const r=await two();if(r){x.settle(r>0?b*2:0);return idle()}x.say('Tie!');x.actions([{label:`Go to war +${fmt(b)}`,kind:'go',fn:war},{label:'Surrender',fn:()=>{x.settle(b/2);idle()}}])}
 async function war(){if(!x.bet(b))return;x.actions([{label:'War',kind:'go',off:1}]);x.settle(await two()>=0?b*3:0);idle()}
 idle()}});
/* ================= HI-LO ================= */
function hiloP(r){return r===1?{up:[12/13,'Higher'],dn:[1/13,'Same']}:r===13?{up:[1/13,'Same'],dn:[12/13,'Lower']}:{up:[(14-r)/13,'Higher or same'],dn:[r/13,'Lower or same']}}
const hiloWin=(r,n,up)=>r===1?(up?n>1:n===1):r===13?(up?n===13:n<13):up?n>=r:n<=r;
GAMES.push({id:'hilo',name:'Hi-Lo',grp:1,ic:'<rect x="14" y="7" width="22" height="33" rx="3.500" fill="#fff"/><path d="m25 12 7 8H18z" fill="#17a869"/><path d="m25 35-7-8h14z" fill="#d8373f"/>',
rules:'Guess whether the next card is higher or lower. Aces are low, kings high. Every correct guess multiplies your bet, with unlikely guesses paying more. Cash out any time after your first correct guess, or keep going. One wrong guess ends the round. Returns 99% on average.',
mount(x){let c={r:1+rint(13),s:rint(4)},m=0,b=0;const card=h('div'),mt=h('div',{class:'big'},'1.00×'),hist=x.hist(),pick=h('div',{class:'two'});const show=()=>card.replaceChildren(Object.assign(cardEl(c),{style:'width:132px;height:190px'}));
 show();x.stage.append(hist.el,card,mt);x.stage.after(pick);
 const next=(p)=>m*(1/p);
 const paint=on=>{const q=hiloP(c.r);pick.replaceChildren(...['up','dn'].map(k=>h('button',{class:'spot',disabled:!on,style:on?'':'opacity:.5',onclick:()=>guess(k==='up')},q[k][1],h('small',null,(q[k][0]*100).toFixed(1)+'% · '+mx((m||.99)/q[k][0])))))};
 const idle=()=>{x.lock(false);m=0;paint(false);x.actions([{label:'Bet',kind:'go',fn:start},{label:'New card',fn:()=>{c={r:1+rint(13),s:rint(4)};show();snd.card();paint(false)}}])};
 function start(){b=r2(S.bet);if(!x.bet(b))return;x.lock(true);m=.99;let n=0;x.n=0;mt.className='big';mt.textContent='1.00×';paint(true);cash()}
 const cash=()=>x.actions([{label:x.n?`Cash out ${fmt(r2(b*m))}`:'Pick higher or lower',kind:'cash',off:!x.n,fn:()=>{x.settle(b*m);mt.className='big win';idle()}}]);
 async function guess(up){const q=hiloP(c.r)[up?'up':'dn'][0],o=c;paint(false);x.actions([{label:'Cash out',kind:'cash',off:1}]);c={r:1+rint(13),s:rint(4)};show();snd.card();hist.add(RN[c.r],c.s===1||c.s===2?'r':'k');await x.sleep(380);
  if(hiloWin(o.r,c.r,up)){m/=q;x.n++;snd.good();mt.textContent=mx(m);paint(true);cash()}else{mt.className='big lose';mt.textContent='0.00×';x.settle(0);idle()}}
 idle()}});
/* ================= CRAPS ================= */
const fieldMult=t=>t===2?3:t===12?4:[3,4,9,10,11].includes(t)?2:0;
GAMES.push({id:'craps',name:'Craps',grp:0,felt:1,ic:'<rect x="5" y="16" width="22" height="22" rx="5" fill="#d8373f" transform="rotate(-14 16 27)"/><rect x="23" y="9" width="20" height="20" rx="4.500" fill="#fff" transform="rotate(12 33 19)"/><g fill="#fff"><circle cx="11" cy="24" r="2"/><circle cx="16" cy="27" r="2"/><circle cx="21" cy="30" r="2"/></g><g fill="#1b2321"><circle cx="29" cy="14" r="2"/><circle cx="37.500" cy="16" r="2"/><circle cx="28" cy="22" r="2"/><circle cx="36" cy="24" r="2"/></g>',
rules:'Pass line: 7 or 11 on the first roll wins, 2, 3 or 12 loses. Any other total becomes the point; roll it again before a 7 to win 1 to 1. Don’t pass is the reverse, with 12 returning your bet. Field is a one-roll bet: 3, 4, 9, 10 and 11 pay 1 to 1, 2 pays 2 to 1 and 12 pays 3 to 1.',
mount(x){let pick='pass',pt=0,b=0;const a=dieEl(1),c=dieEl(1),pk=h('div',{class:'puck'},'Off'),hist=x.hist();x.stage.append(hist.el,pk,h('div',{class:'dice'},a,c));x.opts.append(spots([['pass','Pass','1 to 1'],['dont','Don’t pass','1 to 1'],['field','Field','One roll']],'pass',k=>pick=k));
 const idle=()=>{pt=0;pk.textContent='Off';pk.classList.remove('on');x.lock(false);x.actions([{label:'Bet and roll',kind:'go',fn:()=>{b=r2(S.bet);if(x.bet(b)){x.lock(true);roll()}}}])};
 async function roll(){x.actions([{label:'Rolling',kind:'go',off:1}]);const i=1+rint(6),j=1+rint(6),t=i+j;a.show(i,1);c.show(j,1);snd.roll();await x.sleep(1250);hist.add(t,t===7?'r':'');const end=(p,s)=>{x.settle(p);x.say(s+x.msg.textContent,x.msg.className);idle()},P=pick==='pass';
  if(pick==='field')return end(b*fieldMult(t),`Rolled ${t}. `);
  if(!pt){if(t===7||t===11)return end(P?b*2:0,`Rolled ${t}. `);if(t<4||t===12)return end(P?0:t===12?b:b*2,`Rolled ${t}. `);pt=t;pk.textContent=t;pk.classList.add('on');x.say(P?`Point is ${t}. Roll it again before a 7`:`Point is ${t}. You want a 7 first`)}
  else if(t===pt)return end(P?b*2:0,`Made the point ${t}. `);else if(t===7)return end(P?0:b*2,'Seven out. ');else x.say(`Rolled ${t}. Point is ${pt}`);
  x.actions([{label:'Roll again',kind:'go',fn:roll}])}
 idle()}});
/* ================= SIC BO ================= */
const SBT={4:60,5:30,6:18,7:12,8:8,9:6,10:6,11:6,12:6,13:8,14:12,15:18,16:30,17:60};
function sicMult(k,d){const t=sum(d),tr=d[0]===d[1]&&d[1]===d[2];if(k==='small')return!tr&&t<11?2:0;if(k==='big')return!tr&&t>10?2:0;if(k==='odd')return!tr&&t%2?2:0;if(k==='even')return!tr&&t%2===0?2:0;if(k==='trip')return tr?31:0;if(k[0]==='s'){const n=d.filter(v=>v===+k.slice(1)).length;return n?n+1:0}return t===+k.slice(1)?SBT[t]+1:0}
GAMES.push({id:'sicbo',name:'Sic Bo',grp:0,felt:1,ic:'<rect x="15" y="5" width="18" height="18" rx="4" fill="#fff"/><rect x="5" y="25" width="18" height="18" rx="4" fill="#fff"/><rect x="25" y="25" width="18" height="18" rx="4" fill="#ffb52e"/><g fill="#1b2321"><circle cx="24" cy="14" r="2.600"/><circle cx="10" cy="30" r="2.200"/><circle cx="18" cy="38" r="2.200"/><circle cx="30" cy="30" r="2.200"/><circle cx="34" cy="34" r="2.200"/><circle cx="38" cy="38" r="2.200"/></g>',
rules:'Three dice, one bet. Small is a total of 4 to 10 and big is 11 to 17; these and odd/even pay 1 to 1 but lose on any triple. Any triple pays 30 to 1. A single number pays 1, 2 or 3 to 1 for each die that shows it. An exact total pays 6 to 60 to 1.',
mount(x){let pick='small';const ds=[dieEl(),dieEl(),dieEl()],hist=x.hist();x.stage.append(hist.el,h('div',{class:'dice'},ds));const all=[];
 const sp=(k,t,s)=>{const b=h('button',{class:'spot'+(k===pick?' on':''),onclick:()=>{pick=k;all.forEach(([q,e])=>e.classList.toggle('on',q===k));snd.chip()}},t,h('small',null,s));all.push([k,b]);return b};
 x.opts.append(h('div',{class:'spots'},sp('small','Small','4–10'),sp('trip','Triple','30 to 1'),sp('big','Big','11–17')),h('div',{class:'spots',style:'grid-template-columns:1fr 1fr'},sp('odd','Odd','1 to 1'),sp('even','Even','1 to 1')),h('div',null,h('div',{class:'lab'},'Single number'),h('div',{class:'spots',style:'grid-template-columns:repeat(6,1fr)'},range(6).map(i=>sp('s'+(i+1),i+1,'')))),h('div',null,h('div',{class:'lab'},'Exact total'),h('div',{class:'spots',style:'grid-template-columns:repeat(5,1fr)'},Object.keys(SBT).map(t=>sp('t'+t,t,SBT[t]+':1')))));
 x.simple(async()=>{const b=r2(S.bet);if(!x.bet(b))return false;$('#main').scrollTo({top:0,behavior:'smooth'});const d=ds.map(()=>1+rint(6));snd.roll();ds.forEach((e,i)=>e.show(d[i],1));await x.sleep(1300);hist.add(sum(d));x.settle(b*sicMult(pick,d));x.say(`Total ${sum(d)}. ${x.msg.textContent}`,x.msg.className)},'Roll')}});
