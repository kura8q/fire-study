'use strict';
const KEY='apao-study-v1',$=q=>document.querySelector(q);
const SUB={water:{n:'水與化學系統',f:'水與化學系統消防安全設備概要',c:16,d:2},fire:{n:'火災學',f:'火災學概要',c:16,d:2,b:4,bd:2},law:{n:'消防法規',f:'消防法規概要',c:18,d:6},alarm:{n:'警報與避難',f:'警報與避難系統消防安全設備概要',c:11,d:0}};
const SK=Object.keys(SUB),sn=s=>SUB[s]?SUB[s].n:s==='admin'?'考試事務':'綜合',WD='日一二三四五六';
const lessons=s=>{const o=SUB[s],r=[];for(let i=1;i<=(o.b||0);i++)r.push({id:s+'-b'+i,s,i,b:1,n:`基礎課第 ${i} 堂`});for(let i=1;i<=o.c;i++)r.push({id:s+'-'+i,s,i,n:`第 ${i} 堂`});return r};
const ALL=SK.flatMap(lessons);
/* dates */
const p2=n=>String(n).padStart(2,'0'),ymd=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)},diff=(a,b)=>Math.round((pd(b)-pd(a))/864e5),dow=s=>pd(s).getDay(),today=()=>ymd(new Date());
const md=s=>{const d=pd(s);return`${d.getMonth()+1}/${d.getDate()}`},mdw=s=>`${md(s)}（${WD[dow(s)]}）`;
const tmin=t=>{const[a,b]=t.split(':').map(Number);return a*60+b},mt=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60),hm=m=>{m=Math.round(m);return m<60?`${m} 分`:`${Math.floor(m/60)} 小時${m%60?` ${m%60} 分`:''}`};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* state */
function fresh(){const done={};for(const s of SK){const o=SUB[s];for(const l of lessons(s))if(l.i<=(l.b?o.bd:o.d))done[l.id]='before'}
 const rest={};['2027-02-05','2027-02-06','2027-02-07','2027-02-08'].forEach(d=>rest[d]=1);
 return{v:1,exam:'2027-06-05',examEnd:'2027-06-07',regS:'2027-02-23',regE:'2027-03-04',per:[0,1,1,1,1,0,1],wk:'19:30',we:'09:30',len:120,rest,done,tasks:[],wrong:[],scores:[],coins:0,love:0,bag:{},own:{},on:{},timer:null}}
let S;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const isNew=!S;if(isNew)S=fresh();else S={...fresh(),...S};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('裝置空間不足，沒有存成功')}}
/* ---------- planner ---------- */
function plan(start){
 const out=[],P=S.per,kept=new Set(S.tasks.filter(t=>t.l&&!t.done).map(t=>t.l));
 const mk=(d,t,m,s,k,n,l)=>out.push({id:uid(),d,t:mt(t),m,s,k,n,l,a:1});
 /* interleave: spread every subject evenly over the remaining run */
 const q=SK.flatMap(s=>{const r=ALL.filter(l=>l.s===s&&!S.done[l.id]&&!kept.has(l.id));return r.map((l,i)=>({l,p:(i+.5)/r.length}))}).sort((a,b)=>a.p-b.p).map(x=>x.l);
 const sprint=add(S.exam,-35),last=add(S.exam,-7),st=d=>tmin([0,6].includes(dow(d))?S.we:S.wk);
 let d=start,lessonEnd=null,wkSub=[];
 if(q.length&&P.some(x=>x>0))while(q.length&&d<S.exam){
  if(dow(d)===1)wkSub=[];
  if(!S.rest[d]){let t=st(d),n=P[dow(d)],today_=[];
   for(;n>0&&q.length;n--){const l=q.shift();mk(d,t,S.len,l.s,'lesson',l.n,l.id);t+=S.len+10;today_.push(l.s);wkSub.push(l.s);lessonEnd=d}
   if(today_.length)mk(d,t,30,today_.length>1?'all':today_[0],'review','整理重點＋10 題練習');
   else if(dow(d)===0)mk(d,t,90,'all','review','本週總複習，重做錯題');
   else mk(d,t,45,wkSub[0]||'all','drill',d===start?'複習已上完的堂數':'考古題 20 題')}
  d=add(d,1)}
 const left=q.length;
 /* second pass */
 const day2=[];for(let x=d;x<sprint;x=add(x,1))if(!S.rest[x])day2.push(x);
 const rot={1:'law',2:'fire',3:'water',4:'alarm'},slots={};for(const s of SK)slots[s]=day2.filter(x=>rot[dow(x)]===s);
 let sat=0;
 for(const x of day2){const w=dow(x),t=st(x),s=rot[w];
  if(s){const i=slots[s].indexOf(x),N=slots[s].length,c=SUB[s].c,a=Math.floor(i*c/N)+1,b=Math.max(a,Math.floor((i+1)*c/N));mk(x,t,60,s,'review',`二輪複習第 ${a===b?a:a+'–'+b} 堂`);mk(x,t+70,50,s,'drill','同單元考古題')}
  else if(w===5)mk(x,t,60,'all','review','重做本週錯題');
  else if(w===6){const s=SK[sat++%4];mk(x,t,90,s,'mock','限時寫一份考古題');mk(x,t+105,60,s,'review','對答案，錯題記進錯題本')}
  else mk(x,t,60,'all','review','本週總複習')}
 /* sprint */
 const d3=x=>{const w=dow(x),t=st(x);
  if(w===6||w===0){const a=w===6?['water','fire']:['law','alarm'];mk(x,t,90,a[0],'mock','限時模考');mk(x,t+110,90,a[1],'mock','限時模考')}
  else if(w===5)mk(x,t,60,'all','review','背誦數據與法條');
  else{const s=rot[w];mk(x,t,60,s,'review','檢討模考，補弱點');mk(x,t+70,50,s,'drill','申論題練寫')}};
 for(let x=d>sprint?d:sprint;x<last;x=add(x,1))if(!S.rest[x])d3(x);
 const F=['water','fire','law','alarm'];let k=0;
 for(let x=d>last?d:last;x<S.exam;x=add(x,1)){const r=diff(x,S.exam),t=st(x);
  if(r===1)mk(x,t,30,'admin','admin','備妥證件文具、確認考場，早點睡');
  else if(r===2)mk(x,t,60,'all','review','翻一遍錯題本');
  else mk(x,t,90,F[k++%4],'review','考前總整理')}
 const adm=(x,n)=>{if(x>=start&&!S.tasks.some(t=>t.k==='admin'&&t.n===n&&t.done))out.push({id:uid(),d:x,t:'12:30',m:30,s:'admin',k:'admin',n,a:1})};
 adm(add(S.regS,-8),'看報名簡章，準備照片和學歷文件');adm(S.regS,'報名開始，今天就報');adm(add(S.regE,-2),'確認報名和繳費都完成');
 return{out,left,lessonEnd}}
