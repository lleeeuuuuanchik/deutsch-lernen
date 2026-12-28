// Чистые правила занятий, без экрана и хранилища. Ими пользуются main.js и напоминания на сервере, проверяет tests/logic.test.mjs
export const norm=s=>String(s).toLowerCase().replace(/ß/g,"ss").replace(/ё/g,"е").replace(/[.,!?;:()"«»]/g," ").replace(/\s+/g," ").trim();
export const day=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};

// ===== Одно слово или разные =====
const vals=d=>String(d).replace(/\([^)]*\)/g," ").split(/[,;/]/).map(norm).filter(Boolean);
// одно и то же слово: пишется одинаково и есть общий перевод. «die Bank» банк и «die Bank» скамейка разные
export const sameWord=(a,b)=>{if(a===b)return true;if(a.t!==b.t)return false;const p=vals(b.d),q=vals(a.d);return norm(a.d)===norm(b.d)||q.some(x=>p.includes(x))};
// слова без повторов, из одинаковых берём выученное лучше
export const uniq=cards=>{const m=new Map();for(const c of cards){const l=m.get(c.t);if(!l){m.set(c.t,[c]);continue}const i=l.findIndex(o=>sameWord(o,c));if(i<0)l.push(c);else if(c.lv>l[i].lv)l[i]=c}return[...m.values()].flat()};

// ===== Проверка ответа =====
// артикль можно пропустить, но нельзя назвать другой. Строже только «Напиши» в тренировке, там без артикля не засчитываем: checkType в main.js
// падеж и «ein» можно, если род тот же: «den Hund» и «ein Haus» верно, «den Haus» и «eine Haus» нет
const ARTS=/^(der|die|das|den|dem|ein|eine) /,FITS={der:["der","den","dem","ein"],das:["das","dem","ein"],die:["die","eine"]},bare=x=>x.replace(ARTS,"");
export const isRight=(given,ans)=>{const g=norm(given);if(!g)return false;
  return[ans,ans.replace(/\([^)]*\)/g,"")].flatMap(x=>x.split(/[,;/]/)).map(norm).filter(Boolean).concat(norm(ans)).some(a=>{if(a===g)return true;const p=FITS[a.match(ARTS)?.[1]],q=g.match(ARTS)?.[1];return!(p&&q&&!p.includes(q))&&bare(a)===bare(g)})};

// ===== Интервальные повторения: чем лучше помнишь слово, тем позже оно вернётся =====
export const GAP=[0,1,3,7,14,30,60],REP=["lv","bx","due","er"];
export const box=c=>c.bx??(c.lv===2?2:0);
export const isNew=c=>c.lv===0&&c.bx==null;
export const isDue=c=>!isNew(c)&&(c.due??0)<=day();
export const keepRep=c=>Object.fromEntries(REP.map(k=>[k,c[k]]));
export const back=(c,old)=>{for(const k of REP)if(old[k]===undefined)delete c[k];else c[k]=old[k]};
// то же слово в других наборах учится вместе с этим
export const twins=(DB,c)=>{for(const s of DB.sets)for(const x of s.cards)if(x!==c&&sameWord(x,c))back(x,c)};
export function rep(DB,c,ok){const t=day();
  if(ok){if((c.due??0)<=t){c.bx=Math.min(GAP.length-1,box(c)+1);c.due=t+GAP[c.bx]}c.lv=Math.max(c.lv,c.bx>=2?2:1);if(c.bx>=3)c.er=0}
  else{c.bx=box(c)>3?1:0;c.due=t;c.lv=1;c.er=(c.er||0)+1}
  DB.log=DB.log||{};DB.log[t]=(DB.log[t]||0)+1;for(const k of Object.keys(DB.log))if(+k<t-400)delete DB.log[k];twins(DB,c)}

// ===== Отмена ответа =====
const less=(o,k,n)=>{if(!o||!n)return;const v=(o[k]||0)-n;if(v>0)o[k]=v;else delete o[k]};
export const mark=(DB,c)=>({id:c.id,old:keepRep(c),d:day(),xp:DB.xp,aw:Object.keys(DB.aw||{})});
// после ответа запоминаем прибавку, а не прежние значения: пока человек думал, могли прийти очки с другого устройства
export const done=(DB,m)=>({...m,xp:DB.xp-m.xp,aw:Object.keys(DB.aw||{}).filter(k=>!m.aw.includes(k))});
export function undo(DB,c,m){if(c){back(c,m.old);twins(DB,c)}if(m.d==null)return;less(DB.log,m.d,1);less(DB.xpd,m.d,m.xp);DB.xp=Math.max(0,DB.xp-m.xp);for(const k of m.aw)delete DB.aw[k]}

