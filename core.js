'use strict';
const $=s=>document.querySelector(s);
function h(tag,a,...kids){const e=document.createElement(tag);if(a)for(const k in a){const v=a[k];if(v==null||v===false)continue;if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e[k]=v;else if(k==='class')e.className=v;else if(k==='style')e.style.cssText=v;else e.setAttribute(k,v===true?'':v)}
 for(const c of kids.flat())if(c!=null&&c!==false)e.append(c);return e}
function rnd(){const a=new Uint32Array(2);crypto.getRandomValues(a);return((a[0]>>>5)*67108864+(a[1]>>>6))/9007199254740992}
const rint=n=>Math.floor(rnd()*n);
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rint(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const range=n=>Array.from({length:n},(_,i)=>i);
const r2=n=>Math.round(n*100)/100,sum=a=>a.reduce((x,y)=>x+y,0);
const choose=(n,k)=>{if(k<0||k>n)return 0;let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r};
const fmt=n=>n>=1e9?'$'+new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2}).format(n):'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const short=n=>new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n);
const mx=m=>(m>=1e5?short(m):m>=1000?Math.round(m).toLocaleString('en-US'):m>=100?m.toFixed(1).replace(/\.0$/,''):m.toFixed(2))+'×';
/* ---- settings survive; money never does ---- */
const Store={get(k,d){try{const v=localStorage.getItem('pc_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('pc_'+k,JSON.stringify(v))}catch(e){}}};
const START=1000,CAP=1e12;
const S={bal:START,bet:10,sound:Store.get('sound',true),fast:Store.get('fast',false),rounds:0,wag:0,ret:0,best:0,bestM:0,wins:0,line:[0],fav:Store.get('fav',[]),recent:Store.get('recent',[]),auto:Store.get('auto',{n:25,profit:0,loss:0,win:'Same bet',lose:'Same bet'})};
function showBal(up){const b=$('#bal');b.textContent=fmt(S.bal);b.classList.toggle('up',!!up);if(up)setTimeout(()=>b.classList.remove('up'),700)}
function setBal(v){S.bal=Math.min(CAP,Math.max(0,r2(v)));showBal()}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}
/* ---- sound, synthesised so nothing needs downloading ---- */
let AC;function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state!=='running')AC.resume().catch(()=>{});return AC}
addEventListener('pointerup',()=>S.sound&&ac(),{passive:true});
let BUS;function out(){if(BUS)return BUS;const k=AC.createDynamicsCompressor(),dry=AC.createGain(),wet=AC.createGain(),cv=AC.createConvolver(),n=AC.sampleRate*.9|0,b=AC.createBuffer(2,n,AC.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.5}cv.buffer=b;wet.gain.value=.22;BUS=AC.createGain();BUS.connect(dry).connect(k);BUS.connect(cv).connect(wet).connect(k);k.connect(AC.destination);return BUS}
function tone(f,d,o={}){if(!S.sound||!AC||AC.state!=='running')return;const t=AC.currentTime+(o.at||0),g=AC.createGain(),s=AC.createOscillator();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(o.v||.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g).connect(out());s.start(t);s.stop(t+d)}
const NB={};function noise(d,f,v=.2){if(!S.sound||!AC||AC.state!=='running')return;let b=NB[d];if(!b){const n=AC.sampleRate*d|0;b=NB[d]=AC.createBuffer(1,n,AC.sampleRate);const c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*(1-i/n)**2}const s=AC.createBufferSource(),q=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(out());s.start()}
const snd={tick:()=>tone(1500,.03,{type:'square',v:.03}),peg:()=>tone(700+Math.random()*500,.05,{v:.04}),card:()=>noise(.09,2600,.35),chip:()=>{tone(2300,.05,{v:.07});tone(3100,.05,{v:.05,at:.04})},good:()=>{tone(620,.09);tone(930,.14,{at:.06})},
 win:()=>[523,659,784].forEach((f,i)=>tone(f,.2,{at:i*.08,type:'triangle',v:.16})),big:()=>[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.32,{at:i*.09,type:'triangle',v:.18})),
 lose:()=>tone(240,.22,{to:130,type:'triangle',v:.12}),boom:()=>{FX.shake();noise(.6,160,1);tone(110,.5,{to:35,v:.3})},roll:()=>{for(let i=0;i<5;i++)setTimeout(()=>noise(.04,1800,.4),i*110)}};