function replan(first){const td=today();let start=td;
 if(first){start=td<'2026-12-18'?'2026-12-18':td;if(start===td&&new Date().getHours()>=20)start=add(td,1)}
 else if(S.tasks.some(t=>t.d===td&&t.a&&t.done))start=add(td,1);
 S.tasks=S.tasks.filter(t=>t.done||(t.id===S.timer?.id)||!((t.a&&t.d>=start)||(t.d<td&&(t.a||t.k==='lesson'))));
 const r=plan(start);S.tasks.push(...r.out);S.left=r.left;save();return r}
if(isNew)replan(true);
const byDay=d=>S.tasks.filter(t=>t.d===d).sort((a,b)=>a.t<b.t?-1:1);
const behind=()=>{const td=today(),has=new Set(S.tasks.filter(t=>t.l&&!t.done).map(t=>t.l));return{late:S.tasks.filter(t=>!t.done&&t.d<td&&(t.a||t.k==='lesson')).length,un:ALL.filter(l=>!S.done[l.id]&&!has.has(l.id)).length}};
const lessonEnd=()=>S.tasks.filter(t=>t.l&&!t.done).map(t=>t.d).sort().pop();
const prog=s=>{const a=s?lessons(s):ALL,d=a.filter(l=>S.done[l.id]).length;return{d,n:a.length,p:d/a.length}};
const dueW=()=>S.wrong.filter(w=>w.next&&w.next<=today());
/* ---------- art: original mascot 阿泡, a ringed seal in a fire helmet ---------- */
function seal(o={}){const m=o.m||'ok',on=S.on;
 const eye=m==='sleep'?'<path d="M62 92q8 7 16 0M122 92q8 7 16 0" class="l"/>':m==='yay'?'<path d="M62 94q8-11 16 0M122 94q8-11 16 0" class="l"/>':'<ellipse cx="70" cy="90" rx="8" ry="10" fill="#14293a"/><ellipse cx="130" cy="90" rx="8" ry="10" fill="#14293a"/><circle cx="73" cy="86" r="3" fill="#fff"/><circle cx="133" cy="86" r="3" fill="#fff"/>';
 const ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#4d7391" stroke-width="4"/>`;
 return`<g style="--x:0"><style>.l{fill:none;stroke:#14293a;stroke-width:4;stroke-linecap:round}</style>
 <path d="M134 182q34-18 52 2q-12 2-14 12q-22 4-44-4z" fill="#4d7391"/>
 <path d="M100 34c38 0 56 26 57 56c1 24 13 44 11 70c-2 28-34 36-68 36s-66-8-68-36c-2-26 10-46 11-70c1-30 19-56 57-56z" fill="#7099b5"/>
 ${ring(49,134,8)}${ring(152,128,7)}${ring(157,154,5)}${ring(44,158,5)}
 <path d="M100 128c27 0 42 18 42 38c0 20-18 28-42 28s-42-8-42-28c0-20 15-38 42-38z" fill="#d5e6ec"/>
 <path d="M42 136c-20 8-28 24-26 36c14 2 28-6 36-20z" fill="#5d87a5"/><path d="M158 136c20 8 28 24 26 36c-14 2-28-6-36-20z" fill="#5d87a5"/>
 <path d="M100 98c10 0 24 4 24 15s-12 14-24 14s-24-3-24-14s14-15 24-15z" fill="#d5e6ec"/>
 <path d="M92 101h16q2 8-8 10q-10-2-8-10z" fill="#14293a"/><path d="M100 110v4M100 114q-6 6-11 1M100 114q6 6 11 1" class="l" style="stroke-width:3"/>
 <path d="M76 110l-17-4M76 116l-17 2M124 110l17-4M124 116l17 2" stroke="#14293a" stroke-width="2" stroke-linecap="round"/>
 ${eye}
 ${on.goggles?'<path d="M44 90h112" stroke="#14293a" stroke-width="5"/><rect x="52" y="73" width="38" height="34" rx="14" fill="#8fe0e8" fill-opacity=".4" stroke="#e7b02f" stroke-width="5"/><rect x="110" y="73" width="38" height="34" rx="14" fill="#8fe0e8" fill-opacity=".4" stroke="#e7b02f" stroke-width="5"/>':''}
 ${on.scarf?'<path d="M50 128q50 22 100 0l3 13q-53 22-106 0z" fill="#e7b02f"/><path d="M128 138l18-4l4 34l-18 2z" fill="#cf9618"/>':''}
 <path d="M36 66c0-40 30-58 64-58s64 18 64 58c-40-13-88-13-128 0z" fill="#de4a26"/><path d="M26 70c44-20 104-20 148 0c3 6 0 10-5 9c-44-14-94-14-138 0c-5 1-8-3-5-9z" fill="#b93617"/>
 <path d="M91 10h18l3 44h-24z" fill="#b93617"/><path d="M100 24c10 13 14 18 14 25a14 14 0 0 1-28 0c0-7 4-12 14-25z" fill="#fff"/>
 ${on.ring?'<ellipse cx="100" cy="164" rx="80" ry="19" fill="none" stroke="#fff" stroke-width="17"/><ellipse cx="100" cy="164" rx="80" ry="19" fill="none" stroke="#de4a26" stroke-width="17" stroke-dasharray="36 40"/>':''}
 ${m==='sleep'?'<text x="160" y="46" font-size="26" font-weight="800" fill="#fff">Z</text><text x="180" y="24" font-size="18" font-weight="800" fill="#fff">z</text>':''}</g>`}
