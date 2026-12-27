// Слияние прогресса с двух устройств. base: что было при прошлой синхронизации, l: здесь, r: в облаке.
// По base видно, что удалено, а что добавлено, и сколько очков набрано на каждом устройстве.
const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
// порядок ключей не важен: база хранит их по-своему
export const eq=(a,b)=>{if(a===b)return true;if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((x,i)=>eq(x,b[i]));
  if(!obj(a)||!obj(b))return false;for(const k of new Set([...Object.keys(a),...Object.keys(b)]))if(!eq(a[k],b[k]))return false;return true};
const REP=["lv","bx","due","er"];

// вход с нового устройства: там снова лежат стартовые слова, даже если в аккаунте их удалили. Нетронутые убираем
const prune=(l,r)=>({...l,sets:l.sets.flatMap(s=>{if(!r.seen?.["set:"+s.id])return[s];const o=r.sets.find(x=>x.id===s.id),
  cards=s.cards.filter(c=>c.lv||c.bx!=null||c.st||!r.seen[c.id]||o?.cards.some(x=>x.id===c.id));return o||cards.length?[{...s,cards}]:[]})});

export function merge(base,l,r){if(!base)l=prune(l,r);
  // при ничьей решает облако: иначе каждое устройство держится за своё и они спорят без конца
  const mine=(l.upd||0)>(r.upd||0),newer=(a,b)=>mine?a:b;
  // изменено с одной стороны: берём изменённое; с обеих: решает both
  const pick=(b,x,y,both=newer)=>eq(x,y)?x:base&&eq(x,b)?y:base&&eq(y,b)?x:both(x,y,b);
  const leaf=(b,x,y)=>pick(b,x,y);
  const map=(b={},x={},y={},one)=>{b=b||{};x=x||{};y=y||{};const o={};
    for(const k of new Set([...Object.keys(newer(x,y)),...Object.keys(newer(y,x))])){const X=x[k],Y=y[k];
      if(X===undefined||Y===undefined){if(X===undefined&&Y===undefined||b[k]!==undefined)continue;o[k]=X??Y}else o[k]=one(b[k],X,Y,k)}return o};
  // счётчик: складываем прибавки. Без base неизвестно, что общее, поэтому берём больший и не удваиваем
  const sum=(b,x,y)=>base?Math.max(0,(x||0)+(y||0)-(b||0)):Math.max(x||0,y||0);
  // счётчики по дням: пропавший день это ноль. Поэтому после сброса на одном устройстве остаётся только то, что набрано на другом
  const tally=(b,x,y)=>{const o={};for(const k of new Set([...Object.keys(x||{}),...Object.keys(y||{})])){const n=sum(b?.[k],x?.[k],y?.[k]);if(n)o[k]=n}return o};
  // списки с id; новое из другого устройства: наборы в начало, карточки в конец
  const list=(b,x,y,one,front)=>{const by=a=>Object.fromEntries((a||[]).map(e=>[e.id,e])),m=map(by(b),by(x),by(y),one),first=newer(x,y)||[],has=new Set(first.map(e=>e.id));
    const head=first.filter(e=>m[e.id]).map(e=>m[e.id]),rest=(newer(y,x)||[]).filter(e=>m[e.id]&&!has.has(e.id)).map(e=>m[e.id]);return front?[...rest,...head]:[...head,...rest]};
  const rep=c=>c&&Object.fromEntries(REP.filter(k=>c[k]!==undefined).map(k=>[k,c[k]])),rank=c=>(c.bx??c.lv??0)*10+(c.lv||0);
  // повторение слова переносится целиком: уровень и срок с разных устройств не смешиваются
  const card=(b,x,y)=>{const o=map(b,x,y,leaf);for(const k of REP)delete o[k];return Object.assign(o,pick(rep(b),rep(x),rep(y),base&&b?newer:(p,q)=>rank(p)>=rank(q)?p:q))};
  const set=(b,x,y)=>({...map(b,x,y,leaf),cards:list(b?.cards,x.cards,y.cards,card)});
  // набор удалили на одном устройстве, а на другом добавили в него свои слова: оставляем только их. Слова готовых наборов (они в seen) добавляются сами и не в счёт
  const saved=(b,gone,s)=>{const has=new Set((gone||[]).map(e=>e.id)),old=Object.fromEntries((b||[]).map(e=>[e.id,new Set(e.cards.map(c=>c.id))])),seen={...l.seen,...r.seen};
    return(s||[]).map(e=>old[e.id]&&!has.has(e.id)?{...e,cards:e.cards.filter(c=>!old[e.id].has(c.id)&&!seen[c.id])}:e)};
  const sets=(b,x,y)=>{const X=saved(b,y,x),Y=saved(b,x,y),keep=new Set([X,Y].flatMap((z,i)=>z.filter(e=>e.cards.length&&!(i?X:Y).some(o=>o.id===e.id)).map(e=>e.id)));
    return list((b||[]).filter(e=>!keep.has(e.id)),X,Y,set,true)};
  const RULES={sets,seen:(b,x,y)=>({...x,...y}),prefs:(b,x,y)=>map(b,x,y,leaf),gs:(b,x,y)=>map(b,x,y,leaf),// ошибка это день: разобрал здесь, а там ошибся снова, значит остаётся
    miss:(b,x,y)=>{const o={};for(const k of new Set([...Object.keys(x),...Object.keys(y)])){const B=b?.[k],X=x[k],Y=y[k],v=X===B?Y:Y===B?X:Math.max(X||0,Y||0);if(v)o[k]=v}return o},
    xp:sum,xpd:tally,log:tally,
    st:(b,x,y)=>map(b,x,y,(p,q,s,k)=>k==="combo"?pick(p,q,s,Math.max):sum(p,q,s)),
    best:(b,x,y)=>map(b,x,y,(p,q,s,k)=>pick(p,q,s,/^(flash|rule):/.test(k)?Math.max:Math.min)),
    aw:(b,x,y)=>map(b,x,y,(p,q,s)=>Math.min(q,s)),
    // отметки аналитики: отправленное на одном устройстве считается отправленным везде
    an:(b,x,y)=>({f:Math.min(x.f,y.f),k:{...x.k,...y.k},d:x.d.t===y.d.t?{...x.d,...y.d}:x.d.t>y.d.t?x.d:y.d}),upd:(b,x,y)=>Math.max(x||0,y||0)};
  const o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const x=l[k],y=r[k];
    o[k]=x==null||y==null?(base&&base[k]!=null?pick(base[k],x,y):x??y):(RULES[k]||pick)(base?.[k],x,y)}
  return JSON.parse(JSON.stringify(o))}