/* ---- one Ctx per open game: money, timers and controls ---- */
class Ctx{
 constructor(g,wrap){this.g=g;this.alive=true;this.open=0;this.busy=false;
  this.stage=h('div',{class:'stage '+(g.felt?'felt':''),style:'--c:'+(TINT[g.id]||['#2b4482'])[0]});this.opts=h('div',{class:'opts'});
  const rules=h('button',{class:'howto',onclick:()=>rulesSheet(g),html:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.1"/></svg><span>How to play</span>'});
  this.wide=innerWidth>=1000;wrap.append(this.stage,this.wide?'':this.opts,rules);
  this.msg=h('div',{id:'msg','aria-live':'polite'},'');
  this.inp=h('input',{type:'text',inputmode:'decimal','aria-label':g.chip?'Chip size':'Bet amount',value:S.bet});
  const set=v=>{v=Math.max(.01,Math.floor(v*100+1e-6)/100);S.bet=v;this.inp.value=v;this.onbet&&this.onbet()};this.setBet=set;
  this.inp.oninput=()=>{const v=parseFloat(this.inp.value.replace(',','.'));S.bet=v>0?Math.floor(v*100+1e-6)/100:0;this.onbet&&this.onbet()};
  this.inp.onblur=()=>set(S.bet||1);if(TOUCH){this.inp.readOnly=true;this.inp.onclick=()=>this.busy||betPad(this)}else this.inp.onfocus=()=>setTimeout(()=>this.inp.select(),0);this.inp.onkeydown=e=>{if(e.key==='Enter')this.inp.blur()};
  this.row=h('div',{class:'betrow'},h('label',{class:'betbox'},(g.chip?'Chip':'Bet')+' $',this.inp),h('button',{onclick:()=>set(S.bet/2),'aria-label':'Half'},'½'),h('button',{onclick:()=>set(Math.min(S.bet*2,Math.max(S.bal,.01))),'aria-label':'Double'},'2×'),h('button',{onclick:()=>set(S.bal)},'Max'));
  this.act=h('div',{class:'acts'});const d=$('#dock');d.hidden=false;d.replaceChildren(h('div',null,this.msg,this.row,this.wide?this.opts:'',this.act))}
 sleep(ms){return new Promise(r=>setTimeout(()=>this.alive&&r(),S.fast?ms*.35:ms))}
 frame(f){const t0=performance.now(),k=()=>{if(!this.alive)return;if(f(performance.now()-t0)!==false)requestAnimationFrame(k)};requestAnimationFrame(k)}
 anim(ms,f){if(S.fast)ms*=.35;return new Promise(r=>this.frame(t=>{const p=Math.min(1,t/ms);f(p);if(p>=1){r();return false}}))}
 bet(a=S.bet){a=r2(a);if(!(a>0)){toast('Enter a bet first');return false}
  if(a>S.bal+1e-9){toast(S.bal<.01?'You are out of money. Tap + to add more.':'Not enough money. Lower the bet or tap + to add more.');return false}
  S.bal=r2(S.bal-a);this.open=r2(this.open+a);showBal();this.say('');snd.chip();return true}
 settle(pay,stake=this.open,quiet){if(!this.alive)return;pay=r2(pay);this.open=Math.max(0,r2(this.open-stake));S.bal=Math.min(CAP,r2(S.bal+pay));S.rounds++;S.wag+=stake;S.ret+=pay;const net=r2(pay-stake),m=stake?pay/stake:0;S.best=Math.max(S.best,net);if(net>0){S.wins++;S.bestM=Math.max(S.bestM,m)}S.line.push(r2(S.ret-S.wag));if(S.line.length>600)S.line=S.line.filter((_,i)=>i%2===0||i===S.line.length-1);showBal(net>0);if(net>0&&!quiet){this.stage.classList.remove('glow');void this.stage.offsetWidth;this.stage.classList.add('glow')}
  if(net>0){this.say(`Won ${fmt(pay)} (${mx(m)})`,'win');if(!quiet){if(m>=20){snd.big();FX.big(m,pay)}else if(m>=5){snd.big();FX.burst(60);this.pop(m,pay)}else snd.win()}}
  else if(net===0)this.say('Bet returned');else{this.say(pay>0?`${fmt(pay)} back (${mx(m)})`:`Lost ${fmt(stake)}`,'lose');if(!quiet)snd.lose()}}
 pop(m,pay){const e=h('div',{class:'winpop'},h('b',null,mx(m)),h('span',null,fmt(pay)));this.stage.append(e);setTimeout(()=>e.remove(),1700)}
 say(t,c=''){this.msg.textContent=t;this.msg.className=c}
 lock(b){this.busy=b;this.row.inert=b;this.opts.inert=b}
 actions(l){this.act.replaceChildren(...l.filter(Boolean).map(a=>h('button',{class:a.kind||'',disabled:!!a.off,onclick:a.fn},a.label)))}
 /* standard bet / auto loop. play() resolves false when the bet could not be placed */
 simple(play,label='Bet',auto=true){const draw=()=>this.actions(this.on?[{label:this.left(),fn:()=>{this.on=false;draw()}}]:[{label,kind:'go',off:this.busy,fn:one},auto&&{label:'Auto',kind:'side',off:this.busy,fn:()=>autoSheet(()=>this.auto(run,draw))}]);
  const run=async()=>{this.lock(true);draw();const ok=await play();this.lock(false);draw();return ok!==false};const one=()=>this.busy||run();draw()}
 left(){return this.todo===Infinity?'Stop auto':`Stop auto (${this.todo} left)`}
 async auto(run,draw,gap=350,adjust=true){if(this.busy||this.on)return;const A=S.auto,base=S.bet,s0=S.ret-S.wag;this.on=true;this.todo=A.n||Infinity;draw();let why='';
  while(this.on&&this.todo>0){const n0=S.ret-S.wag;if(!await run()){this.on=false;break}this.todo--;draw();const net=r2(S.ret-S.wag-n0),tot=r2(S.ret-S.wag-s0);if(A.profit>0&&tot>=A.profit){why='Auto stopped: profit target reached';break}if(A.loss>0&&-tot>=A.loss){why='Auto stopped: loss limit reached';break}
   if(adjust&&net){const k=net>0?A.win:A.lose;if(k==='Double')this.setBet(S.bet*2);else if(k==='+50%')this.setBet(S.bet*1.5);else if(k==='Back to start')this.setBet(base)}await this.sleep(gap)}
  this.on=false;if(!this.alive)return;if(adjust&&S.bet!==base)this.setBet(base);if(why)toast(why);draw()}
 hist(){const e=h('div',{class:'hist'});return{el:e,add(t,c){e.append(h('span',{class:c||''},t));while(e.children.length>9)e.firstChild.remove()}}}
 end(){this.alive=false;this.on=false;if(this.open>0){S.bal=r2(S.bal+this.open);this.open=0;showBal();toast('Round cancelled, bet returned')}}
}
function seg(label,items,val,cb){const bs=items.map(i=>h('button',{'aria-pressed':i===val,class:i===val?'on':'',onclick:()=>{bs.forEach(b=>{const x=b===bs[items.indexOf(i)];b.classList.toggle('on',x);b.setAttribute('aria-pressed',x)});snd.tick();cb(i)}},String(i)));return h('div',null,label&&h('div',{class:'lab'},label),h('div',{class:'seg'},bs))}
function numField(label,val,cb){const i=h('input',{class:'fld',type:'text',inputmode:'decimal',value:val,'aria-label':label});i.oninput=()=>cb(parseFloat(i.value.replace(',','.')),false);i.onblur=()=>{const v=cb(parseFloat(i.value.replace(',','.')),true);if(v!=null)i.value=v};i.onkeydown=e=>{if(e.key==='Enter')i.blur()};const l=h('label',null,h('div',{class:'lab'},label),i);l.inp=i;return l}
function slider(label,min,max,val,cb,show=v=>v){const b=h('b',null,show(val)),i=h('input',{type:'range',min,max,step:1,value:val,'aria-label':label});i.oninput=()=>{b.textContent=show(+i.value);cb(+i.value)};const e=h('div',null,h('div',{class:'lab'},label,b),i);e.inp=i;return e}
function spots(list,val,cb){const bs=list.map(([k,t,s])=>h('button',{class:'spot'+(k===val?' on':''),onclick:()=>{bs.forEach((b,i)=>b.classList.toggle('on',list[i][0]===k));snd.chip();cb(k)}},t,h('small',null,s)));return h('div',{class:'spots',style:list.length===2||list.length===4?'grid-template-columns:1fr 1fr':''},bs)}
/* ---- cards ---- */
const RN=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const SP=['M12 2C9 7 3 10 3 15a4.6 4.6 0 0 0 7.8 3.2L9.500 22h5l-1.300-3.800A4.600 4.600 0 0 0 21 15c0-5-6-8-9-13z','M12 21C5 15 2 11.500 2 7.800A5 5 0 0 1 12 6a5 5 0 0 1 10 1.800C22 11.500 19 15 12 21z','M12 1.500 20 12l-8 10.500L4 12z','M12 2a4.700 4.700 0 0 0-4.200 6.800A4.700 4.700 0 1 0 10.800 16L9.500 22h5l-1.300-6a4.700 4.700 0 1 0 3-7.200A4.700 4.700 0 0 0 12 2z'];
const suit=s=>`<svg viewBox="0 0 24 24" fill="currentColor"><path d="${SP[s]}"/></svg>`;
const SN=['spades','hearts','diamonds','clubs'];
const PX={2:[[36,22],[36,82]],3:[[36,22],[36,52],[36,82]],4:[[25,22],[47,22],[25,82],[47,82]],9:[[25,20],[47,20],[25,41],[47,41],[36,52],[25,63],[47,63],[25,84],[47,84]],10:[[25,20],[47,20],[36,30],[25,41],[47,41],[25,63],[47,63],[36,74],[25,84],[47,84]]};PX[5]=[...PX[4],[36,52]];PX[6]=[...PX[4],[25,52],[47,52]];PX[7]=[...PX[6],[36,37]];PX[8]=[...PX[7],[36,67]];
const sg=(s,x,y,z,f)=>`<path transform="translate(${x} ${y}) scale(${f?-z:z}) translate(-12 -12)" d="${SP[s]}"/>`;
function cardFace(c){const red=c.s===1||c.s===2,ten=c.r===10,k=`<text x="${ten?10.500:9.500}" y="17" text-anchor="middle" font-size="${ten?15:17}" font-weight="800" ${ten?'letter-spacing="-1.5"':''}>${RN[c.r]}</text>${sg(c.s,9.5,25,.48)}`;let m='';
 if(c.r===1)m=sg(c.s,36,52,1.75);else if(c.r<11)m=PX[c.r].map(([x,y])=>sg(c.s,x,y,.56,y>55)).join('');
 else{const a=red?'#c8242f':'#23303f',h2=`<path d="${c.r===13?'M24 37l-2-12 6 5 8-9 8 9 6-5-2 12z':c.r===12?'M25 37l-3-11 7 4 3-8 4 7 4-7 3 8 7-4-3 11z':'M24 37c0-10 5-14 13-14 7 0 11 3 12 8l-7-1 5 7z'}" fill="#ffb52e" stroke="${a}" stroke-width="1.2" stroke-linejoin="round"/>`;m=`<rect x="18.500" y="12" width="35" height="80" rx="4" fill="${red?'#fbe5dc':'#e3eaf0'}" stroke="${a}" stroke-width="1.200"/><path d="M19 70 53 34v54a4 4 0 0 1-4 4H23a4 4 0 0 1-4-4z" fill="${a}" opacity=".14"/>${h2}<text x="36" y="67" text-anchor="middle" font-size="33" font-weight="850">${RN[c.r]}</text>${sg(c.s,36,80,.62)}`}
 return`<svg viewBox="0 0 72 104" fill="${red?'#c8242f':'#1c2426'}" font-family="Archivo,sans-serif">${m}${k}<g transform="rotate(180 36 52)">${k}</g></svg>`}
function cardEl(c,down,sm){return h('div',{class:'card'+(down?' down':'')+(sm?' sm':''),role:'img','aria-label':down?'Face-down card':RN[c.r]+' of '+SN[c.s]},h('div',{class:'ci'},h('div',{class:'cf fr',html:cardFace(c)}),h('div',{class:'cf bk'})))}
const flip=(e,c)=>{e.classList.remove('down');e.setAttribute('aria-label',RN[c.r]+' of '+SN[c.s]);snd.card()};
function shoe(n){let d=[];return()=>{if(d.length<n*52*.25||!d.length){d=[];for(let k=0;k<n;k++)for(let s=0;s<4;s++)for(let r=1;r<14;r++)d.push({r,s});shuffle(d)}return d.pop()}}
const deck=()=>{const d=[];for(let s=0;s<4;s++)for(let r=1;r<14;r++)d.push({r,s});return shuffle(d)};
const hi=c=>c.r===1?14:c.r;
/* ---- 3D dice ---- */
const PIP=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],ROT=[[],[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]];
function dieEl(red){const f=['rotateY(0)','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)'];let turn=0;
 const cube=h('div',{class:'cube'},f.map((t,i)=>h('div',{class:'face',style:`transform:${t} translateZ(34px)`},range(9).map(k=>PIP[i+1].includes(k)?h('i'):h('s')))));
 const e=h('div',{class:'die'+(red?' reddie':'')},cube);e.show=(n,roll)=>{if(roll)turn+=2;cube.style.transitionDuration=S.fast?'.4s':'1.1s';cube.style.transform=`rotateX(${ROT[n][0]+360*turn}deg) rotateY(${ROT[n][1]+360*turn}deg)`;e.setAttribute('aria-label','Die showing '+n)};e.setAttribute('role','img');e.show(1+rint(6));return e}
function canvas(w,hh,cap=3){const c=h('canvas',{style:`width:${w}px;height:${hh}px`}),d=Math.min(cap,devicePixelRatio||1);c.width=w*d;c.height=hh*d;const x=c.getContext('2d');x.scale(d,d);return[c,x]}
const GAMES=[],TOUCH=matchMedia('(pointer:coarse)').matches;
/* tile and stage colours: [bright, deep] */
const TINT={roulette:['#1f8f62','#0b3d2a'],craps:['#c2394a','#4a0f1c'],sicbo:['#c97a1c','#4d2706'],blackjack:['#1c7f8c','#07343c'],baccarat:['#a33a5e','#3d0f24'],poker:['#3a5fd0','#121f55'],threecard:['#7d3fb8','#2b1050'],war:['#a84a2c','#40160a'],hilo:['#2a9a72','#0a3b2b'],plinko:['#d0447a','#4b0f2e'],mines:['#2c86c9','#0a2f50'],crash:['#5a48d6','#1a1250'],dice:['#2f9e8f','#093a36'],limbo:['#7a4be0','#250f58'],tower:['#4a68c8','#141f4e'],coin:['#c99a1c','#4a3403'],road:['#5b8f3a','#1c3510'],rps:['#b8563a','#451a0c'],slots:['#cf3f52','#4c0d1c'],keno:['#8a4fd0','#2d1158'],wheel:['#d07a2a','#4b2406'],diamonds:['#2b9fd0','#083a52'],scratch:['#5f8f8a','#1a3533'],holdem:['#22806a','#062f28'],caribbean:['#1f86b8','#06304a'],letride:['#9a7a22','#372806'],dragon:['#c4472e','#450f0a'],andar:['#b0508a','#401232'],reddog:['#b03a3a','#3e0c10'],deuces:['#2f7fd0','#0b2c56'],usroulette:['#a8323f','#3b0b14'],bigsix:['#3f9a4a','#0f3517'],classic:['#b8262f','#3f060c'],tumble:['#8a3fc0','#2c0c4a'],horses:['#6f9a34','#22370c'],pump:['#d04a5a','#480e1c'],cases:['#6a7a8c','#1c2530'],penalty:['#2f9a56','#08351b'],cups:['#c08a2e','#432a06'],colors:['#4a4f8f','#14162f']};
const chipCol=v=>v>=1e4?['#ffb52e','#7a4d00','#2a1a00']:v>=1000?['#7d3fb8','#fff','#fff']:v>=100?['#1b2321','#ffb52e','#fff']:v>=25?['#17804f','#fff','#fff']:v>=5?['#d8373f','#fff','#fff']:['#eef5f0','#2b6fd0','#1b2321'];
