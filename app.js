'use strict';
const GRP=['Table games','Card games','Quick games','Luck games'];
const icon=g=>`<svg viewBox="0 0 48 48" aria-hidden="true">${g.ic}</svg>`;
let ctx=null;
const closeMenu=()=>document.body.classList.remove('menu');
function side(cur){const all='<svg viewBox="0 0 48 48"><g fill="#ffb52e"><rect x="6" y="6" width="16" height="16" rx="4"/><rect x="26" y="6" width="16" height="16" rx="4"/><rect x="6" y="26" width="16" height="16" rx="4"/><rect x="26" y="26" width="16" height="16" rx="4"/></g></svg>',cog='<svg viewBox="0 0 48 48"><g stroke="#eef5f0" stroke-width="4" stroke-linecap="round"><path d="M6 14h36M6 34h36"/></g><circle cx="31" cy="14" r="6" fill="#ffb52e"/><circle cx="17" cy="34" r="6" fill="#ffb52e"/></svg>';
 $('#side').replaceChildren(h('div',{class:'brand'},'Playchips'),nav('All games',all,()=>go(''),!cur),nav('Settings and money',cog,()=>{closeMenu();sheet()}),...GRP.flatMap((n,i)=>[h('h2',null,n),...GAMES.filter(g=>g.grp===i).map(g=>nav(g.name,icon(g),()=>go(g.id),cur===g.id))]))}
const nav=(t,ic,fn,on)=>h('button',{class:on?'on':'',onclick:fn,'aria-current':on?'page':null},h('span',{html:ic}),t);
function go(id){if(ctx){ctx.end();ctx=null}closeMenu();const g=GAMES.find(v=>v.id===id),w=h('div',{class:'wrap'}),m=$('#main');$('#dock').hidden=true;$('#dock').replaceChildren();m.replaceChildren(w);m.scrollTop=0;$('#title').textContent=g?g.name:'Playchips';side(g?g.id:'');
 if(g){if(S.bet>S.bal&&S.bal>=.01)S.bet=Math.max(.01,Math.min(10,Math.floor(S.bal*100)/100));ctx=new Ctx(g,w);g.mount(ctx);return}
 const alone=navigator.standalone||matchMedia('(display-mode:standalone)').matches,ios=/iPhone|iPad/.test(navigator.userAgent);
 w.append(h('div',{class:'lobhead'},h('h2',null,'What do you want to play?'),h('p',null,`${GAMES.length} games, all with pretend money. You start with $1,000 each time you open the app.`)),ios&&!alone?h('div',{class:'hint'},h('b',null,'Install it: '),'tap Share in Safari, then Add to Home Screen.'):'',...GRP.map((n,i)=>h('section',{class:'grp'},h('h3',null,n),h('div',{class:'tiles'},GAMES.filter(v=>v.grp===i).map(v=>h('button',{class:'tile g'+i,onclick:()=>go(v.id),html:icon(v)+`<span>${v.name}</span>`}))))))}
/* ---- settings ---- */
let offline=false,back;
function sheet(){const p=$('.sheetin'),inp=h('input',{class:'fld',type:'text',inputmode:'decimal',value:S.bal.toFixed(2),'aria-label':'Set balance'});back=document.activeElement;
 const add=n=>{setBal(S.bal+n);snd.chip();inp.value=S.bal.toFixed(2);st()};const set=()=>{const v=parseFloat(inp.value.replace(/[,\s$]/g,''));if(!(v>=0))return toast('Enter an amount');setBal(v);inp.value=S.bal.toFixed(2);inp.blur();toast('Balance set to '+fmt(S.bal));st()};inp.onfocus=()=>setTimeout(()=>inp.select(),0);inp.onkeydown=e=>{if(e.key==='Enter')set()};
 const now=h('b',{style:'font-size:26px;font-weight:800'}),stats=h('div',{class:'stats'}),st=()=>{now.textContent=fmt(S.bal);const n=r2(S.ret-S.wag);stats.replaceChildren(...[['Rounds',S.rounds],['Net result',(n<0?'−':'+')+fmt(Math.abs(n))],['Best win',fmt(S.best)]].map(([a,b])=>h('div',null,h('small',null,a),b)))};st();
 const tog=(t,k)=>{const b=h('button',{class:'tog'+(S[k]?' on':''),role:'switch','aria-checked':String(S[k]),onclick:()=>{S[k]=!S[k];Store.set(k,S[k]);b.classList.toggle('on',S[k]);b.setAttribute('aria-checked',S[k]);if(S.sound){ac();snd.tick()}}},t,h('i'));return b};
 p.replaceChildren(h('div',{class:'hd'},h('h2',null,'Settings and money'),h('button',{class:'btn',onclick:hide},'Done')),
 h('div',null,h('h3',null,'Your money'),now),
 h('div',null,h('h3',null,'Add money'),h('div',{class:'add'},[100,1000,10000,1e6].map(n=>h('button',{onclick:()=>add(n)},'+$'+short(n))))),
 h('div',null,h('h3',null,'Set an exact amount'),h('div',{class:'setrow'},inp,h('button',{class:'btn gold',onclick:set},'Set'),h('button',{class:'btn',onclick:()=>{setBal(START);inp.value=S.bal.toFixed(2);st()}},'Reset'))),
 h('div',null,tog('Sound','sound'),tog('Fast play (shorter animations)','fast')),
 h('div',null,h('h3',null,'This session'),stats),
 h('p',{class:'sub',style:'text-align:left'},(offline?'Saved on this device, so it works offline. ':'Open it once with internet so it can save itself for offline play. ')+'Money is pretend and goes back to $1,000 each time the app is opened.'));
 $('#sheet').hidden=false;p.scrollTop=0;p.querySelector('.btn').focus({preventScroll:true})}
function hide(){$('#sheet').hidden=true;back&&back.focus&&back.focus({preventScroll:true})}
$('#sheet').onclick=e=>{if(e.target.id==='sheet')hide()};
$('#wallet').onclick=sheet;$('#menu').onclick=()=>document.body.classList.add('menu');$('#scrim').onclick=closeMenu;
addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();if(!$('#sheet').hidden)hide()}});
document.addEventListener('gesturestart',e=>e.preventDefault());
showBal();go('');
if('serviceWorker'in navigator&&location.protocol!=='file:'){navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>offline=true).catch(()=>{})}