const svg=(b,v='0 0 200 200',c='')=>`<svg viewBox="${v}" class="${c}" aria-hidden="true">${b}</svg>`;
const foam=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><circle r="16"/><circle cx="20" cy="4" r="12"/><circle cx="-20" cy="5" r="12"/><circle cx="36" cy="9" r="7"/><circle cx="-35" cy="10" r="7"/></g>`;
const ART={fish:'<path d="M6 30q18-20 38 0q-20 20-38 0z" fill="#6aa5c4"/><path d="M42 30l12-11v22z" fill="#4d86a6"/><circle cx="16" cy="28" r="2.5" fill="#14293a"/>',
 shrimp:'<path d="M14 18c22-10 36 6 30 22c-3 8-14 10-18 4c8 0 10-8 5-13c-5-4-11-2-17-5z" fill="#f08a63"/><path d="M14 18l-8-8M14 22l-9-2" stroke="#d2431f" stroke-width="2.5" stroke-linecap="round"/><path d="M28 17l-3 11M38 25l-9 5M42 36l-9-1" stroke="#d2431f" stroke-width="2.5"/>',
 jelly:'<path d="M14 44c0-20 4-28 16-28s16 8 16 28z" fill="#7bcabf"/><ellipse cx="30" cy="45" rx="20" ry="4" fill="#9dbac8"/><circle cx="24" cy="26" r="3" fill="#fff"/><circle cx="36" cy="33" r="2" fill="#fff"/>',
 ice:'<path d="M18 28h24l-12 26z" fill="#d79a4c"/><circle cx="30" cy="20" r="13" fill="#bfe3f2"/><circle cx="25" cy="16" r="3" fill="#fff"/>',
 scarf:'<path d="M8 20q22 14 44 0l2 10q-24 13-48 0z" fill="#e7b02f"/><path d="M38 28l10-3l3 24l-11 1z" fill="#cf9618"/>',
 goggles:'<path d="M2 30h56" stroke="#14293a" stroke-width="4"/><rect x="7" y="19" width="21" height="21" rx="8" fill="#8fe0e8" stroke="#e7b02f" stroke-width="4"/><rect x="32" y="19" width="21" height="21" rx="8" fill="#8fe0e8" stroke="#e7b02f" stroke-width="4"/>',
 ring:'<circle cx="30" cy="30" r="18" fill="none" stroke="#fff" stroke-width="12"/><circle cx="30" cy="30" r="18" fill="none" stroke="#de4a26" stroke-width="12" stroke-dasharray="14.1 14.1"/>',
 hydrant:'<path d="M20 52V24q0-12 10-12t10 12v28z" fill="#de4a26"/><path d="M15 22h30v6H15zM14 48h32v7H14z" fill="#b93617"/><circle cx="30" cy="37" r="6" fill="#e7b02f"/><path d="M12 33h8v8h-8zM40 33h8v8h-8z" fill="#b93617"/>',
 ext:'<rect x="20" y="20" width="20" height="35" rx="7" fill="#de4a26"/><path d="M27 12h6v9h-6zM22 9h17v5H22z" fill="#29485c"/><path d="M27 16q-14 0-13 20" fill="none" stroke="#29485c" stroke-width="3.5"/><rect x="24" y="32" width="12" height="12" rx="2" fill="#fff"/>',
 bell:'<circle cx="30" cy="30" r="20" fill="#de4a26"/><circle cx="30" cy="30" r="12" fill="#b93617"/><circle cx="30" cy="30" r="5" fill="#fff"/>',
 night:'<rect x="6" y="8" width="48" height="44" rx="10" fill="#17304f"/><path d="M38 18a11 11 0 1 0 6 18a13 13 0 0 1-6-18z" fill="#f7dd8a"/><circle cx="18" cy="20" r="2" fill="#fff"/><circle cx="16" cy="38" r="1.6" fill="#fff"/>'};
const GOODS=[['fish','小魚乾',10,'f'],['shrimp','蝦子',10,'f'],['jelly','海藻凍',10,'f'],['ice','冰淇淋',15,'f'],['scarf','黃圍巾',30,'w'],['goggles','潛水鏡',40,'w'],['ring','救生圈',50,'w'],['hydrant','消防栓',40,'r'],['ext','滅火器',40,'r'],['bell','警鈴',40,'r'],['night','夜晚海邊',60,'r']];
function room(m){const n=S.on.night,o=S.on;return`<svg viewBox="0 0 400 270" preserveAspectRatio="xMidYMax slice" role="img" aria-label="阿泡的海邊"><rect width="400" height="270" fill="${n?'#17304f':'#a9d8e6'}"/>
 ${n?'<path d="M330 30a24 24 0 1 0 14 40a28 28 0 0 1-14-40z" fill="#f7dd8a"/><g fill="#fff"><circle cx="60" cy="40" r="2"/><circle cx="120" cy="26" r="1.6"/><circle cx="280" cy="50" r="1.8"/><circle cx="90" cy="84" r="1.5"/></g>':'<circle cx="335" cy="50" r="24" fill="#f7cf6a"/><g opacity=".85">'+foam(70,46,.8)+'</g>'}
 <path d="M-40 140q25-12 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V270H-40z" fill="${n?'#22506e':'#4f9dbd'}"/><path d="M-60 212q260-46 520 0V270H-60z" fill="${n?'#8c93a0':'#f0ddb6'}"/>
 ${o.hydrant?`<g transform="translate(46 160) scale(1.25)">${ART.hydrant}</g>`:''}${o.ext?`<g transform="translate(278 168) scale(1.1)">${ART.ext}</g>`:''}${o.bell?`<g transform="translate(296 104) scale(1)"><path d="M27 48h6v62h-6z" fill="#7a5a3a"/>${ART.bell}</g>`:''}
 <g class="${m==='yay'?'hop':'bob'}" style="transform-box:fill-box"><g transform="translate(118 78) scale(.83)">${seal({m})}</g></g>${foam(120,246,.8)}${foam(268,250,.9)}</svg>`}
/* ---------- views ---------- */
let V={tab:'home',cal:'month',d:today(),sub:'water',mood:'ok'};
const IC={home:'<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',cal:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',study:'<path d="M12 6q-4-3-8-1v13q4-2 8 1q4-3 8-1V5q-4-2-8 1zM12 6v13"/>',pet:'<path d="M12 4c6 0 7 5 7 9s-2 7-7 7s-7-3-7-7s1-9 7-9z"/><path d="M9 11v.5M15 11v.5M10 15q2 2 4 0"/>',stat:'<path d="M5 20V12M12 20V5M19 20V9"/>'};
const TABS=[['home','今日'],['cal','日曆'],['study','課程'],['pet','阿泡'],['stat','統計']];
const taskH=t=>`<div class="task ${t.done?'on':''}" style="--c:var(--${t.s})"><button class="ck" data-a="tick" data-i="${t.id}" aria-pressed="${!!t.done}" aria-label="完成 ${esc(t.n)}"><i>${t.done?'✓':''}</i></button><div class="tm">${t.t}<small>${mt(tmin(t.t)+t.m)}</small></div><button class="tb" data-a="edit" data-i="${t.id}"><span class="tag">${sn(t.s)}</span><span class="tt">${esc(t.n)}</span></button>${t.done?`<span class="mut" style="text-align:center;font-size:12px">${t.act?hm(t.act):''}</span>`:`<button class="play" data-a="start" data-i="${t.id}" aria-label="開始計時 ${esc(t.n)}"><svg viewBox="0 0 16 16"><path d="M4 2l10 6-10 6z"/></svg></button>`}</div>`;
const listH=d=>{const a=byDay(d);return a.length?a.map(taskH).join(''):`<p class="mut" style="padding:10px 0">${S.rest[d]?'休息日，好好放鬆。':d>=S.exam&&d<=S.examEnd?'考試梯次，加油！':'這天沒有安排。'}</p>`};
function notice(){const b=behind();let h='';
 if(b.late||b.un)h+=`<div class="card note"><p><b>${[b.late?`${b.late} 項進度還沒完成`:'',b.un?`${b.un} 堂課還沒排進日曆`:''].filter(Boolean).join('，')}</b></p><p class="mut" style="margin:2px 0 10px">重排會把剩下的課從今天起重新分配，已完成和你自己加的項目不會動。</p><button class="btn p" data-a="replan">重新安排</button></div>`;
 return h}
const VIEW={
home(){const td=today(),n=diff(td,S.exam),p=prog(),h=18+p.p*62,a=byDay(td),dn=a.filter(t=>t.done).length,w=dueW(),reg=td<S.regS?`報名 ${mdw(S.regS)}開始，還有 ${diff(td,S.regS)} 天`:td<=S.regE?`報名中，${mdw(S.regE)}截止`:'';
 return`<section class="tank"><div class="tx">${n>0?`距離考試<b>${n}</b>天`:n>=-2?'考試梯次<b>加油</b>':'考完了<b>辛苦了</b>'}</div><div class="pet" style="bottom:calc(${h}% - 62px)">${svg(seal({m:a.length&&dn===a.length?'yay':'ok'}),'0 0 200 200','bob')}</div><div class="w" style="height:${h}%"><svg viewBox="0 0 400 16" preserveAspectRatio="none"><path d="M0 8q25-14 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V16H0z" fill="#3f95b8"/></svg><i></i></div><div class="lv">課程 ${p.d} / ${p.n} 堂<br>每上完一堂，水位就升高</div></section>${notice()}
 <div class="grid2"><section class="card"><div class="row sp"><h2>今天 ${mdw(td)}</h2><button class="btn" data-a="new" data-d="${td}">新增</button></div>${listH(td)}</section>
 <div><section class="card"><div class="row sp"><h2>今日進度</h2><b>${dn} / ${a.length}</b></div><div class="bar" style="margin:10px 0 8px"><i style="width:${a.length?dn/a.length*100:0}%"></i></div><p class="mut">預計 ${hm(a.reduce((x,t)=>x+t.m,0))}，實際 ${hm(a.reduce((x,t)=>x+(t.act||0),0))}</p></section>
 ${reg?`<section class="card"><h2>考試報名</h2><p>${reg}</p></section>`:''}
 ${w.length?`<section class="card"><h2>今天要複習的錯題</h2>${w.slice(0,5).map(wrongH).join('')}${w.length>5?`<p class="mut">還有 ${w.length-5} 題，在「課程」頁</p>`:''}</section>`:''}
 <section class="card"><h2>明天 ${mdw(add(td,1))}</h2>${byDay(add(td,1)).map(t=>`<p style="margin-top:6px"><span class="tag" style="--c:var(--${t.s})">${sn(t.s)}</span> ${esc(t.n)}</p>`).join('')||'<p class="mut">沒有安排</p>'}</section></div></div>`},
cal(){const d=V.d,D=pd(d),sg=[['month','月曆'],['week','週'],['line','時間軸']].map(([k,n])=>`<button class="${V.cal===k?'sel':''}" data-a="calv" data-v="${k}">${n}</button>`).join('')+`<button data-a="goto" data-d="${today()}">今天</button>`;
 const ttl=V.cal==='month'?`${D.getFullYear()} 年 ${D.getMonth()+1} 月`:V.cal==='week'?(()=>{const m=add(d,-((dow(d)+6)%7));return`${md(m)} – ${md(add(m,6))}`})():mdw(d);let b='';
 const cls=x=>(x>=S.exam&&x<=S.examEnd?'ex ':x>=S.regS&&x<=S.regE?'rg ':S.rest[x]?'rs ':'')+(x===d?'s ':'')+(x===today()?'t ':'');
 if(V.cal==='month'){const f=ymd(new Date(D.getFullYear(),D.getMonth(),1)),s=add(f,-((dow(f)+6)%7)),nd=new Date(D.getFullYear(),D.getMonth()+1,0).getDate(),N=Math.ceil((((dow(f)+6)%7)+nd)/7)*7;b='<div class="cal">'+[...'一二三四五六日'].map(x=>`<span>${x}</span>`).join('');
  for(let i=0;i<N;i++){const x=add(s,i),c=[...new Set(byDay(x).filter(t=>!t.done).map(t=>t.s))].slice(0,4);b+=`<button class="day ${cls(x)}${pd(x).getMonth()!==D.getMonth()?'o':''}" data-a="goto" data-d="${x}" aria-label="${mdw(x)}">${pd(x).getDate()}<span class="dots">${c.map(k=>`<i style="--c:var(--${k})"></i>`).join('')}</span></button>`}
  b+=`</div><div class="key"><span><i style="--c:var(--pri)"></i>考試梯次</span><span><i style="--c:color-mix(in srgb,var(--alarm) 32%,var(--card))"></i>報名期間</span>${SK.map(k=>`<span><i style="--c:var(--${k});border-radius:50%;width:8px;height:8px;vertical-align:1px"></i>${SUB[k].n}</span>`).join('')}</div>`}
 else if(V.cal==='week'){const m=add(d,-((dow(d)+6)%7));for(let i=0;i<7;i++){const x=add(m,i);b+=`<button class="wkd" data-a="openday" data-d="${x}"><span><b>${pd(x).getDate()}</b><span class="mut">週${WD[dow(x)]}</span></span><span>${byDay(x).map(t=>`<p style="${t.done?'text-decoration:line-through;opacity:.6':''}"><span class="tag" style="--c:var(--${t.s})">${t.t} ${sn(t.s)}</span> ${esc(t.n)}</p>`).join('')||`<p class="mut">${S.rest[x]?'休息日':'沒有安排'}</p>`}</span></button>`}}
 else{const a=byDay(d),s=a.length?Math.min(...a.map(t=>Math.floor(tmin(t.t)/60))):8,e=Math.min(24,Math.max(a.length?s+4:22,...a.map(t=>Math.ceil((tmin(t.t)+t.m)/60)))),H=56;b=`<div class="tl" style="height:${(e-s)*H+10}px">`;for(let h=s;h<=e;h++)b+=`<div class="h" style="top:${(h-s)*H}px"><span>${p2(h)}:00</span></div>`;b+=a.map(t=>`<button class="ev" data-a="edit" data-i="${t.id}" style="--c:var(--${t.s});top:${(tmin(t.t)/60-s)*H+1}px;height:${Math.max(26,t.m/60*H-2)}px">${esc(t.n)}<span class="mut">　${sn(t.s)}</span></button>`).join('')+'</div>'}
 return`<section class="card"><div class="row sp" style="margin-bottom:10px"><button class="ib" style="background:var(--soft)" data-a="shift" data-v="-1" aria-label="往前"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h2>${ttl}</h2><button class="ib" style="background:var(--soft)" data-a="shift" data-v="1" aria-label="往後"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="seg">${sg}</div>${b}</section>${notice()}
 ${V.cal==='month'?`<section class="card"><div class="row sp wr"><h2>${mdw(d)}</h2><div class="row"><button class="btn" data-a="rest" data-d="${d}">${S.rest[d]?'取消休息':'設為休息'}</button><button class="btn" data-a="new" data-d="${d}">新增</button></div></div>${listH(d)}</section>`:V.cal==='line'?`<button class="btn p full" data-a="new" data-d="${d}">新增項目</button>`:''}`},
study(){const s=V.sub,o=SUB[s],p=prog(s),L=lessons(s),w=S.wrong.filter(x=>x.s===s).reverse(),sc=S.scores.filter(x=>x.s===s).sort((a,b)=>a.d<b.d?1:-1),hs=S.tasks.filter(t=>t.s===s&&t.done).sort((a,b)=>(a.doneAt<b.doneAt?1:-1)).slice(0,12),nx=S.tasks.filter(t=>t.s===s&&t.l&&!t.done).sort((a,b)=>a.d<b.d?-1:1)[0];
 const chip=l=>`<button class="${S.done[l.id]?'d':''}" data-a="les" data-i="${l.id}" aria-pressed="${!!S.done[l.id]}" aria-label="${l.n}">${l.b?'<small>基礎</small>':''}${l.i}</button>`;
 return`<div class="seg">${SK.map(k=>`<button class="${k===s?'sel':''}" data-a="sub" data-v="${k}">${SUB[k].n}</button>`).join('')}</div><div style="--c:var(--${s})">
 <section class="card"><h2>${o.f}</h2><div class="row sp" style="margin:8px 0"><span class="mut">${nx?`下一堂：${esc(nx.n)}，${mdw(nx.d)}`:p.d===p.n?'全部上完了':'剩下的課還沒排進日曆'}</span><b>${p.d} / ${p.n}</b></div><div class="bar"><i style="width:${p.p*100}%"></i></div><div class="les">${L.map(chip).join('')}</div><p class="mut" style="margin-top:10px">點一下可以標記或取消完成。</p></section>
 <div class="grid2"><section class="card"><div class="row sp"><h2>錯題本</h2><button class="btn" data-a="wnew">記一題</button></div>${w.map(wrongH).join('')||'<p class="mut">還沒有錯題。記下後，會在隔天、4 天和 14 天後提醒你複習。</p>'}</section>
 <div><section class="card"><div class="row sp"><h2>考古題成績</h2><button class="btn" data-a="snew">記成績</button></div>${sc.map(x=>`<div class="li row sp"><span>${md(x.d)}　${esc(x.n)}</span><span class="row"><b>${x.v} 分</b><button class="btn" data-a="sdel" data-i="${x.id}" aria-label="刪除這筆成績">刪除</button></span></div>`).join('')||'<p class="mut">寫完一份考古題就記一筆，統計頁會畫出走勢。</p>'}</section>
 <section class="card"><h2>學習紀錄</h2>${hs.map(t=>`<div class="li"><p>${md(t.doneAt)}　${esc(t.n)}${t.act?`，${hm(t.act)}`:''}</p>${t.note?`<p class="mut">${esc(t.note)}</p>`:''}</div>`).join('')||'<p class="mut">完成項目後會出現在這裡。</p>'}</section></div></div></div>`},
pet(){const it=g=>{const[k,n,c,t]=g;const own=S.own[k];return`<button class="it ${S.on[k]?'e':''}" data-a="buy" data-i="${k}" ${!own&&S.coins<c?'disabled':''}>${svg(ART[k],'0 0 60 60')}${n}<small>${own?(S.on[k]?'使用中':'點一下使用'):c+' 金幣'}</small></button>`},bag=GOODS.filter(g=>S.bag[g[0]]>0),lv=Math.floor(S.love/10)+1;
 return`<section class="room" id="room">${room(V.mood)}</section><section class="card"><div class="row sp"><h2>阿泡　親密度 Lv.${lv}</h2><span class="mut">${S.love%10} / 10</span></div><div class="bar" style="margin:10px 0 14px"><i style="width:${S.love%10*10}%"></i></div><div class="row wr"><button class="btn" data-a="pet" data-v="yay">摸摸頭</button><button class="btn" data-a="pet" data-v="sleep">一起睡覺</button></div></section>
 <section class="card"><h2>食物背包</h2>${bag.length?`<div class="shop">${bag.map(g=>`<button class="it" data-a="feed" data-i="${g[0]}">${svg(ART[g[0]],'0 0 60 60')}${g[1]}<small>剩 ${S.bag[g[0]]}，點一下餵</small></button>`).join('')}</div>`:'<p class="mut">空空的。去商店買點心餵阿泡。</p>'}</section>
 <section class="card"><div class="row sp"><h2>商店</h2><b>${S.coins} 金幣</b></div><p class="mut">上完一堂課得 10 金幣，其他項目得 5 金幣。</p><div class="shop">${GOODS.map(it).join('')}</div></section>`},
stat(){const td=today(),dn=S.tasks.filter(t=>t.done),tot=dn.reduce((a,t)=>a+(t.act||0),0),p=prog(),dy=[...Array(7)].map((_,i)=>{const d=add(td,i-6);return{d,m:dn.filter(t=>t.doneAt===d).reduce((a,t)=>a+(t.act||0),0)}}),mx=Math.max(60,...dy.map(x=>x.m));
 let st=0,d=td;const has=x=>dn.some(t=>t.doneAt===x);if(!has(d))d=add(d,-1);while(has(d)||S.rest[d]&&st){if(has(d))st++;d=add(d,-1)}
 const le=lessonEnd();
 return`<section class="card"><div class="big"><div><span class="mut">課程完成</span><b>${Math.round(p.p*100)}%</b></div><div><span class="mut">連續讀書</span><b>${st} 天</b></div><div><span class="mut">累計計時</span><b>${(tot/60).toFixed(1)} 時</b></div><div><span class="mut">預計上完課</span><b>${le?md(le):p.p===1?'已上完':'未排'}</b></div></div></section>
 <div class="grid2"><section class="card"><h2>四科進度</h2>${SK.map(s=>{const q=prog(s);return`<div style="--c:var(--${s});margin-top:14px"><div class="row sp"><span>${SUB[s].n}</span><b>${q.d} / ${q.n}</b></div><div class="bar"><i style="width:${q.p*100}%"></i></div></div>`}).join('')}</section>
 <section class="card"><h2>最近 7 天計時（分鐘）</h2><div class="bars">${dy.map(x=>`<div>${Math.round(x.m)||''}<i style="height:${x.m/mx*90}px"></i>${x.d===td?'今天':WD[dow(x.d)]}</div>`).join('')}</div></section></div>
 <section class="card"><h2>考古題成績走勢</h2>${S.scores.length?SK.map(line).join(''):'<p class="mut">還沒有成績。到「課程」頁選科目，按「記成績」。</p>'}</section>
 <section class="card"><h2>備份</h2><p class="mut" style="margin:4px 0 12px">紀錄只存在這台裝置。換手機或刪除 App 前，請先匯出。</p><div class="row wr"><button class="btn p" data-a="export">匯出備份</button><button class="btn" data-a="import">匯入備份</button></div></section>`}};
function line(s){const a=S.scores.filter(x=>x.s===s).sort((x,y)=>x.d<y.d?-1:1).slice(-10);if(!a.length)return'';const X=i=>a.length<2?150:16+i*268/(a.length-1),Y=v=>74-v*.56;return`<div style="--c:var(--${s});margin-top:14px"><div class="row sp"><span>${SUB[s].n}</span><b>最近 ${a[a.length-1].v} 分</b></div><svg viewBox="0 0 300 80" style="width:100%;max-width:480px;display:block" role="img" aria-label="${SUB[s].n}成績走勢"><path d="M8 74H292" stroke="var(--line)"/><polyline points="${a.map((x,i)=>X(i)+','+Y(x.v)).join(' ')}" fill="none" stroke="var(--c)" stroke-width="2.5" stroke-linejoin="round"/>${a.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x.v)}" r="4" fill="var(--c)"/>`).join('')}</svg></div>`}
const wrongH=w=>`<div class="li"><p><span class="tag" style="--c:var(--${w.s})">${sn(w.s)}</span> ${esc(w.q)}</p>${w.n?`<p class="mut">${esc(w.n)}</p>`:''}<div class="row sp wr" style="margin-top:6px"><span class="mut">${w.next?(w.next<=today()?'今天該複習':`${mdw(w.next)}複習`):'已經熟了'}</span><span class="row">${w.next&&w.next<=today()?`<button class="btn" data-a="wno" data-i="${w.id}">還不熟</button><button class="btn p" data-a="wok" data-i="${w.id}">記住了</button>`:`<button class="btn" data-a="wdel" data-i="${w.id}">刪除</button>`}</span></div></div>`;
function draw(){$('#m').innerHTML=VIEW[V.tab]();$('#coin').innerHTML=`<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#e7b02f"/><path d="M10 4c4 5 5 6 5 8a5 5 0 0 1-10 0c0-2 1-3 5-8z" fill="#fff"/></svg><span aria-label="${S.coins} 金幣">${S.coins}</span>`;$('#nav').innerHTML=TABS.map(([k,n])=>`<button class="${V.tab===k?'sel':''}" data-a="tab" data-v="${k}" ${V.tab===k?'aria-current="page"':''}><svg viewBox="0 0 24 24">${IC[k]}</svg>${n}</button>`).join('');tim()}
/* ---------- timer ---------- */
const el=()=>{const t=S.timer;return t?t.acc+(t.at?Date.now()-t.at:0):0};
function tim(){const b=$('#tim'),t=S.timer&&S.tasks.find(x=>x.id===S.timer.id);document.body.classList.toggle('hast',!!t);b.hidden=!t;if(!t)return;
 b.innerHTML=`<div class="n"><b id="clk"></b><span>${sn(t.s)} ${esc(t.n)}</span></div><button class="btn" data-a="pause">${S.timer.at?'暫停':'繼續'}</button><button class="btn" data-a="stop">結束</button><button class="btn p" data-a="finish">完成</button>`;clk()}