// ===== Место в занятии, когда слова поменялись снаружи: другая вкладка или облако =====
// Убирает пропавшие карточки. "" ничего на экране не поменялось, "new" текущей больше нет, "end" учить нечего
export function heal(V,has){const ok=x=>has(x),cut=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>ok(k)));
  if(V.none)return"";
  if(V.v==="cards"||V.v==="write"){const cur=V.order[V.i],n=V.order.length;if(V.order.every(ok))return"";
    V.i=V.order.slice(0,V.i).filter(ok).length;V.order=V.order.filter(ok);
    if(V.hist){V.hist=V.hist.filter(h=>ok(h.id));V.k=V.k.filter(ok);V.l=V.l.filter(ok)}else V.ok=Math.min(V.ok,V.i);
    if(!V.order.length)return"end";if(cur===undefined||ok(cur))return n?"same":"";V.flip=false;V.ans=null;return"new"}
  if(V.v==="learn"){if(V.ids.every(ok)&&(V.q?.opts||[]).every(ok))return"";V.ids=V.ids.filter(ok);V.stage=cut(V.stage);if(!V.ids.length)return"end";
    if(!V.q)return"same";if(!ok(V.q.id)){V.q=V.ans=null;return"new"}V.q.opts=V.q.opts&&V.q.opts.filter(ok);return"same"}
  if(V.v==="test"&&V.qs){const good=q=>ok(q.id)&&(q.t!=="tf"||ok(q.show)),keep=V.qs.map((q,i)=>good(q)?i:-1).filter(i=>i>=0);
    if(keep.length===V.qs.length&&V.qs.every(q=>(q.opts||[]).every(ok)))return"";
    V.ans=Object.fromEntries(keep.map((i,j)=>[j,V.ans[i]]).filter(x=>x[1]!==undefined));V.qs=keep.map(i=>V.qs[i]);for(const q of V.qs)if(q.opts)q.opts=q.opts.filter(ok);return V.qs.length?"same":"end"}
  if(V.v==="run"){const cur=V.q[0],n=V.q.length,ids=!!cur&&["mc","hear","cloze"].includes(cur.t);if(V.q.every(e=>ok(e.id))&&(!ids||V.opts.every(ok)))return"";if(ids)V.opts=V.opts.filter(ok);
    V.q=V.q.filter(e=>ok(e.id));V.total-=n-V.q.length;V.bad=cut(V.bad);V.fin=V.fin.filter(ok);if(!V.total)return"end";return!cur||ok(cur.id)?"same":"new"}
  if(V.v==="flash"&&!V.end){if(V.pool.every(ok)&&ok(V.cur)&&ok(V.show))return"";V.pool=V.pool.filter(ok);if(!V.pool.length)return"end";return ok(V.cur)&&ok(V.show)?"same":"new"}
  return""}
// ===== Редактор: набор мог поменяться в другой вкладке, пока его правили здесь =====
// was: строки при открытии, rows: после правки, now: в наборе сейчас. Нетронутую строку берём из now, добавленные там слова не теряем
export function rebase(was,rows,now){if(!was)return rows;const by=l=>new Map(l.map(r=>[r.id,r])),W=by(was),N=by(now),R=by(rows),kept=r=>{const w=W.get(r.id);return w&&["t","d","n"].every(k=>(w[k]||"")===(r[k]||""))};
  return[...rows.flatMap(r=>!kept(r)?[r]:N.has(r.id)?[N.get(r.id)]:[]),...now.filter(r=>!W.has(r.id)&&!R.has(r.id))]}
// снимок занятия или копия с устройства: у набора должны быть карточки, у карточки id, слово и перевод
export const goodSet=s=>!!s&&typeof s.id==="string"&&Array.isArray(s.cards)&&s.cards.every(c=>c&&c.id&&typeof c.t==="string"&&typeof c.d==="string");
// всё, что приходит снаружи (хранилище, копия, облако), проходит здесь один раз, дальше данным можно верить. null: это не наши данные
const obj=x=>!!x&&typeof x==="object"&&!Array.isArray(x),MAPS=["seen","prefs","best","xpd","log","aw","st","gs","plan","miss"],NUMS=["xp","upd"];
// счётчики: на экран они попадают как есть, поэтому пропускаем только числа
const COUNTS=["best","xpd","log","aw","st","miss"],num=Number.isFinite,only=(o,f)=>Object.fromEntries(Object.entries(o).filter(([k,v])=>f(v,k)));
const PREFS={goal:num,dir:v=>v==="td"||v==="dt",theme:v=>["light","dark","auto"].includes(v)};
const goodPlan=p=>num(p.t)&&Array.isArray(p.g)&&p.g.every(k=>/^[a-z]+$/.test(k))&&obj(p.done);
// id стоит в разметке внутри кавычек
const safeId=x=>String(x).replace(/[<>"'&]/g,"");
// уровень это номер в GAP: с дробным или отрицательным срок повторения стал бы NaN
const REPS={bx:v=>Number.isInteger(v)&&v>=0&&v<GAP.length,due:Number.isInteger,er:v=>Number.isInteger(v)&&v>=0};
// повтор id: второму даём свой, иначе ответ засчитался бы первому. Имя без случайности, чтобы на всех устройствах вышло одинаково
const unique=()=>{const had=new Set();return x=>{const id=safeId(x);let r=id;for(let i=2;had.has(r);i++)r=id+"-"+i;had.add(r);return r}};
export const clean=s=>{if(!obj(s)||!Array.isArray(s.sets)||!s.sets.every(goodSet))return null;const o={...s};
  for(const k of MAPS)if(k in o&&!obj(o[k]))delete o[k];for(const k of NUMS)if(k in o&&!Number.isFinite(o[k]))delete o[k];
  for(const k of COUNTS)if(o[k])o[k]=only(o[k],num);
  if(o.gs)o.gs=only(o.gs,v=>Array.isArray(v)&&v.length===2&&v.every(num));if(o.prefs)o.prefs=only(o.prefs,(v,k)=>!Object.hasOwn(PREFS,k)||PREFS[k](v));
  if(o.plan&&!goodPlan(o.plan))delete o.plan;
  if("an" in o&&!(obj(o.an)&&Number.isFinite(o.an.f)&&obj(o.an.k)&&obj(o.an.d)))delete o.an;
  const setId=unique(),cardId=unique();o.sets=s.sets.map(x=>({...x,id:setId(x.id),title:typeof x.title==="string"?x.title:"Набор без названия",cards:x.cards.map(c=>{const y={...c,id:cardId(c.id),lv:[1,2].includes(c.lv)?c.lv:0};if("n" in y&&typeof y.n!=="string")delete y.n;for(const k in REPS)if(k in y&&!REPS[k](y[k]))delete y[k];return y})}));return o};