function clk(){const c=$('#clk');if(!c||!S.timer)return;const s=Math.floor(el()/1e3);c.textContent=(s>=3600?Math.floor(s/3600)+':':'')+p2(Math.floor(s/60)%60)+':'+p2(s%60)}
setInterval(clk,1000);
function bank(){if(!S.timer)return;const t=S.tasks.find(x=>x.id===S.timer.id);if(t)t.act=Math.round((t.act||0)+el()/6e4);S.timer=null}
/* ---------- actions ---------- */
let tt;function toast(x){const t=$('#toast');t.textContent=x;t.classList.add('s');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('s'),2400)}
function setDone(t,v){t.done=v;if(v){t.doneAt=today();if(t.l)S.done[t.l]=today();if(!t.paid){t.paid=1;const c=t.k==='lesson'?10:5;S.coins+=c;toast(`完成！得到 ${c} 金幣`)}}else{delete t.doneAt;if(t.l)delete S.done[t.l]}}
const dlg=$('#dlg'),open=h=>{dlg.innerHTML=h;dlg.showModal()},val=n=>dlg.querySelector(`[name=${n}]`).value.trim();
const opt=(a,v)=>a.map(([k,n])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${n}</option>`).join('');
const subOpt=v=>opt([...SK.map(k=>[k,SUB[k].n]),['all','綜合'],['admin','考試事務']],v);
const foot=(a,i='',x='')=>`<div class="row wr" style="margin-top:18px;justify-content:flex-end">${x}<button class="btn" data-a="close">取消</button><button class="btn p" data-a="${a}" data-i="${i}">儲存</button></div>`;
function form(t,isN){open(`<h2>${isN?'新增項目':'編輯項目'}</h2><label>內容<input name="n" value="${esc(t.n)}" placeholder="例如：火災學 考古題 20 題"></label><label>科目<select name="s" ${t.l?'disabled':''}>${subOpt(t.s)}</select></label><div class="two"><label>日期<input type="date" name="d" value="${t.d}"></label><label>開始<input type="time" name="t" value="${t.t}"></label><label>預計分鐘<input type="number" inputmode="numeric" min="5" max="600" name="m" value="${t.m}"></label><label>實際分鐘<input type="number" inputmode="numeric" min="0" max="900" name="act" value="${t.act||''}" placeholder="0"></label></div><label>筆記<textarea name="note" rows="3">${esc(t.note)}</textarea></label>${foot(isN?'create':'update',t.id,isN?'':`<button class="btn" style="margin-right:auto" data-a="del" data-i="${t.id}">刪除</button>`)}`)}
function readT(t){const n=val('n'),d=val('d'),m=+val('m');if(!n||!d||!val('t')||!(m>0)){toast('請填內容、日期、時間和分鐘');return false}
 if(d!==t.d||val('t')!==t.t||n!==t.n||m!==t.m||(!t.l&&val('s')!==t.s))t.a=0;Object.assign(t,{n,d,t:val('t'),m,act:+val('act')||0,note:val('note')});if(!t.l)t.s=val('s');return true}
const T=i=>S.tasks.find(t=>t.id===i);
const A={
 tab(e){V.tab=e.v;V.mood='ok';V.d=today();draw();scrollTo(0,0)},calv(e){V.cal=e.v;draw()},goto(e){V.d=e.d;draw()},openday(e){V.d=e.d;V.cal='month';draw()},
 shift(e){const n=+e.v;if(V.cal==='month'){const D=pd(V.d);V.d=ymd(new Date(D.getFullYear(),D.getMonth()+n,1))}else V.d=add(V.d,V.cal==='week'?7*n:n);draw()},
 sub(e){V.sub=e.v;draw()},
 tick(e){const t=T(e.i);if(!t.done&&S.timer?.id===t.id)bank();setDone(t,!t.done);save();draw()},
 les(e){const l=ALL.find(x=>x.id===e.i),t=S.tasks.find(x=>x.l===l.id),v=!S.done[l.id];if(t)setDone(t,v);else if(v)S.done[l.id]=today();else delete S.done[l.id];save();draw()},
 start(e){if(S.timer?.id===e.i)return;bank();S.timer={id:e.i,at:Date.now(),acc:0};save();draw()},
 pause(){const t=S.timer;if(t.at){t.acc+=Date.now()-t.at;t.at=0}else t.at=Date.now();save();tim()},
 stop(){bank();save();draw();toast('已記下時間')},finish(){const t=T(S.timer.id);bank();setDone(t,true);save();draw()},
 new(e){form({n:'',s:V.tab==='study'?V.sub:'all',d:e.d,t:[0,6].includes(dow(e.d))?S.we:S.wk,m:60},true)},edit(e){form(T(e.i))},
 create(){const t={id:uid(),k:'own',a:0};if(readT(t)){S.tasks.push(t);save();dlg.close();draw()}},update(e){if(readT(T(e.i))){save();dlg.close();draw()}},
 del(e){if(S.timer?.id===e.i)S.timer=null;S.tasks=S.tasks.filter(t=>t.id!==e.i);save();dlg.close();draw();toast('已刪除')},close(){dlg.close()},
 rest(e){if(S.rest[e.d])delete S.rest[e.d];else S.rest[e.d]=1;const r=e.d>=today()?replan():null;save();draw();toast(r&&r.left?`還有 ${r.left} 堂排不進去`:'計畫已更新')},
 replan(){const r=replan();draw();r.left?toast(`還有 ${r.left} 堂排不進去，請到設定增加堂數`):toast('已重新安排')},
 wnew(){open(`<h2>記一題錯題</h2><label>題目或考點<textarea name="q" rows="3"></textarea></label><label>正確觀念<textarea name="n" rows="3"></textarea></label>${foot('wadd')}`)},
 wadd(){if(!val('q'))return toast('請填題目或考點');S.wrong.push({id:uid(),s:V.sub,q:val('q'),n:val('n'),step:0,next:add(today(),1)});save();dlg.close();draw()},
 wok(e){const w=S.wrong.find(x=>x.id===e.i);w.step++;w.next=w.step===1?add(today(),3):w.step===2?add(today(),10):null;save();draw();toast(w.next?`${mdw(w.next)}再複習一次`:'這題熟了')},
 wno(e){const w=S.wrong.find(x=>x.id===e.i);w.step=0;w.next=add(today(),1);save();draw()},wdel(e){S.wrong=S.wrong.filter(x=>x.id!==e.i);save();draw()},
 snew(){open(`<h2>記成績：${SUB[V.sub].n}</h2><label>試卷<input name="n" placeholder="例如：114 年考古題"></label><div class="two"><label>日期<input type="date" name="d" value="${today()}"></label><label>分數<input type="number" inputmode="decimal" min="0" max="100" name="v"></label></div>${foot('sadd')}`)},
 sadd(){const v=val('v');if(v===''||+v<0||+v>100||!val('d'))return toast('請填 0 到 100 的分數');S.scores.push({id:uid(),s:V.sub,n:val('n')||'考古題',d:val('d'),v:+v});save();dlg.close();draw()},sdel(e){S.scores=S.scores.filter(x=>x.id!==e.i);save();draw()},
 pet(e){V.mood='';draw();V.mood=e.v;draw()},
 buy(e){const g=GOODS.find(x=>x[0]===e.i),[k,n,c,t]=g;if(t==='f'){if(S.coins<c)return;S.coins-=c;S.bag[k]=(S.bag[k]||0)+1;toast(`買了${n}`)}else if(S.own[k])S.on[k]=S.on[k]?0:1;else{if(S.coins<c)return;S.coins-=c;S.own[k]=1;S.on[k]=1;toast(`買了${n}`)}save();draw()},
 feed(e){S.bag[e.i]--;S.love+=e.i==='ice'?3:2;save();V.mood='yay';draw();scrollTo({top:0,behavior:'smooth'});toast('阿泡吃得很開心')},
 settings(){open(`<h2>計畫設定</h2><p class="mut">每天排幾堂課</p><div class="per">${[1,2,3,4,5,6,0].map(i=>`<label>${WD[i]}<select name="p${i}">${opt([[0,0],[1,1],[2,2],[3,3]],S.per[i])}</select></label>`).join('')}</div><div class="two"><label>平日開始<input type="time" name="wk" value="${S.wk}"></label><label>假日開始<input type="time" name="we" value="${S.we}"></label><label>一堂課幾分鐘<input type="number" inputmode="numeric" min="20" max="360" name="len" value="${S.len}"></label><label>考試日<input type="date" name="exam" value="${S.exam}"></label></div><p class="mut" style="margin-top:12px">目前公告的是整個梯次 6/5–6/7。設備士哪一天考公布後，改上面的考試日。</p>${foot('saveset').replace('>儲存<','>儲存並重排<')}`)},
 saveset(){const x=val('exam'),len=+val('len');if(!x||x<=today()||!(len>=20)||!val('wk')||!val('we'))return toast('請檢查日期、時間和分鐘');S.per=[0,1,2,3,4,5,6].map(i=>+val('p'+i));S.wk=val('wk');S.we=val('we');S.len=len;if(x!==S.exam){S.exam=x;S.examEnd=x}const r=replan(),le=lessonEnd();dlg.close();draw();toast(r.left?`還有 ${r.left} 堂排不進去，請增加堂數`:le?`已重排，預計 ${md(le)} 上完課`:'已重排')},
 async export(){const f=new File([JSON.stringify(S)],`apao-backup-${today()}.json`,{type:'application/json'});try{if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();toast('已匯出備份')},
 import(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const x=JSON.parse(await i.files[0].text());if(x.v!==1||!Array.isArray(x.tasks)||!x.done)throw 0;imp=x;open(`<h2>匯入這份備份？</h2><p>這台裝置目前的紀錄會被備份內容取代。</p><div class="row" style="margin-top:18px;justify-content:flex-end"><button class="btn" data-a="close">取消</button><button class="btn p" data-a="doimp">取代並匯入</button></div>`)}catch(e){toast('這不是阿泡讀書隊的備份檔')}};i.click()},
 doimp(){S={...fresh(),...imp};save();dlg.close();draw();toast('已匯入')}};
let imp;
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b.dataset)});
let cur=today();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!dlg.open){if(cur!==today())V.d=cur=today();draw()}});
draw();
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
navigator.storage?.persist?.().catch(()=>{});
