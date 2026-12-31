import {SEED} from "./words.js";
import {CATALOG,LEVELS,metaOf,about,packBy,packUrl,SITE,TG,RULES,esc} from "./pages.js";
import {PATHS} from "./paths.js";
import {genOf} from "./genitive.js";
import {ls} from "./ls.js";
import * as L from "../../shared/logic.js";
import {parseWords,umlaut,SEPS} from "./import.js";
import {speak,voice,canSay,hasClip,getVoice,dropVoice,onVoice,VOICE_MB,clipUrl} from "./voice.js";
import {cloud,start,touch,login,logout,changePass,resetPass,confirmMail,setMail,dropAccount,sync,api} from "./cloud.js";
import {pieces} from "./syllables.js";
import {ENDS,pluralOpts as PO,makeDrill,check,tiles,SIZE,keyOf,taskOf} from "./drills.js";
import {drillCard} from "./grammar.js";
import {phone,startPhone,keep,install,remindAt,forget} from "./phone.js";
import * as T from "./track.ts";
import {COOKIE_KEY,pageKey,trackPage} from "../composables/useAnalytics.ts";
const NOTES={};for(const s of CATALOG)for(const c of s.cards)if(c[3])NOTES[c[0]]=c[3];
// пояснение: своё у карточки или из words.js
const {norm,day,box,isNew,isDue,isRight,sameWord,back}=L;
const raw=c=>c.n??NOTES[c.id]??"";
const pluralOf=c=>raw(c).match(/^Plural: (die \S+)/m)?.[1]||"";
// глагол: «er fährt, fuhr – ist gefahren», управление: «auf + Akk»
const FORMS=/^(?:(e[rs] [^,]+), )?([^–]+) – ((?:hat|ist) .+)$/,GOV=/\+ (Akk|Dat)/,PREP=/ (an|auf|aus|für|in|mit|nach|über|um|unter|von|vor|zu)$/;
// первой строкой формы слова, ниже примеры. Genitiv из пояснения важнее нашего
const note=c=>{const l=raw(c).split("\n").filter(Boolean),of=k=>l.find(x=>x.startsWith(k))?.slice(k.length).trim(),pl=of("Plural:"),gen=of("Genitiv:")||genOf(c.t),rest=l.filter(x=>!/^(Plural|Genitiv):/.test(x)&&!FORMS.test(x)&&!GOV.test(x)),v=l.map(x=>x.match(FORMS)).find(Boolean),gv=l.find(x=>GOV.test(x));
  const forms=[pl&&`<i>мн. ч. <b>${esc(pl)}</b></i>`,gen&&`<i>род. п. <b>${esc(gen)}</b></i>`,v&&`<i><b>${esc(c.t.replace(PREP,""))} – ${esc(v[2])} – ${esc(v[3])}</b></i>`,v?.[1]&&`<i>${v[1].slice(0,2)} <b>${esc(v[1].slice(3))}</b></i>`,gv&&`<i class="gv"><b>${esc(gv)}</b></i>`].filter(Boolean).join(" ");
  return forms||rest.length?`<small class="nt">${forms&&`<span class="pl">${forms}</span>`}${rest.map(x=>`<span>${esc(x)}</span>`).join("")}</small>`:""};

const KEY="wortschatz-v2";
const fresh=()=>({sets:[],seen:{},prefs:{dir:"td",shuffle:true,starred:false},best:{},last:null});
let DB=fresh();
// сохранённое с ошибкой не выбрасываем: целые наборы берём, а исходный текст откладываем
const full=s=>{const c=L.clean(s);return c&&{...fresh(),...c,prefs:{...fresh().prefs,...c.prefs}}};
const load=t=>{let s=null;try{s=JSON.parse(t||"null")}catch(e){}const good=Array.isArray(s?.sets)?s.sets.filter(L.goodSet):null;
  if(t&&good?.length!==s?.sets?.length)ls.set("wortschatz-broken",t);if(good)DB=full({...s,sets:good})};
load(ls.get(KEY));
// noStore: последняя запись в браузер не удалась
let noStore=false;
const store=()=>!(noStore=!ls.set(KEY,JSON.stringify(DB)));
const save=()=>{DB.upd=Date.now();touch();T.saved();return store()};
// что учить, человек выбирает сам. Раньше наборы SEED появлялись у всех: один раз убираем те, где ничего не тронуто, их можно взять из готовых
const same=(s,o)=>s.title===o.title&&s.cards.length===o.cards.length&&s.cards.every(c=>!c.lv&&c.bx==null&&!c.st&&!c.er&&c.n===undefined&&o.cards.some(x=>x[0]===c.id&&x[1]===c.t&&x[2]===c.d));
const seed=()=>{
 if(DB.seen["set:seed-start"]&&!DB.seen.own){DB.seen.own=1;DB.sets=DB.sets.filter(s=>{const o=SEED.find(x=>x.id===s.id);return!o||!same(s,o)})}
 // взятые готовые наборы пополняются новыми словами, удалённые тобой не возвращаются
 for(const p of CATALOG){const set=DB.sets.find(x=>x.id===p.id);if(["Семья и глаголы","Немецкий: стартовый набор","Главные глаголы"].includes(set?.title))set.title=p.title;if(set)for(const [id,t,d] of p.cards)if(!DB.seen[id]){DB.seen[id]=1;if(!set.cards.some(c=>c.id===id))set.cards.push({id,t,d,lv:0,st:false})}}};
seed();if(!DB.sets.length)DB.sets=[];

const $=s=>document.querySelector(s), app=$("#app");
// слово с артиклем: род виден по цвету
const dw=t=>{const m=t.match(/^(der|die|das) (.+)$/);return m?`<span class="g-${m[1]}">${m[1]}</span> ${esc(m[2])}`:esc(t)};
const qh=c=>DB.prefs.dir==="td"?dw(c.t):esc(c.d),ah=c=>DB.prefs.dir==="td"?esc(c.d):dw(c.t);
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return n+" "+(m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c)};
const words=n=>plural(n,"слово","слова","слов");
const setOf=id=>Object.hasOwn(VIRT,id)?VIRT[id]():DB.sets.find(s=>s.id===id);
const Q=c=>DB.prefs.dir==="td"?c.t:c.d, A=c=>DB.prefs.dir==="td"?c.d:c.t;
const counts=s=>{const k=s.cards.filter(c=>c.lv===2).length,l=s.cards.filter(c=>c.lv===1).length;return{k,l,n:s.cards.length-k-l,all:s.cards.length}};
const bar3=s=>{const c=counts(s),t=c.all||1;return`<div class="bar3" aria-label="Выучено ${c.k}, изучаю ${c.l}"><i class="k" style="width:${c.k/t*100}%"></i><i class="l" style="width:${c.l/t*100}%"></i></div>`};
function toast(m){document.querySelectorAll(".toast").forEach(x=>x.remove());const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2500)}

const I={share:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 7.5 12 3.5l4 4M7 11H5v9h14v-9h-2"/></svg>',user:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>',sun:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/></svg>',moon:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',imp:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14"/></svg>',play:'<svg width="26" height="26" viewBox="1.2 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',back:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
x:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
ok:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
say:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
mute:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
star:'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/></svg>',
starO:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.6l1-5.8L3.5 9.7l5.9-.8z"/></svg>',
edit:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
trash:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
undo:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
mix:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
swap:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
cards:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="3"/><path d="M7 3h11a3 3 0 0 1 3 3v11"/></svg>',
learn:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3zM9.5 21h5"/></svg>',
test:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
match:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/><path d="M13 7h4a2 2 0 0 1 2 2v2M11 17H7a2 2 0 0 1-2-2v-2"/></svg>',
write:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M6 16l9.5-9.5 3 3L9 19H6z"/></svg>',
art:'<b>der</b>',abc:'<b>abc</b>',
phr:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5"/></svg>',
bolt:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 3 5 14h6l-1 7 8-11h-6z"/></svg>',
plus:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'};

// обложки наборов рисует design/games.py; у своих наборов общая, блокнот
const COVER={"st-ei-ie":"arrow","st-ei-i":"rocket","st-i-a-u":"boxon","st-e-a-o":"quote","st-e-a-e":"gear","st-ie-o-o":"plane","st-a-u-a":"boxby","st-a-ie-a":"alarm","st-unregel":"lights","gov-1":"links","gov-2":"pair","gov-3":"pin","gov-dativ":"heart","a1-essen":"food","a1-einkaufen":"bag","a1-wohnen":"house","a1-koerper":"heart","a1-stadt":"pin","a1-verkehr":"lights","a1-hobby":"camera","a1-leute":"quote","a1-beruf":"case","a1-tiere":"paw","a1-aussehen":"smile","a1-zeit":"alarm","a1-kleidung":"shirt","a1-wetter":"cloud","a1-verben":"arrow","a1-pronomen":"pair","a1-possessiv":"family","a1-nein":"lights","a1-schule":"school","a2-arbeit":"case","a2-reisen":"plane","a2-gefuehle":"smile","a2-technik":"mobile","a2-freizeit":"camera","a2-amt":"amt","a2-woerter":"links","b1-gesellschaft":"vote","b1-umwelt":"leaf","b1-bildung":"grad","b1-verben":"gear","b1-beziehungen":"pair","b1-ausdruecke":"quote","seed-start":"rocket","seed-dativ":"boxon","seed-dativ-ex":"boxby","seed-leute":"pin","seed-irma":"tree","seed-familie":"family","seed-beruf":"paw","seed-aufgaben":"tasks"};
const cover=id=>`<img src="/img/sets/${COVER[id]||"own"}.webp" alt="" width="480" height="360">`;
// шапка набора: своего, готового и присланного
const head=(id,title,btn,meta,bar="")=>`<section class="today seth"><div><h1 class="n">${esc(title)}</h1><p class="meta">${meta}</p>${bar}${btn}</div>${cover(id)}</section>`;
// Ü с логотипа: ok радуется, no расстроен, иначе ждёт
const mood=(st="")=>`<svg class="mark mood ${st}" viewBox="0 0 96 120" aria-hidden="true"><g class="eyes"><circle cx="18" cy="15" r="15"/><circle cx="78" cy="15" r="15"/></g><g class="joy"><path d="M5 22q13-22 26 0"/><path d="M65 22q13-22 26 0"/></g><path class="mouth" d="M18 52v20a30 30 0 0 0 60 0V52"/></svg>`;
// ещё ни разу не занимался: вместо нулей показываем, с чего начать
const rookie=()=>!DB.st.rounds&&!DB.xp;
let V={v:"home"};
function go(v,o={}){V={v,...o};render();window.scrollTo(0,0)}
const top=(title,back="home")=>`<div class="sbar"><button class="ib" data-a="nav" data-to="${back}" aria-label="Назад">${I.back}</button>${title?`<h2>${title}</h2>`:""}`;

// ===== Интервальные повторения, правила в logic.js =====
const rep=(c,ok)=>L.rep(DB,c,ok),twins=c=>L.twins(DB,c);
const allCards=()=>L.uniq(DB.sets.flatMap(s=>s.cards));
const hardCards=()=>allCards().filter(c=>(c.er||0)>=2);
const VIRT={all:()=>({id:"all",title:"Все слова",cards:allCards()}),hard:()=>({id:"hard",title:"Трудные слова",cards:hardCards()}),mistakes:()=>({id:"mistakes",title:"Мои ошибки",cards:[...new Set(missWords().map(x=>x.c))]})};
// ===== Мои ошибки. DB.miss: «вид:карточка» или «rule:задание» → день ошибки =====
// w перевод и написание, art артикль, pl множественное число
const missKey=(k,c)=>Object.keys(DB.miss).find(x=>{if(!x.startsWith(k+":"))return false;const y=cardBy(x.slice(k.length+1));return y&&L.sameWord(y,c)})||k+":"+c.id;
// ошибка попадает в список, а верный ответ убирает её, если в этом же занятии на ней не ошибались
function noteMiss(key,ok){if(!ok){DB.miss[key]=day();(V.ms=V.ms||[]).push(key)}else if(!V.ms?.includes(key))delete DB.miss[key]}
const noteWord=(c,ok,k="w")=>noteMiss(missKey(k,c),ok);
const missOf=p=>Object.entries(DB.miss).filter(x=>x[0].startsWith(p+":")).sort((a,b)=>b[1]-a[1]).map(x=>x[0].slice(p.length+1));
// слово могли удалить или переписать: такие пропускаем
const missWords=()=>["w","art","pl"].flatMap(k=>missOf(k).map(id=>({k,c:cardBy(id)})).filter(({c})=>c&&(k==="w"||(k==="art"?isNoun(c):pluralOf(c)))));
const missTasks=()=>missOf("rule").map(key=>({key,q:taskOf(key)})).filter(x=>x.q);
const streak=()=>{const l=DB.log||{};let d=day(),n=0;if(!l[d])d--;while(l[d]){n++;d--}return n};
// сначала то, что пора повторить, потом слабые, новые и крепкие
const ranked=cs=>shuffle(cs).sort((a,b)=>rank(a)-rank(b)),rank=c=>isDue(c)?box(c):isNew(c)?10:20+box(c);
const cap=(id,cs,n)=>VIRT[id]?ranked(cs).slice(0,n):cs;
const inDays=n=>n<=0?"сегодня":n===1?"завтра":"через "+plural(n,"день","дня","дней");

// ================= ТРЕНИРОВКА И ИГРЫ =================
const ART=/^(der|die|das) (\S+)$/;
const bareOf=c=>{const m=c.t.match(ART);return m?m[2]:c.t};
const isNoun=c=>ART.test(c.t)&&!/Только множественное/.test(NOTES[c.id]||"");
const isPhrase=c=>c.t.trim().split(/\s+/).length>=4&&/[.?!]$/.test(c.t);
const canLetters=c=>{const b=bareOf(c);return !/\s/.test(b)&&b.length>1&&b.length<=20};
// в слове из двух слогов переставлять нечего: добавляем два чужих, похожих на начало и на конец
let twoSyl;
function strangers(src){if(src.length!==2)return[];twoSyl??=CATALOG.flatMap(p=>p.cards).map(c=>pieces(c[1].replace(ART,"$2").toLowerCase())).filter(p=>p.length===2&&p.every(x=>/^[a-zäöüß]{2,}$/.test(x)));
  const out=[];for(const n of [0,1])out.push(shuffle(twoSyl).map(p=>p[n]).find(x=>!src.includes(x)&&!out.includes(x)));return out}
const parts=c=>c.d.split(/[,;/]/).map(norm).filter(Boolean);
const near=(a,b)=>{const p=parts(b);return parts(a).some(x=>p.includes(x))};
// примеры из пояснений, где слово стоит в той же форме, что на карточке
// у «warten auf» пропускаем в примере предлог, у остальных само слово
const prepOf=c=>GOV.test(raw(c))?c.t.match(PREP)?.[1]:"",gapOf=c=>prepOf(c)||bareOf(c);
const clozeOf=c=>isPhrase(c)?[]:raw(c).split("\n").filter(l=>/[.?!]$/.test(l)&&!/[а-яё]/i.test(l)).map(l=>{const w=gapOf(c),i=(" "+l).search(new RegExp("\\s"+w.replace(/[^\wäöüß ]/gi,"\\$&")+"(?=[\\s.,?!])"));return i<0?null:[l.slice(0,i),l.slice(i+w.length)]}).filter(Boolean);
const pluralOpts=c=>PO(bareOf(c),pluralOf(c).slice(4));
// правило рода по окончанию
const ruleOf=c=>{const m=c.t.match(ART);if(!m||m[2].length<5||!isNoun(c))return"";const x=ENDS.find(x=>x[0].test(m[2]));if(!x)return"";
  return x[1]===m[1]?`Подсказка: слова на ${x[2]} ${x[2]==="-e"?"чаще":"почти всегда"} ${dw(x[1]+" …")}`:`Исключение: слова на ${x[2]} обычно ${dw(x[1]+" …")}`};
const noRep=t=>t==="art"||t==="plural"; // проверяют форму, а не перевод: на сроки повторения не влияют
const GAMES={
 cloze:{n:"Вставь слово",s:"в живое предложение",ic:"write",ok:cs=>cs.filter(c=>clozeOf(c).length),min:1,q:10},
 plural:{n:"Один и много",s:"множественное число",ic:"cards",ok:cs=>cs.filter(pluralOf),min:1,q:12},
 art:{n:"Der, die, das",s:"угадай артикль",ic:"art",ok:cs=>cs.filter(isNoun),min:3,q:15},
 hear:{n:"На слух",s:"услышь и пойми",ic:"say",ok:cs=>cs.filter(c=>!isPhrase(c)&&canSay(c.t)),min:4,q:12},
 build:{n:"Собери слово",s:"из букв",ic:"abc",ok:cs=>cs.filter(canLetters),min:2,q:10},
 phrase:{n:"Собери фразу",s:"порядок слов",ic:"phr",ok:cs=>cs.filter(isPhrase),min:1,q:8},
 flash:{n:"Молния",s:"60 секунд",ic:"bolt",ok:cs=>cs.filter(c=>!isPhrase(c)),min:6,q:0}};
const tile1=(k,n,sub,attr)=>`<button class="game g-${k}" ${attr}><img src="/img/games/${k}.webp" alt="" width="720" height="540"><span class="gl"><b>${n}</b><small>${sub}</small></span></button>`;
const gameBtns=(cs,id,from)=>Object.entries(GAMES).map(([k,g])=>{const b=DB.best["flash:"+id];return tile1(k,g.n,k==="flash"&&b?`рекорд ${b}`:g.s,`data-a="game" data-g="${k}" data-id="${id}" data-from="${from}" ${g.ok(cs).length<g.min?"disabled":""}`)}).join("")
 +tile1("match","Подбор",DB.best[id]?`рекорд ${fmt(DB.best[id])}`:"найди пары",`data-a="mode" data-m="match" data-id="${id}" data-from="${from}" ${cs.length>1?"":"disabled"}`);
const exOf=c=>{const b=box(c);if(isPhrase(c))return b<1?"mc":"phrase";if(b<1)return"mc";if(b<3&&clozeOf(c).length&&Math.random()<.5)return"cloze";if(b===2&&canSay(c.t))return"hear";if(b<3&&canLetters(c))return"build";return"type"};
const trainPlan=cs=>{const due=ranked(cs.filter(isDue)),nw=cs.filter(isNew);
  const d=due.slice(0,10),n=shuffle(nw).slice(0,Math.min(5,14-d.length));
  return d.length+n.length?{d,n}:{d:cs.slice().sort((a,b)=>(a.due||0)-(b.due||0)).slice(0,10),n:[],extra:true}};
function startRun(id,kind,from){const s=setOf(id);if(!s)return;if(!s.cards.length){if(id==="mistakes")return go("mist");go("cat");return toast("Сначала выбери, что учить")}let q,due=0;
  if(kind==="train"){const p=trainPlan(s.cards);due=p.extra?0:p.d.length;const n=p.n.map(c=>({id:c.id,t:"new"}));q=[];const d=p.d.map(c=>({id:c.id,t:exOf(c)}));
    // новые слова вперемешку с повторением
    while(d.length||n.length){if(d.length)q.push(d.shift());if(d.length)q.push(d.shift());if(n.length)q.push(n.shift())}}
  // одно слово за раунд спрашиваем один раз, другая ошибка в нём подождёт следующего
  else if(kind==="mistakes")q=shuffle([...new Map(missWords().map(x=>[x.c.id,x])).values()].slice(0,12)).map(({k,c})=>({id:c.id,t:{art:"art",pl:"plural"}[k]||exOf(c)}));
  else q=ranked(GAMES[kind].ok(s.cards)).slice(0,GAMES[kind].q).map(c=>({id:c.id,t:kind}));
  if(!q.length)return toast("Для этой игры пока мало слов");
  if(kind!=="art")q=q.map(x=>x);
  V={v:"run",id,kind,from:from||"set",q,total:q.length,bad:{},fin:[],ans:null,row:0,got:0};NEWS=[];prep();T.begin(V,kind,id,V.from,V.total,due);render();window.scrollTo(0,0);hearNow()}
const cardBy=id=>{for(const s of DB.sets)for(const c of s.cards)if(c.id===id)return c};
function others(c,n){const noun=ART.test(c.t),ph=isPhrase(c),out=[];
  for(const x of shuffle(allCards()).sort((a,b)=>(ART.test(b.t)===noun&&isPhrase(b)===ph)-(ART.test(a.t)===noun&&isPhrase(a)===ph)))
    if(x.t!==c.t&&!near(x,c)&&!out.some(o=>near(o,x))){out.push(x);if(out.length===n)break}return out}
// до трёх слов набора, чей перевод не совпадает ни с нужным, ни друг с другом
const odd=(s,c)=>{const l=[c];for(const x of shuffle(s.cards))if(l.length<4&&!l.some(y=>y.t===x.t||near(x,y)))l.push(x);return l.slice(1)};
function prep(){while(V.q.length&&!cardBy(V.q[0].id)){V.q.shift();V.total--}
  const e=V.q[0];V.ans=null;V.hint=0;if(!e)return;const c=cardBy(e.id);
  if(["mc","hear","cloze"].includes(e.t)){let o=others(c,3);
    // в предложении отвлекающие слова берём из того же набора: предлог среди предлогов
    if(e.t==="cloze"){V.sent=shuffle(clozeOf(c))[0];const s=DB.sets.find(s=>s.cards.includes(c)),n=ART.test(c.t);o=shuffle((s?.cards||[]).filter(x=>x.t!==c.t&&!isPhrase(x)&&ART.test(x.t)===n&&bareOf(x)!==bareOf(c)&&!near(x,c))).concat(o);
      if(prepOf(c))o=o.concat(shuffle(allCards())).filter(x=>prepOf(x)&&prepOf(x)!==prepOf(c));o=o.filter((x,i,a)=>a.findIndex(y=>gapOf(y)===gapOf(x))===i).slice(0,3)}
    V.opts=shuffle([c,...o]).map(x=>x.id)}
  if(e.t==="plural")V.opts=pluralOpts(c);
  if(e.t==="build"){const l=pieces(bareOf(c).toLowerCase());let m=shuffle([...l,...strangers(l)]);if(m.join("")===l.join(""))m=m.reverse();V.src=l;V.tl=m;V.use=[];V.buf="";V.art=null}
  if(e.t==="phrase"){V.src=c.t.trim().replace(/[.?!]$/,"").split(/\s+/);V.tl=shuffle(V.src);V.use=[]}}
// без спроса слово звучит, только если звук включён
const auto=t=>{if(!DB.prefs.mute)speak(t,false)};
const hearNow=()=>{const e=V.v==="run"&&V.q[0];if(e&&(e.t==="hear"||e.t==="new")&&!V.ans){const c=cardBy(e.id);auto(c.t)}};
function answerRun(ok,info={}){const e=V.q[0],c=cardBy(e.id),due=isDue(c),nw=isNew(c),again=V.bad[e.id];V.ans={ok,...info};T.answer(V,ok);
  if(ok)V.row++;else V.row=0;DB.st.combo=Math.max(DB.st.combo,V.row);
  // больше очков за трудное задание, серию и повторение вовремя; меньше за лишний повтор и подсказку
  if(ok){let p=BASE[e.t]||5;if(!due&&!nw&&!e.next&&!noRep(e.t))p/=2;if(V.hint)p/=2;if(due&&!again&&!noRep(e.t))p+=5;p=again?2:p*mult(V.row);V.ans.pts=gain(p);V.got+=V.ans.pts}
  const gs=(DB.gs=DB.gs||{})[e.t]=DB.gs[e.t]||[0,0];gs[1]++;if(!ok)gs[0]++;if(gs[1]>40){gs[0]/=2;gs[1]/=2}   // старые ошибки постепенно забываются
  sfx(ok?"ok":"no");
  if(!noRep(e.t)){if(!ok&&!V.bad[e.id])rep(c,false);const more=V.q.slice(1).some(x=>x.id===e.id)||e.next;if(ok&&!more)rep(c,true)}
  if(!ok||!again&&!V.hint)noteWord(c,ok,{art:"art",plural:"pl"}[e.t]);
  if(!ok)V.bad[e.id]=1;save();if(e.t!=="hear"||!ok)auto(e.t==="plural"?pluralOf(c):e.t==="cloze"?V.sent.join(gapOf(c)):c.t);render();setTimeout(()=>$("#rnext")?.focus({preventScroll:true}),30)}
function endRun(){dayPlan().done[V.kind]=1;const clean=!Object.keys(V.bad).length;DB.st.rounds++;if(clean&&V.total>=8)DB.st.perfect++;if(clean&&V.kind==="art"&&V.total>=15)DB.st.art++;if(clean&&V.total>=8)V.got+=gain(V.bonus=20);awards();save();T.complete(V,clean);sfx("up")}
function nextRun(){const e=V.q.shift(),put=(x,at)=>V.q.splice(Math.min(at,V.q.length),0,x),c=cardBy(e.id);
  if(e.t==="new")put({id:e.id,t:"mc",next:1},2);
  else if(!V.ans.ok)put({...e},3);
  else if(e.next)put({id:e.id,t:isPhrase(c)?"phrase":canLetters(c)?"build":"type"},4);
  else V.fin.push(e.id);
  if(!V.q.length)endRun();
  prep();render();window.scrollTo(0,0);hearNow()}
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const r=[i];for(let j=1;j<=b.length;j++)r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=r}return p[b.length]};
const uml=s=>norm(s).replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue");
function checkType(v,c){const g=uml(v),w=uml(c.t);if(g===w)return{ok:true};
  // вышло другое настоящее слово: это не опечатка. ponytail: знаем только слова человека и каталога, полный словарь весил бы мегабайты
  if(allCards().some(x=>x.t!==c.t&&uml(x.t)===g&&near(x,c)))return{alt:true};
  const cut=s=>s.replace(/^(der|die|das) /,""),typo=()=>!allCards().some(x=>cut(uml(x.t))===cut(g))&&!CATALOG.some(s=>s.cards.some(x=>cut(uml(x[1]))===cut(g)));
  const m=c.t.match(ART);if(m){const b=uml(m[2]),gb=g.replace(/^(der|die|das) /,"");
    if(gb===b)return{ok:false,msg:"Слово верное, а артикль другой или пропущен."};
    if(g.startsWith(m[1]+" ")&&b.length>=5&&lev(gb,b)===1&&typo())return{ok:true,msg:"Почти без ошибок, проверь одну букву."}}
  else if(w.length>=5&&lev(g,w)===1&&typo())return{ok:true,msg:"Почти без ошибок, проверь одну букву."};
  return{ok:false}}
// ===== Сборка слова или фразы из плиток: общая для игр и упражнений =====
// cells: пустые места по числу частей. После ответа видно, какая часть не на своём месте
function slotsHtml(ph,empty,want,cells){const a=V.ans,out=V.use.map(i=>V.tl[i]);if(a&&!out.length)return"";
  return`<div class="slots ${ph?"ph":""} ${cells?"cells "+single():""}" ${a?"":'aria-live="polite"'} lang="de">${out.map((x,i)=>{const ok=a?.ok||x===want[i];return`<button data-a="bback" data-i="${i}" ${a?`class="${ok?"ok":"no"}" aria-label="${esc(x)}: ${ok?"верно":"не на месте"}" disabled`:""}>${esc(x)}</button>`}).join("")}${a?"":cells?Array.from({length:need()-out.length},(_,i)=>`<i class="cell ${i?"":"now"}"></i>`).join(""):""}${!a&&!out.length&&!cells?`<span class="muted" lang="ru">${empty}</span>`:""}</div>`}
// собрано всё: вместо плиток кнопка проверки, до неё части можно снять и поставить заново
// короткое слово из отдельных букв держим в одной строке и на узком экране
const single=()=>V.tl.length<7&&V.tl.every(x=>x.length===1)?"single":"";
// сколько частей в ответе: среди плиток бывают лишние
const need=()=>V.v==="run"&&V.src?V.src.length:V.tl.length;
const tilesHtml=(ph,wait="")=>V.use.length===need()?`<button class="btn go big" id="chk" data-a="bcheck" ${wait?"disabled":""}>${wait||"Проверить"}</button>`
  :`<div class="tl ${ph?"ph":single()}" lang="de">${V.tl.map((x,i)=>`<button data-a="bput" data-i="${i}" ${V.use.includes(i)?"disabled":""}>${esc(x)}</button>`).join("")}</div>`;
const undoBtn=()=>`<button data-a="bundo" title="Удерживай, чтобы стереть всё" ${V.use.length?"":"disabled"}>${I.undo}Стереть</button>`;
const umlBtns=()=>`<div class="uml">${["ä","ö","ü","ß"].map(x=>`<button data-a="ruml" data-o="${x}">${x}</button>`).join("")}</div><p class="muted umlh">Можно и так: ae, oe, ue, ss</p>`;
const startsWith=(b,n=V.hint)=>n?`<p class="muted">Начинается на «${esc(b.slice(0,n))}», букв: ${b.replace(/ /g,"").length}</p>`:"";
function runView(){const s=setOf(V.id),to=V.from,title=V.kind==="mistakes"?"Мои ошибки":V.kind==="train"?"Тренировка":GAMES[V.kind].n;
  if(!V.q.length){const bad=Object.keys(V.bad).map(cardBy).filter(Boolean),n=V.total,g=n-bad.length,p=n?Math.round(g/n*100):0;
    const nx=!noRep(V.kind)?V.fin.map(cardBy).filter(Boolean).reduce((a,c)=>{const k=inDays((c.due??day())-day());a[k]=(a[k]||0)+1;return a},{}):{};
    return`${top(title,to)}</div><div class="fin"><div class="sumc">${mood(p>=70?"ok":"")}<h1>${p===100?"Без единой ошибки":p>=70?"Отличный раунд":"Раунд пройден"}</h1><div class="sum">+${V.got}</div>
    <p>С первого раза ${g} из ${n}${V.bonus?`, бонус +${V.bonus}`:""}</p></div>${newsHtml()}<div class="card">${xpBar()}</div>
    ${Object.keys(nx).length?`<p class="muted small">Повторим: ${Object.entries(nx).map(([k,v])=>`${k} ${v}`).join(", ")}</p>`:""}
    </div>
    ${bad.length?`<div class="sec"><h2>Где ошибся</h2></div><div class="terms">${bad.map(termRow).join("")}</div>`:""}<div class="btns dock">${V.kind==="mistakes"?missNext():to==="home"&&nextStep()?`<button class="btn go big" data-a="game" data-g="${nextStep()}" data-id="all" data-from="home">Дальше: ${stepName(nextStep())}</button>`:`<button class="btn go big" data-a="game" data-g="${V.kind}" data-id="${V.id}" data-from="${to}">Ещё раунд</button>`}<button class="btn lst big" data-a="nav" data-to="${to}">Закончить</button></div>`}
  const e=V.q[0],c=cardBy(e.id),a=V.ans,ru=esc(c.d),de=esc(c.t),left=new Set(V.q.map(x=>x.id)).size,done=V.total-left;
  const say=snd(c.t);
  let h="";const big=(lab,x,extra="",lang="de",sub="")=>scene(e.t,a?a.ok?"ok":"no":"",lab,x||lang==="de"&&!sub.startsWith(`<div class="hearp`)?extra+(x?giant(x,88,lang):"")+sub:"",sub.startsWith(`<div class="hearp`)?sub:"");
  const opts=(lab=x=>esc(x.d))=>`<div class="opts">${V.opts.map((o,i)=>{const x=cardBy(o);if(!x)return"";const k=a?(o===c.id?"ok":a.pick===o?"no":""):"";return`<button class="opt ${k}" data-a="rmc" data-o="${o}" ${a?"disabled":""}><kbd>${i+1}</kbd>${lab(x)}</button>`}).join("")}</div>`;
  if(e.t==="new")h=big("Новое слово",c.t,say,"de",`<p class="newru">${ru}</p>${note(c)}${ruleOf(c)?`<p class="rule">${ruleOf(c)}</p>`:""}`)+`<p class="say2">Скажи вслух 2–3 раза и представь его. Скоро спрошу</p><button class="btn go big" data-a="rnext" id="rnext">Запомнил</button>`;
  if(e.t==="mc")h=big("Что это значит?",c.t,say)+opts();
  if(e.t==="hear")h=big("Послушай и выбери перевод",a||V.hint?c.t:"",a||V.hint?say:"","de",a||V.hint?"":`<div class="hearp"><button class="btn hearb" data-a="say" data-s="0" data-t="${de}">${NI.say}Послушать</button><button class="btn hearb slow" data-a="say" data-s="1" data-t="${de}">${NI.slow}Медленно</button></div>`)+opts()+(a||V.hint?"":`<div class="tools one"><button data-a="rhint">Не слышно, показать слово</button></div>`);
  if(e.t==="cloze"){const w=gapOf(c);h=big("Вставь слово","",a?say:"","de",`<div class="gt long" lang="de">${esc(V.sent[0])}<span class="gap">${a?esc(w):"&nbsp;"}</span>${esc(V.sent[1])}</div><p class="newru muted">${ru}</p>`)+opts(x=>esc(gapOf(x)))}
  if(e.t==="plural")h=big("Как будет много?",c.t,a?say:"","de",`<p class="newru muted">${ru}</p>`)+`<div class="opts">${V.opts.map((o,i)=>`<button class="opt ${a?("die "+o===pluralOf(c)?"ok":a.pick===o?"no":""):""}" data-a="rpl" data-o="${esc(o)}" ${a?"disabled":""}><kbd>${i+1}</kbd>die ${esc(o)}</button>`).join("")}</div>`;
  if(e.t==="art")h=big("Какой артикль?",bareOf(c),a?say:"","de",`<p class="newru muted">${ru}</p>`)+`<div class="arts">${["der","die","das"].map((x,i)=>`<button class="opt a-${x} ${a?(c.t.startsWith(x+" ")?"ok":a.pick===x?"no":"dim"):""}" data-a="rart" data-o="${x}" ${a?"disabled":""}><kbd class="key">${i+1}</kbd>${x}</button>`).join("")}</div>`;
  if(e.t==="build"||e.t==="phrase"){const ph=e.t==="phrase",noun=!ph&&ART.test(c.t);
    h=big(ph?"Собери фразу по-немецки":V.tl.length>V.src.length?"Собери слово, два слога лишние":"Собери слово по-немецки",c.d,"","ru")
    +(noun?`<div class="arts sm">${["der","die","das"].map(x=>`<button class="opt a-${x} ${V.art===x?"pick":""}" aria-pressed="${V.art===x}" data-a="rpa" data-o="${x}" ${a?"disabled":""}>${x}</button>`).join("")}</div>`:"")
    +slotsHtml(ph,"Нажимай на слова по порядку",V.src,!ph)
    +(a?"":`${tilesHtml(ph,noun&&!V.art?"Выбери артикль":"")}
     <div class="tools">${undoBtn()}<button data-a="rnextp">Подсказка</button><button data-a="rskip">Не помню</button></div>`)}
  if(e.t==="type"){const b=bareOf(c);h=big("Напиши по-немецки",c.d,"","ru")+(a?"":`<form class="answer" data-a-submit="rtype"><input class="inp" id="rin" lang="de" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${ART.test(c.t)?"С артиклем":"Ответ"}" aria-label="Ответ по-немецки"><button class="btn co">Ответить</button></form>
    ${umlBtns()}${startsWith(b)}
    <div class="tools"><button data-a="rhint">Подсказка</button><button data-a="rskip">Не помню</button></div>`)}
  const CH=["Верно","Супер","Точно","Красавчик","Есть"];
  const more=a?note(c)+(e.t==="art"&&ruleOf(c)?`<p class="rule">${ruleOf(c)}</p>`:""):"";
  const fb=a?`<div class="panel ${a.ok?"ok":"no"}" role="status"><div class="in"><h3><span class="pi">${a.ok?I.ok:I.x}</span>${a.ok?CH[(V.fin.length+V.row)%CH.length]:"Мимо"}${a.pts?`<span class="pts">+${a.pts}</span>`:""}</h3><p class="pw" lang="de">${dw(c.t)}</p><p>${ru}</p>${!a.ok&&a.given&&!(e.t==="phrase"||e.t==="build"&&(!ART.test(c.t)||c.t.startsWith(V.art+" ")))?`<p class="giv ${["mc","hear","cloze","plural"].includes(e.t)?"dup":""}">Твой ответ: «${esc(a.given)}»</p>`:""}${a.msg?`<p>${a.msg}</p>`:""}</div>${more?`<div class="nx">${more}</div>`:""}<button class="btn big" data-a="rnext" id="rnext">Дальше</button></div>`:"";
  const m=mult(V.row);
  return`${top(title,to)}${m>1?`<span class="chip combo">×${String(m).replace(".",",")}</span>`:""}${got(V.got)}</div><div class="pbar" role="progressbar" aria-label="Готово ${done} из ${V.total}" aria-valuenow="${done}" aria-valuemax="${V.total}"><i style="width:${Math.max(4,done/V.total*100)}%"></i></div><div class="qbox run ${a?"ans a-"+e.t:""} ${e.t==="type"&&!a?"top0":""}">${h}</div>${fb}`}
function checkBuild(){const e=V.q[0],c=cardBy(e.id);
  const got=V.use.map(i=>V.tl[i]);
  if(e.t==="phrase"){const g=got.join(" "),w=c.t.trim().replace(/[.?!]$/,"").replace(/\s+/g," ");return answerRun(g===w,{given:g})}
  const m=c.t.match(ART);if(m&&!V.art)return;
  const b=got.join(""),wOk=b===bareOf(c).toLowerCase(),aOk=!m||V.art===m[1];
  answerRun(wOk&&aOk,{given:(m?V.art+" ":"")+b,msg:wOk&&!aOk?"Слово верное, а артикль другой.":""})}

// Молния: 60 секунд, верный перевод или нет
function startFlash(id,from){const s=setOf(id);clearInterval(timer);if(!GAMES.flash.ok(s.cards).length)return toast("Для этой игры пока мало слов");V={v:"flash",id,from:from||"set",pool:shuffle(GAMES.flash.ok(s.cards)).map(c=>c.id),i:0,ok:0,no:0,bad:[],t1:Date.now()+60000};T.begin(V,"flash",id,V.from,V.pool.length);dealFlash();render();window.scrollTo(0,0);
  tickFlash()}
function tickFlash(){clearInterval(timer);timer=setInterval(()=>{if(V.v!=="flash"||V.end)return clearInterval(timer);const l=V.t1-Date.now();
    if(l<=0){V.end=1;clearInterval(timer);const k="flash:"+V.id;V.rec=V.ok>(DB.best[k]||0);if(V.rec)DB.best[k]=V.ok;NEWS=[];DB.st.rounds++;V.got=gain(Math.max(0,V.ok-V.no)*3);awards();sfx("up");save();T.complete(V,!V.no&&V.ok>0);render()}else{const el=$("#clock");if(el)el.textContent=Math.ceil(l/1000)+" с"}},200)}
function dealFlash(){const c=cardBy(V.pool[V.i%V.pool.length]);V.cur=c.id;V.show=Math.random()<.5?c.id:(others(c,1)[0]||c).id}
function flashView(){const k="flash:"+V.id;
  if(V.end){const bad=[...new Set(V.bad)].map(cardBy).filter(Boolean);return`${top("Молния",V.from)}</div><div class="fin"><div class="sumc">${mood("ok")}<h1>${V.rec?"Новый рекорд":"Время вышло"}</h1><div class="sum">+${V.got}</div><p>Верно ${V.ok}, ошибок ${V.no}, рекорд ${DB.best[k]||0}</p></div>${newsHtml()}<div class="card">${xpBar()}</div></div>
    ${bad.length?`<div class="sec"><h2>Где ошибся</h2></div><div class="terms">${bad.map(termRow).join("")}</div>`:""}<div class="btns dock"><button class="btn go big" data-a="game" data-g="flash" data-id="${V.id}" data-from="${V.from}">Ещё раз</button><button class="btn lst big" data-a="nav" data-to="${V.from}">Закончить</button></div>`}
  const c=cardBy(V.cur),x=cardBy(V.show);
  return`${top("Молния",V.from)}${got(V.ok)}<span class="clock" id="clock">${Math.max(0,Math.ceil((V.t1-Date.now())/1000))} с</span></div>
  <div class="qbox run fl ${V.last===undefined?"":V.last?"good":"bad"}">${scene("flash",V.last===undefined?"":V.last?"ok":"no","Это правильный перевод?",giant(c.t,88)+`<p class="newru">${esc(x.d)}</p>`)}<div class="tf"><button class="opt" data-a="ffl" data-o="0"><kbd class="key">←</kbd>${I.x}Нет</button><button class="opt" data-a="ffl" data-o="1">${I.ok}Да<kbd class="key">→</kbd></button></div></div>`}
// ===== Упражнения к правилам: задания в drills.js, на слова и повторения не влияют =====
// r==="mistakes": задания из списка ошибок, по разным правилам сразу
function startDrill(r,from="rule"){const mis=r==="mistakes",q=mis?shuffle(missTasks().slice(0,SIZE)).map(({key,q})=>({...q,i:key,key})):makeDrill(r,new Set(allCards().map(c=>c.t))).map(q=>({...q,key:keyOf(r,q)}));if(!q.length)return go("mist");
  V={v:"drill",r,from:mis?"mist":from,q,bad:[],ans:null,row:0,got:0};V.total=V.q.length;NEWS=[];prepDrill();T.begin(V,mis?"mistakes":"rule",mis?"mistakes":"rule-"+r,V.from,V.total);render();window.scrollTo(0,0)}
function prepDrill(){V.ans=null;V.use=[];V.hint=0;const q=V.q[0];if(q?.k==="order"){const w=tiles(q);let t=shuffle(w);if(t.join()===w.join())t=t.reverse();V.tl=t}}
function answerDrill(v){const q=V.q[0],x=check(q,v||""),again=V.bad.some(b=>b.i===q.i);if(V.ans)return;if(x.again)return toast(x.again);
  V.ans={ok:x.ok,given:x.ok?"":v,msg:x.msg};T.answer(V,x.ok);V.row=x.ok?V.row+1:0;DB.st.combo=Math.max(DB.st.combo,V.row);const t=day();DB.log[t]=(DB.log[t]||0)+1;
  if(x.ok){V.ans.pts=gain(again?2:{pick:8,order:12,type:15}[q.k]*mult(V.row)/(V.hint?2:1));V.got+=V.ans.pts}else if(!again)V.bad.push(q);
  if(q.key)noteMiss("rule:"+q.key,x.ok);
  sfx(x.ok?"ok":"no");save();auto(q.say);render();setTimeout(()=>$("#rnext")?.focus({preventScroll:true}),30)}
function nextDrill(){if(!V.ans)return;const q=V.q.shift();if(!V.ans.ok)V.q.splice(Math.min(3,V.q.length),0,q);
  if(!V.q.length){if(V.r!=="mistakes"){const k="rule:"+V.r;DB.best[k]=Math.max(DB.best[k]||0,V.total-V.bad.length)}DB.st.rounds++;if(!V.bad.length)V.got+=gain(V.bonus=20);awards();save();T.complete(V,!V.bad.length);sfx("up")}
  prepDrill();render();window.scrollTo(0,0)}
const taskRow=q=>`<div class="term"><b lang="de">${dw(q.full||q.say)}</b><span>${esc(q.ru)}<small class="nt"><span>${esc(q.why)}</span></small></span><div class="acts">${canSay(q.say)?`<button data-a="say" data-t="${esc(q.say)}" aria-label="Произнести">${I.say}</button>`:""}</div></div>`;
function drillView(){const mis=V.r==="mistakes",name=mis?"Мои ошибки":RULES[V.r].name,back=["games","mist"].includes(V.from)?V.from:"rule";
  if(!V.q.length){const n=V.total,g=n-V.bad.length;return`${top(name,back)}</div><div class="fin"><div class="sumc">${mood(g/n>=.7?"ok":"")}<h1>${g===n?"Без единой ошибки":g/n>=.7?"Правило понятно":"Ещё раз, и запомнится"}</h1><div class="sum">+${V.got}</div>
    <p>С первого раза ${g} из ${n}${V.bonus?`, бонус +${V.bonus}`:""}</p></div>${newsHtml()}<div class="card">${xpBar()}</div></div>
    ${V.bad.length?`<div class="sec"><h2>Где ошибся</h2></div><div class="terms">${V.bad.map(taskRow).join("")}</div>`:""}
    <div class="btns dock">${mis?missNext():`<button class="btn go big" data-a="drill" data-r="${V.r}" data-from="${V.from}">Ещё 10 заданий</button>`}<button class="btn lst big" data-a="nav" data-to="${back}">${back==="rule"?"К правилу":"Закончить"}</button></div>`}
  const q=V.q[0],a=V.ans,done=V.total-new Set(V.q.map(x=>x.i)).size,art=q.o?.[0]==="der"&&q.keep;
  const gap=q.s&&`<div class="gt long" lang="de">${esc(q.s[0])}<span class="gap">${a?esc(q.gap||q.a):"&nbsp;"}</span>${esc(q.s[1])}</div>`;
  const plate=(a&&q.k!=="type"&&canSay(q.say)?snd(q.say):"")+(q.k==="order"?giant(q.ru,88,"ru"):(q.w&&!gap?giant(q.w):"")+(gap||"")+`<p class="newru muted">${q.w&&gap?`<b lang="de">${esc(q.w)}</b> `:""}${esc(q.ru)}</p>`);
  let h=scene({order:"phrase",type:"type"}[q.k]||(art?"art":"cloze"),a?a.ok?"ok":"no":"",q.k==="order"?"Собери по-немецки. Первое слово с большой буквы":q.lab||"Что подходит?",plate);
  if(q.k==="pick")h+=art?`<div class="arts">${q.o.map((x,i)=>`<button class="opt a-${x} ${a?x===q.a?"ok":a.given===x?"no":"dim":""}" data-a="dopt" data-o="${x}" ${a?"disabled":""}><kbd class="key">${i+1}</kbd>${x}</button>`).join("")}</div>`
    :`<div class="opts" lang="de">${q.o.map((x,i)=>`<button class="opt ${a?x===q.a?"ok":a.given===x?"no":"":""}" data-a="dopt" data-o="${esc(x)}" ${a?"disabled":""}><kbd>${i+1}</kbd>${esc(x)}</button>`).join("")}</div>`;
  if(q.k==="order"){const same=w=>w.filter((x,i)=>x===V.tl[V.use[i]]).length,want=[q.a,...q.alt||[]].map(a=>tiles({a})).reduce((x,y)=>same(y)>same(x)?y:x); // верных порядков бывает два: сравниваем с ближайшим
    h+=slotsHtml(true,"Нажимай на слова по порядку",want)+(a?"":tilesHtml(true))}
  if(q.k==="type"&&!a)h+=`<form class="answer" data-a-submit="dtype"><input class="inp" id="rin" lang="de" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Напиши форму" aria-label="Ответ по-немецки"><button class="btn co">Ответить</button></form>${umlBtns()}${startsWith(q.a.replace(/^(hat|ist) /,""))}`;
  if(!a&&q.k!=="pick")h+=`<div class="tools">${q.k==="order"?undoBtn():`<button data-a="rhint">Подсказка</button>`}<button data-a="dskip">Не помню</button></div>`;
  const fb=a?`<div class="panel ${a.ok?"ok":"no"}" role="status"><div class="in"><h3><span class="pi">${a.ok?I.ok:I.x}</span>${a.ok?"Верно":"Мимо"}${a.pts?`<span class="pts">+${a.pts}</span>`:""}</h3><p class="pw" lang="de">${dw(q.full||q.say)}</p>${!a.ok&&a.given&&q.k!=="order"?`<p class="giv ${q.k==="pick"?"dup":""}">Твой ответ: «${esc(a.given)}»</p>`:""}${a.msg?`<p>${a.msg}</p>`:""}</div><div class="nx"><p class="rule">${esc(q.why)}</p></div><button class="btn big" data-a="dnext" id="rnext">Дальше</button></div>`:"";
  return`${top(name,back)}${got(V.got)}</div><div class="pbar" role="progressbar" aria-label="Готово ${done} из ${V.total}" aria-valuenow="${done}" aria-valuemax="${V.total}"><i style="width:${Math.max(4,done/V.total*100)}%"></i></div><div class="qbox run ${a?"ans a-"+(art?"art":q.k==="order"?"phrase":"cloze"):""} ${q.k==="type"&&!a?"top0":""}">${h}</div>${fb}`}
const DH={drill:e=>startDrill(e.dataset.r,e.dataset.from),dopt:e=>answerDrill(e.dataset.o),dnext:()=>nextDrill(),dskip:()=>answerDrill("")};

// ===== Первый запуск: уровень, темы, цель и сразу занятие =====
const stepTile=(x,sub,act)=>{const [i,g]={A1:["food","plural"],A2:["plane","match"],B1:["vote","build"]}[x];return`<button class="game step g-${g}" data-a="${act}" data-v="${x}"><img src="/img/sets/${i}.webp" alt="" width="480" height="360"><span class="gl"><b>${x}</b><small>${sub}</small></span></button>`};
const startPacks=l=>CATALOG.filter(p=>p.level===l&&!/^(st|gov|seed)-/.test(p.id));
function startView(){const s=V.step||0,ps=startPacks(V.lvl),show=V.all?ps:ps.slice(0,8),n=V.picks?.length;
  return`<div class="sbar"><button class="ib" data-a="stback" aria-label="Назад">${I.back}</button><h2>Шаг ${s+1} из 3</h2></div><div class="pbar"><i style="width:${(s+1)/3*100}%"></i></div>`
  +(s===0?`<div class="shead cath"><h1>Какой у тебя немецкий?</h1></div><div class="steps">${[["A1","начинаю с нуля"],["A2","понимаю простые фразы"],["B1","говорю на простые темы"]].map(x=>stepTile(...x,"stl")).join("")}</div><div class="card cont"><div><small>Не знаешь?</small><b>Короткий тест на пару минут</b></div><button class="btn ghost" data-a="tab" data-to="level">Проверить</button></div>`
  :s===1?`<div class="shead cath"><h1>О чём хочешь говорить?</h1><p>Выбери одну тему или несколько. Поменять можно в любой день</p></div><div class="stps">${show.map(p=>{const on=V.picks.includes(p.id);return`<button class="stp" data-a="stp" data-id="${p.id}" aria-pressed="${on}">${cover(p.id)}<span><b>${esc(p.title)}</b><small>${words(p.cards.length)}</small></span><i aria-hidden="true">${on?I.ok:""}</i></button>`}).join("")}</div>${show.length<ps.length?`<button class="btn ghost big more" data-a="stall">Показать ещё ${ps.length-show.length}</button>`:""}<div class="btns stgo"><button class="btn co big" data-a="stn" ${n?"":"disabled"}>${n?"Дальше":"Выбери тему"}</button></div>`
  :`<div class="shead cath"><h1>Сколько заниматься в день?</h1><p>За каждый верный ответ дают очки. Цель можно поменять в профиле</p></div><div class="stps one">${[[100,"Понемногу","примерно одно занятие"],[200,"Нормально","пара занятий"],[400,"Всерьёз","весь план на день и ещё"]].map(([g,t,d])=>`<button class="stp" data-a="stg" data-v="${g}" aria-pressed="${V.goal===g}"><span><b>${t}</b><small>${g} очков, ${d}</small></span><i aria-hidden="true">${V.goal===g?I.ok:""}</i></button>`).join("")}</div><div class="btns stgo"><button class="btn co big" data-a="stgo">Начать первое занятие</button></div>`)}
const still=()=>{const y=scrollY;render();scrollTo(0,y)},stepTo=s=>{V.step=s;render();scrollTo(0,0)};
const SH={stl:e=>{T.levelPick(e.dataset.v);if(V.lvl!==e.dataset.v)V.picks=[];V.lvl=e.dataset.v;stepTo(1)},stp:e=>{const id=e.dataset.id;V.picks=V.picks.includes(id)?V.picks.filter(x=>x!==id):[...V.picks,id];still()},
 stall:()=>{V.all=1;still()},stn:()=>stepTo(2),stg:e=>{V.goal=+e.dataset.v;still()},stback:()=>V.step?stepTo(V.step-1):go("home"),
 stgo:()=>{for(const id of [...V.picks].reverse()){take(id);T.added(id,setOf(id).cards.length)}DB.prefs.goal=V.goal;save();T.event("onboarding_complete",{level:V.lvl,topics_count:V.picks.length,words_count:allCards().length,goal_points:V.goal});startRun("all","train","home")}};
const goStart=(lvl)=>go("start",{step:lvl?1:0,lvl,picks:[],goal:goal()});
const termRow=x=>`<div class="term"><b><span class="dot ${x.lv===2?"k":x.lv===1?"l":""}"></span>${dw(x.t)}</b><span>${esc(x.d)}${note(x)}</span>
   <div class="acts"><button data-a="say" data-t="${esc(x.t)}" aria-label="Произнести">${I.say}</button><button class="${x.st?"on":""}" data-a="star" data-c="${x.id}" aria-label="${x.st?"Убрать из избранного":"В избранное"}">${x.st?I.star:I.starO}</button><button data-a="wdel" data-c="${x.id}" aria-label="Убрать слово">${I.trash}</button></div></div>`;
const RH={
 game:e=>{const d=e.dataset;clearInterval(timer);if(d.g==="flash")startFlash(d.id,d.from);else startRun(d.id,d.g,d.from)},
 rnext:()=>nextRun(),rmc:e=>{const c=cardBy(V.q[0].id);answerRun(e.dataset.o===c.id,{pick:e.dataset.o,given:e.dataset.o===c.id?"":V.q[0].t==="cloze"?gapOf(cardBy(e.dataset.o)):cardBy(e.dataset.o).d})},
 rpl:e=>{const o=e.dataset.o,ok="die "+o===pluralOf(cardBy(V.q[0].id));answerRun(ok,{pick:o,given:ok?"":"die "+o})},
 rart:e=>{const c=cardBy(V.q[0].id);answerRun(c.t.startsWith(e.dataset.o+" "),{pick:e.dataset.o})},
 rpa:e=>{V.art=e.dataset.o;render()},bput:e=>{V.use.push(+e.dataset.i);render()},bback:e=>{V.use.splice(+e.dataset.i,1);render()},bundo:()=>{V.use.pop();V.buf="";render()},
 bcheck:()=>{if(V.ans||V.use.length!==need())return;V.v==="drill"?answerDrill(V.use.map(i=>V.tl[i]).join(" ")):checkBuild()},
 // подсказка: убирает неверный хвост и ставит следующую часть, за это половина очков
 rnextp:()=>{V.buf="";let n=0;while(n<V.use.length&&V.tl[V.use[n]]===V.src[n])n++;V.use.length=n;V.hint=1;if(n<V.src.length)V.use.push(V.tl.findIndex((x,i)=>x===V.src[n]&&!V.use.includes(i)));render()},
 rskip:()=>answerRun(false),rhint:()=>{const v=$("#rin")?.value;V.hint=(V.hint||0)+1;render();if(v)$("#rin").value=v},
 ruml:e=>{const i=$("#rin");if(!i)return;const p=i.selectionStart??i.value.length;i.value=i.value.slice(0,p)+e.dataset.o+i.value.slice(i.selectionEnd??p);i.focus();i.setSelectionRange(p+1,p+1)},
 ffl:e=>{if(V.end)return;const good=(V.show===V.cur)===(e.dataset.o==="1");V.last=good;T.answer(V,good);sfx(good?"ok":"no");if(good)V.ok++;else{V.no++;V.bad.push(V.cur);noteWord(cardBy(V.cur),false)}V.i++;dealFlash();render()}};

// ===== Очки, уровни, награды =====
const medal=t=>`<span class="medal" aria-hidden="true">${t}</span>`;
const NEED=l=>50*l*(l-1);                     // очки, с которых начинается уровень l
const lvlOf=x=>{let l=1;while(x>=NEED(l+1))l++;return l};
const lvl=()=>lvlOf(DB.xp||0);
const today=()=>(DB.xpd||{})[day()]||0, goal=()=>DB.prefs.goal||200;
const mult=r=>r>=10?3:r>=6?2:r>=3?1.5:1;
const BASE={mc:5,art:5,plural:8,cloze:8,hear:8,build:10,phrase:12,type:15};
const learned=()=>allCards().filter(c=>c.lv===2).length;
const AW=[["start","Первый раунд","доиграй раунд до конца","1",()=>DB.st.rounds>0],
 ["w10","10 слов","выучи 10 слов","10",()=>learned()>=10],["w50","50 слов","выучи 50 слов","50",()=>learned()>=50],["w100","100 слов","выучи 100 слов","100",()=>learned()>=100],
 ["d3","3 дня подряд","занимайся 3 дня подряд","3 дн",()=>streak()>=3],["d7","7 дней подряд","занимайся 7 дней подряд","7 дн",()=>streak()>=7],["d30","30 дней подряд","занимайся 30 дней подряд","30 дн",()=>streak()>=30],
 ["perf","Без ошибок","раунд от 8 слов без ошибок","100%",()=>DB.st.perfect>0],["c10","10 подряд","10 верных ответов подряд","×10",()=>DB.st.combo>=10],
 ["art","Хозяин артиклей","15 артиклей без ошибок","der",()=>DB.st.art>0],["fl20","Молния","20 верных за 60 секунд","60 с",()=>Object.entries(DB.best).some(([k,v])=>k.startsWith("flash:")&&v>=20)],
 ["x1000","1000 очков","набери 1000 очков","1000",()=>DB.xp>=1000]];
let NEWS=[];
function setup(){DB.st={rounds:0,perfect:0,combo:0,art:0,...DB.st};DB.xpd=DB.xpd||{};DB.log=DB.log||{};
  // у кого списка ошибок ещё не было, начинаем с трудных слов
  DB.miss=DB.miss||Object.fromEntries(hardCards().map(c=>["w:"+c.id,day()]));
  // за слова, выученные до появления очков
  if(DB.xp==null)DB.xp=DB.sets.flatMap(s=>s.cards).reduce((a,c)=>a+(c.lv===2?10:c.lv===1?3:0),0);
  if(!DB.aw){DB.aw={};for(const a of AW)if(a[4]())DB.aw[a[0]]=day()}}
function gain(n){n=Math.round(n);if(!n)return 0;const l=lvl(),g=today();DB.xp+=n;DB.xpd[day()]=g+n;for(const k of Object.keys(DB.xpd))if(+k<day()-60)delete DB.xpd[k];
  if(lvl()>l){T.event("rank_up",{rank:lvl()});NEWS.push({t:`Уровень ${lvl()}`,s:"Так держать",i:lvl()});sfx("up")}
  if(g<goal()&&g+n>=goal()){T.dayGoal(goal());NEWS.push({t:"Цель на день готова",s:`${goal()} очков за сегодня`,i:goal()})}
  awards();return n}
function awards(){for(const a of AW)if(!DB.aw[a[0]]&&a[4]()){DB.aw[a[0]]=day();T.event("award_unlock",{award_id:a[0]});NEWS.push({t:a[1],s:"Новая награда",i:`<img src="/img/aw/${a[0]}.webp" alt="">`})}}
const newsHtml=()=>{const h=NEWS.map(n=>`<div class="card news">${medal(n.i)}<div><b>${n.t}</b><span>${n.s}</span></div></div>`).join("");return h};
// в режимах без экрана итогов радость показываем сразу
const pop=()=>{if(NEWS.length&&!["run","flash","drill"].includes(V.v)){const n=NEWS.shift();NEWS=[];toast(n.t)}};
let AC=null;
function sfx(k){if(DB.prefs.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
  const N={ok:[[660,0],[880,.08]],no:[[220,0],[175,.1]],up:[[523,0],[659,.1],[784,.2],[1047,.3]],tap:[[440,0]]}[k];
  for(const[f,t]of N){const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;o.type=k==="no"?"triangle":"sine";o.frequency.value=f;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(k==="tap"?.03:.09,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+.18);o.connect(g).connect(AC.destination);o.start(s);o.stop(s+.2)}}catch(e){}}
// ===== План на день: тренировка и две игры =====
// первая игра та, где больше ошибок, вторая меняется каждый день
const DAILY=["art","cloze","plural","hear","build","phrase"];
const missed=k=>{const[no,n]=DB.gs?.[k]||[0,0];return n<10?0:no/n};
function dayPlan(){const t=day(),cs=allCards(),can=k=>GAMES[k].ok(cs).length>=GAMES[k].min,p=DB.plan;
  if(p?.t!==t||p.g.some(k=>!can(k))||!cardBy(p.w)){const ok=DAILY.filter(can),weak=ok.filter(k=>missed(k)>.1).sort((a,b)=>missed(b)-missed(a))[0],rot=ok.map((_,i)=>ok[(t*2+i)%ok.length]).filter(k=>k!==weak);
    const w=cs.filter(c=>!isPhrase(c)&&raw(c)),same=p?.t===t;
    DB.plan={t,g:[weak,...rot].filter(Boolean).slice(0,2),weak:weak||null,w:(same&&cardBy(p.w)?p.w:w[t*7%w.length]?.id)??cs[0]?.id,done:same?p.done:{}};store()}
  return DB.plan}
const stepsOf=p=>["train",...p.g];
const nextStep=()=>{const p=dayPlan();return stepsOf(p).find(k=>!p.done[k])};
const stepName=k=>k==="train"?"Тренировка":GAMES[k].n;
const xpBar=()=>{const l=lvl(),a=NEED(l),b=NEED(l+1);return`<div class="xp"><div class="xpt"><b>Уровень ${l}</b><span>${DB.xp} ${plural(DB.xp,"очко","очка","очков").replace(/^\d+ /,"")}</span></div><div class="xpb"><i style="width:${Math.max(4,(DB.xp-a)/(b-a)*100)}%"></i></div><small>До уровня ${l+1} осталось ${b-DB.xp}</small></div>`};
// крупное слово подгоняется под ширину карточки
const PC=matchMedia("(min-width:1024px)");
// открыта экранная клавиатура: места мало, картинка сжимается. На айфоне высота окна не меняется, поэтому смотрим на видимую часть
const vv=globalThis.visualViewport;
function kb(){if(vv){const s=document.body.style;s.setProperty("--vh",vv.height+"px");s.setProperty("--vt",vv.offsetTop+"px")}
  const on=!!document.activeElement?.matches?.(".run .answer .inp")&&!PC.matches&&(vv?.height||innerHeight)<540;if(document.body.classList.contains("kb")!==on){document.body.classList.toggle("kb",on);fit()}}
vv?.addEventListener("resize",kb);vv?.addEventListener("scroll",kb);addEventListener("focusin",kb);addEventListener("focusout",()=>setTimeout(kb,60));
// «Стереть» с удержанием убирает всё сразу
let hold;addEventListener("pointerdown",ev=>{if(ev.target.closest?.("[data-a=bundo]"))hold=setTimeout(()=>{if(V.use?.length&&!V.ans){V.use=[];V.buf="";render()}},500)});
for(const n of ["pointerup","pointercancel"])addEventListener(n,()=>clearTimeout(hold));
// ===== Перетаскивание плиток: в слово, внутри слова, из слова обратно; в «Подборе» слово на перевод. Нажатия работают как раньше =====
let drag;
const dropAt=(x,y)=>{const box=app.querySelector(".slots")?.getBoundingClientRect();if(!box||x<box.left-16||x>box.right+16||y<box.top-16||y>box.bottom+16)return-1;
  const l=[...app.querySelectorAll("[data-a=bback]")].filter(b=>b!==drag.e),i=l.findIndex(b=>{const r=b.getBoundingClientRect();return y<r.top||y<=r.bottom&&x<r.left+r.width/2});return i<0?l.length:i};
const pairAt=(x,y)=>{const t=document.elementFromPoint(x,y)?.closest(".mgrid .tile:not(.gone)");return t&&t!==drag.e&&t.lang!==drag.e.lang?t:null};
function dragEnd(ev){if(!drag||ev.pointerId!==drag.id)return;const d=drag,{e}=d;if(!d.g){drag=null;return}
  const drop=ev.type==="pointerup",at=drop&&d.a!=="tile"?dropAt(ev.clientX,ev.clientY):-1,to=drop&&d.a==="tile"&&pairAt(ev.clientX,ev.clientY);
  drag=null;d.g.remove();if(!app.contains(e))return;
  if(to){V.sel=null;tile(e.dataset.k);return tile(to.dataset.k)}
  if(drop&&d.a!=="tile"&&!V.ans){const i=+e.dataset.i;V.buf="";if(d.a==="bback"){const [x]=V.use.splice(i,1);if(at>=0)V.use.splice(at,0,x)}else if(at>=0)V.use.splice(at,0,i)}
  render()} // перерисовка заодно гасит нажатие, которое браузер пришлёт следом
addEventListener("pointerdown",ev=>{const e=ev.target.closest?.("[data-a=bput],[data-a=bback],.mgrid .tile");if(!e||e.disabled||e.matches(".gone")||ev.button!==0||drag&&ev.pointerId!==drag.id)return;drag?.g?.remove();drag={e,a:e.dataset.a,id:ev.pointerId,x:ev.clientX,y:ev.clientY}});
addEventListener("pointermove",ev=>{if(!drag||ev.pointerId!==drag.id)return;const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
  if(!drag.g){if(Math.hypot(dx,dy)<8)return;const r=drag.e.getBoundingClientRect(),g=drag.g=drag.e.cloneNode(true);g.classList.add("dragged");g.removeAttribute("data-a");g.setAttribute("aria-hidden","true");Object.assign(g.style,{left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});
    drag.e.closest(".slots,.tl,.mgrid").append(g);drag.e.classList.add("lift")}
  drag.g.style.translate=`${dx}px ${dy}px`;app.querySelectorAll(".drop,.droplast").forEach(x=>x.classList.remove("drop","droplast"));
  if(drag.a==="tile")return pairAt(ev.clientX,ev.clientY)?.classList.add("drop");
  const l=[...app.querySelectorAll("[data-a=bback]")].filter(b=>b!==drag.e),i=dropAt(ev.clientX,ev.clientY);if(i>=0)l[i]?l[i].classList.add("drop"):l.at(-1)?.classList.add("droplast")});
addEventListener("pointerup",dragEnd);addEventListener("pointercancel",dragEnd);addEventListener("dragstart",ev=>{if(drag)ev.preventDefault()});
function fit(){document.querySelectorAll(".fit").forEach(e=>{const s=e.firstElementChild,W=e.clientWidth;if(!s||!W)return;s.style.fontSize="100px";const w=s.getBoundingClientRect().width;if((W-2)/w<.18){s.style.fontSize="";e.classList.replace("fit","long");return}s.style.fontSize=Math.max(18,Math.min(PC.matches?+e.dataset.max:document.body.classList.contains("kb")?30:64,innerHeight*.13,(W-2)/w*100))+"px"})}
// вопрос карточки в выбранном направлении, длинное слово ужимается по ширине
const ask1=c=>giant(Q(c),56,DB.prefs.dir==="td"?"de":"ru");
// звук и рядом черепаха: то же слово медленно
const snd=t=>`<div class="snd"><button class="ib slow" data-a="say" data-s="1" data-t="${esc(t)}" aria-label="Произнести медленно" title="Медленно">${NI.slow}</button><button class="ib" data-a="say" data-s="0" data-t="${esc(t)}" aria-label="Произнести" title="Послушать">${NI.say}</button></div>`;
// вопрос: сцена в цвете игры, слово на белой карточке
const scene=(t,st,lab,plate,out="")=>`<div class="qhead g-${t}"><div class="ask">${mood(st)}<div class="lab">${lab}</div></div>${plate?`<div class="plate">${plate}</div>`:""}${out}</div>`;
// итог занятия и заставка перед ним, одинаковые везде
const total=(ok,h,big,sub="")=>`<div class="sumc">${mood(ok?"ok":"")}<h1>${h}</h1>${big?`<div class="sum">${big}</div>`:""}${sub?`<p>${sub}</p>`:""}</div>`;
const intro=(h,sub,img)=>`<section class="today seth"><div><h1 class="n">${h}</h1><p class="meta">${sub}</p></div><img src="/img/${img}.webp" alt="" width="480" height="360"></section>`;
const got=n=>`<span class="chip got">${NI.aw}${n}</span>`;
const giant=(t,max=88,lang="de")=>{const x=String(t),h=lang==="de"?dw(x):esc(x);return x.length>16&&/\s/.test(x)?`<div class="gt long" lang="${lang}">${h}</div>`:`<div class="gt fit" data-max="${max}" lang="${lang}"><span>${h}</span></div>`};
addEventListener("resize",fit);document.fonts?.ready.then(fit);document.fonts?.addEventListener?.("loadingdone",fit);

// ================= HOME =================
// залитые цветные иконки разделов, цвет задаёт .t-* в main.css
const NI=Object.fromEntries(Object.entries({
 home:'<path d="M12 2a7 7 0 0 0-4.4 12.4c.7.6 1.1 1.3 1.2 2.1h6.4c.1-.8.5-1.5 1.2-2.1A7 7 0 0 0 12 2z"/><rect x="8.8" y="18" width="6.4" height="4" rx="2" opacity=".55"/>',
 games:'<path d="M14.2 2.3 4.6 12.6c-.6.7-.1 1.7.8 1.7h4.9l-1.6 6.6c-.3 1.1 1 1.8 1.8 1l9.2-10.4c.6-.7.1-1.7-.8-1.7h-4.6l1.7-6.5c.3-1.1-1-1.8-1.8-1z"/>',
 sets:'<rect x="9" y="2.5" width="12" height="15" rx="3.2" opacity=".5"/><rect x="3" y="6.5" width="12" height="15" rx="3.2"/>',
 aw:'<path d="M10.7 2.9 8.4 7.6l-5.2.8c-1.2.2-1.7 1.6-.8 2.5l3.8 3.7-.9 5.2c-.2 1.2 1 2 2.1 1.5l4.6-2.5 4.6 2.5c1.1.5 2.3-.3 2.1-1.5l-.9-5.2 3.8-3.7c.9-.9.4-2.3-.8-2.5l-5.2-.8-2.3-4.7c-.5-1.1-2.1-1.1-2.6 0z"/>',
 moon:'<path d="M20.6 14.6A9 9 0 0 1 9.4 3.4c.3-.9-.6-1.700-1.400-1.300a10.500 10.500 0 1 0 13.900 13.900c.4-.8-.4-1.700-1.300-1.400z"/>',
 sun:'<circle cx="12" cy="12" r="5"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/>',
 say:'<path d="M11.300 4.300 7 8H4.500A1.500 1.500 0 0 0 3 9.500v5A1.500 1.500 0 0 0 4.500 16H7l4.300 3.700c.7.500 1.700 0 1.700-.8V5.100c0-.8-1-1.300-1.700-.8z"/><path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
 mute:'<path d="M11.300 4.300 7 8H4.500A1.500 1.500 0 0 0 3 9.500v5A1.500 1.500 0 0 0 4.500 16H7l4.300 3.700c.7.500 1.700 0 1.700-.8V5.100c0-.8-1-1.300-1.700-.8z" opacity=".5"/><path d="m16.500 9.500 5 5M21.500 9.500l-5 5" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
 cat:'<rect x="3" y="3" width="5.500" height="18" rx="1.800"/><rect x="9.500" y="6" width="5" height="15" rx="1.800" opacity=".55"/><rect x="16" y="4" width="5" height="17" rx="1.800" transform="rotate(-9 18.500 12.500)"/>',
 user:'<circle cx="12" cy="7.500" r="4.500"/><path d="M12 13.500c-4.700 0-8.500 2.900-8.500 6.500 0 1.100.9 2 2 2h13c1.100 0 2-.9 2-2 0-3.600-3.800-6.500-8.500-6.500z"/>',
 rules:'<path d="M4 4.500A2.500 2.500 0 0 1 6.500 2H11v18H6.500A2.500 2.500 0 0 0 4 22z"/><path d="M20 4.500A2.500 2.500 0 0 0 17.500 2H13v18h4.500A2.500 2.500 0 0 1 20 22z" opacity=".55"/>',
 level:'<rect x="3" y="14" width="5" height="7" rx="1.800" opacity=".55"/><rect x="9.500" y="9" width="5" height="12" rx="1.800" opacity=".75"/><rect x="16" y="3" width="5" height="18" rx="1.800"/>',
 slow:'<path d="M3 15a7.500 7.500 0 0 1 15 0z"/><path d="M18.300 15.500V12a2.200 2.200 0 1 1 4.400 0v.6c0 1.700-1.300 2.900-3 2.900z" opacity=".6"/><rect x="4.800" y="16" width="3.600" height="4" rx="1.600" opacity=".6"/><rect x="12.600" y="16" width="3.600" height="4" rx="1.600" opacity=".6"/>',
 fire:'<path d="M12.8 2.2c.5 3.6-1.3 5-2.9 6.9-.5-.8-.8-1.500-.9-2.500C6.300 8.800 4.800 11.500 4.800 14.300a7.200 7.200 0 0 0 14.400 0c0-5-3.500-7.600-6.400-12.100z"/>'
}).map(([k,v])=>[k,`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${v}</svg>`]));
const TABS=[["home","Сегодня"],["games","Игры"],["sets","Слова"],["aw","Награды"]];
const DARK=matchMedia("(prefers-color-scheme:dark)"),isDark=()=>DB.prefs.theme==="dark"||DB.prefs.theme==="auto"&&DARK.matches;
DARK.addEventListener("change",()=>{if(DB.prefs.theme==="auto"&&isTab(V.v))render()});
const quickBtns=c=>`<button class="${c}" data-a="mute" aria-label="${DB.prefs.mute?"Включить звук":"Выключить звук"}">${DB.prefs.mute?NI.mute:NI.say}</button><button class="${c} th" data-a="theme" data-v="${isDark()?"light":"dark"}" aria-label="${isDark()?"Светлая тема":"Тёмная тема"}">${isDark()?NI.sun:NI.moon}</button><button class="${c} uav" data-a="acc" aria-label="Профиль" ${V.v==="me"?'aria-current="page"':""}>${cloud.me?.login?`<b>${esc([...cloud.me.login][0].toUpperCase())}</b>`:NI.user}</button>`;
// остаток имени после логотипа: Ü сама первая буква
const WORD=`<svg viewBox="0 6 324 82" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"><path d="M0 80V54a13 14 0 0 1 26 0V80M26 54a13 14 0 0 1 26 0V80" transform="translate(6.5 0)"/><path d="M0 14V68a12 12 0 0 0 10 12" transform="translate(80.5 0)"/><path d="M36 60a18 20 0 1 1-36 0a18 20 0 1 1 36 0M36 41V80" transform="translate(111.5 0)"/><path d="M0 40V62a16 18 0 0 0 32 0V40" transform="translate(169.5 0)"/><path d="M8 20V65a14 15 0 0 0 14 15M-1 40H20" transform="translate(223.5 0)"/><path d="M0 42V80" transform="translate(266.5 0)"/><path d="M0 14V80M25 40L2 62M9 56L27 80" transform="translate(288.5 0)"/></g><circle cx="266.5" cy="20" r="8.5" fill="#e8637a"/></svg>`;
const tabbar=()=>`<div class="nav"><a class="brand" href="/" data-a="tab" data-to="home" aria-label="Umlautik, на главную"><img src="/logo.webp" alt="">${WORD}</a><nav aria-label="Разделы">${TABS.map(([v,n])=>`<button class="t-${v}" data-a="tab" data-to="${v}" ${V.v===v||v==="sets"&&["set","cat","shared"].includes(V.v)?'aria-current="page"':""}>${NI[v]}${n}</button>`).join("")}<button class="t-me mob" data-a="acc" ${V.v==="me"?'aria-current="page"':""}>${NI.user}Профиль</button></nav><div class="foot"><button class="stk${streak()?"":" zero"}" data-a="tab" data-to="aw" title="Дней подряд" aria-label="Дней подряд: ${streak()}">${NI.fire}${streak()}</button>${quickBtns("ib")}</div></div>`;
// подвал на всех страницах, где не идёт занятие
const footer=()=>`<footer class="ft"><div class="fin1"><div class="fta"><a class="ftl" href="/" data-a="tab" data-to="home" aria-label="Umlautik, на главную"><img src="/logo.webp" alt="">${WORD}</a><p>Немецкие слова с артиклями, озвучкой и играми. Пять минут в день, и до завтра.</p></div><nav aria-label="Подвал">${[...TABS,["cat","Готовые наборы"],["rules","Правила"],["level","Тест на уровень"],["me","Профиль"]].map(([v,n])=>`<a class="t-${v}" href="${PATHS[v]}" data-a="tab" data-to="${v}">${NI[v]||NI.user}${n}</a>`).join("")}</nav><div class="by"><p><span class="lks"><span>© ${new Date().getFullYear()} Umlautik</span><a class="lk" href="/developer" data-a="tab" data-to="dev">О разработчике</a><a class="lk" href="/support" data-a="tab" data-to="sup">Поддержать</a><a class="lk" href="/privacy" data-a="tab" data-to="priv">Конфиденциальность</a></span><a href="https://lazarov.ru/" target="_blank" rel="noopener">Дизайн и разработка <b>lazarov.ru<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500"/></svg></b></a></p><button class="up" data-a="up" aria-label="Наверх"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button></div></div><p class="bye" lang="de" aria-hidden="true">Bis morgen</p></footer>`;
const isTab=v=>TABS.some(t=>t[0]===v),calm=()=>isTab(V.v)||["set","cat","shared","me","dev","priv","sup","mist","rules"].includes(V.v)||V.v==="level"&&(!V.qs||!!V.end);
// страница «Слова»: наборы, а при поиске сами слова
let setsBody=()=>"";
const BOXES=["Новые","Пора","1 дн","3 дн","7 дн","14 дн","30 дн","60 дн"];
function home(){
  const all=allCards(),k=all.filter(c=>c.lv===2).length,hard=hardCards().length,last=DB.sets.find(s=>s.id===DB.last)||DB.sets[0];
  const bar=(t,x="")=>`<div class="top"><h1 class="tag t-${V.v}">${NI[V.v]||""}${t}</h1>${x}</div>`;
  // на обложке набора три его же слова, по возможности короткие
  const fan=cs=>{const f=cs.filter(c=>c.t.length<13);return(f.length>2?f:cs.slice().sort((a,b)=>a.t.length-b.t.length)).slice(0,3).map(c=>`<span>${dw(c.t)}</span>`).join("")};
  const setCard=s=>{const c=counts(s);return`<div class="card set" data-a="open" data-id="${s.id}"><div class="fan" lang="de" aria-hidden="true">${fan(s.cards)}</div>
   <div class="sf"><div><button class="open" data-a="open" data-id="${s.id}">${esc(s.title)}</button><span class="meta">${words(c.all)}${c.k?`, выучено ${c.k}`:""}</span></div><button class="ib play" style="--p:${c.k/(c.all||1)*100}%" data-a="game" data-g="train" data-id="${s.id}" data-from="sets" ${c.all?"":"disabled"} aria-label="Тренировать: ${esc(s.title)}">${I.play}</button></div></div>`};
  const bx=Array(8).fill(0);for(const c of all)bx[isNew(c)?0:isDue(c)?1:box(c)+1]++;const mx=Math.max(1,...bx);
  const boxes=()=>all.length&&!rookie()?`<div class="sec"><h2>Картотека</h2><span class="muted small">${k} выучено</span><p>Верный ответ переносит слово в следующий ящик, ошибка возвращает назад. Подпись показывает, через сколько дней слово вернётся</p></div>
  <div class="card boxes">${bx.map((x,i)=>`<div class="${i===1?"due":""} ${x?"":"z"}"><span class="st"><b>${x}</b>${x?`<i style="height:${Math.max(5,Math.round(x/mx*22)*5)}px"></i>`:""}</span>${BOXES[i]}</div>`).join("")}</div>`:"";
  setsBody=()=>norm(V.qs2||"")?termList(allCards()):DB.sets.length?`<div class="grid">${DB.sets.map(setCard).join("")}</div>${boxes()}`:`<section class="nosets"><div class="fan" lang="de" aria-hidden="true">${SEED[0].cards.slice(0,3).map(c=>`<span>${dw(c[1])}</span>`).join("")}</div><div><h2>Собери свою полку слов</h2><p>${plural(CATALOG.length,"готовая тема","готовые темы","готовых тем")} от A1 до B1 или твой собственный список</p><div class="btns"><button class="btn co big" data-a="cat">Выбрать готовые</button><button class="btn big" data-a="new">${I.plus}Создать свой</button><button class="btn big" data-a="import">${I.imp}Вставить список</button></div></div></section>`;
  const cont=last&&last.cards.length?`<div class="card cont"><div><small>Продолжить набор</small><b>${esc(last.title)}</b></div><button class="btn ghost" data-a="mode" data-m="cards" data-id="${last.id}">Карточки</button></div>`:"";
  if(V.v==="games")return bar("Игры")+(all.length?"":`<div class="card cont catb"><div><b>Сначала выбери слова</b><small>Игры откроются, как только появится первая тема</small></div><button class="btn co" data-a="cat">Выбрать темы</button></div>`)+missLine("catb")+`<div class="games">${gameBtns(all,"all","games")}</div><div class="sec"><h2>Грамматика</h2><p>10 коротких заданий на правило. Свои слова для этого не нужны</p></div><div class="rlist gram">${Object.entries(RULES).map(([k,r])=>{const b=DB.best["rule:"+k];return`<button class="rc rc-${k}" data-a="drill" data-r="${k}" data-from="games"><b>${r.name}</b><span>${b?`лучший результат ${b} из ${SIZE}`:r.sub}</span></button>`}).join("")}</div>${about("/games")}${tabbar()}`;
  if(V.v==="sets"){const n=f=>all.filter(c=>f==="st"?c.st:f==="k"?c.lv===2:c.lv!==2).length;
   return bar("Слова",`<button class="btn ghost imp" data-a="import" aria-label="Импорт">${I.imp}<span>Импорт</span></button><button class="btn co" data-a="new">${I.plus}Создать</button>`)+(all.length?`<input class="inp srch" type="search" data-a-input="srch" value="${esc(V.qs2||"")}" placeholder="Найти по-немецки или по-русски" aria-label="Найти слово">
   <div class="pills"><button data-a="open" data-id="all">Все <b>${all.length}</b></button><button data-a="smart" data-f="l">Учу <b>${n("l")}</b></button>${k?`<button data-a="smart" data-f="k">Выучено <b>${k}</b></button>`:""}${n("st")?`<button data-a="smart" data-f="st">Избранное <b>${n("st")}</b></button>`:""}${hard>=3?`<button data-a="open" data-id="hard">Трудные <b>${hard}</b></button>`:""}${missN()?`<button data-a="tab" data-to="mist">Ошибки <b>${missN()}</b></button>`:""}</div>
   <div class="card cont catb"><div><b>Готовые наборы</b><small>${plural(CATALOG.length,"тема","темы","тем")} от A1 до B1, с примерами и озвучкой</small></div><button class="btn ghost" data-a="cat">Выбрать</button></div>`:"")+`
   <div id="terms">${setsBody()}</div>${tabbar()}`}
  // сколько есть и сколько нужно; у остальных наград промежуточного счёта нет
  const fl=Math.max(0,...Object.entries(DB.best).filter(x=>x[0].startsWith("flash:")).map(x=>x[1])),now={w:k,d:streak(),c:DB.st.combo,f:fl,x:DB.xp},of=a=>{const m=a[0].match(/^([wdcfx])l?(\d+)$/);return m?[Math.min(now[m[1]],+m[2]),+m[2]]:[0,1]};
  const wait=AW.filter(a=>!DB.aw[a[0]]),ratio=a=>of(a)[0]/of(a)[1],nx=wait.find(a=>a[0]==="start")||wait.slice().sort((a,b)=>ratio(b)-ratio(a))[0];
  const bar2=(c,m,t="")=>`<div class="ap"><i style="width:${Math.min(100,c/m*100)}%"></i></div><span class="an">${c} из ${m}${t}</span>`;
  if(V.v==="aw"){const prog=a=>of(a)[1]>1?bar2(...of(a)):"",img=id=>`<img src="/img/aw/${id}.webp" alt="" width="720" height="540">`;
   return bar("Награды",AW.length>wait.length?`<span class="chip">${AW.length-wait.length} из ${AW.length}</span>`:"")+`<section class="today next">${nx?`<div><p>Ближайшая награда</p><p class="n">${nx[1]}</p><p>${nx[2]}</p>${prog(nx)}<button class="btn co big" data-a="game" data-g="${{art:"art",fl20:"flash"}[nx[0]]||"train"}" data-id="all" data-from="aw">Заниматься</button></div>${img(nx[0])}`:`<div><p class="n">Все награды твои</p><p>Уровень ${lvl()} и дальше без потолка</p></div>${img("x1000")}`}</section>
   <div class="aws">${AW.map(a=>{const d=DB.aw[a[0]];return`<div class="aw ${d?"on":""}">${img(a[0])}<div class="gl"><b>${a[1]}</b>${d?`<small class="ad">${I.ok}${new Date(d*864e5).toLocaleDateString("ru",{day:"numeric",month:"long",timeZone:"UTC"})}</small>`:`<small>${a[2]}</small>${prog(a)}`}</div></div>`}).join("")}</div>
   <div class="sec"><h2>Как это работает</h2></div><div class="whys">
  <details class="why"><summary>Как считаются очки</summary><ul><li>Чем труднее задание, тем больше: узнать слово 5, вставить в предложение 8, собрать из букв 10, написать самому 15.</li><li>Слово повторил вовремя: +5. Лишний повтор или подсказка: вдвое меньше.</li><li>Серия без ошибок умножает очки: с 3 подряд ×1,5, с 6 ×2, с 10 ×3.</li><li>Раунд от 8 слов без ошибок: +20.</li></ul></details>
  <details class="why"><summary>Почему слова так запоминаются</summary><ul>
   <li>Вспоминать полезнее, чем перечитывать. Поэтому здесь почти везде нужно ответить. <a href="https://scholars.duke.edu/publication/954654">Обзор Dunlosky</a></li>
   <li>Повторять лучше с перерывами. Верный ответ отодвигает слово на 1, 3, 7, 14, 30, 60 дней, ошибка возвращает его сразу. <a href="https://link.springer.com/10.1007/s10648-020-09572-8">Метаанализ</a></li>
   <li>Слово, сказанное вслух, запоминается лучше, чем прочитанное молча. <a href="https://journals.sagepub.com/doi/10.1177/0963721417691356">Эффект произнесения</a></li>
   <li>Слова из разных наборов идут вперемешку: похожие слова подряд легче спутать. <a href="https://escholarship.org/content/qt85r106kk/qt85r106kk.pdf">Исследование</a></li></ul></details></div>
  <p class="small foot">${cloud.me?"Прогресс сохраняется в твоём аккаунте.":"Прогресс хранится в этом браузере. Войди в аккаунт, и он появится на других устройствах."}</p>${tabbar()}`}
  // сегодня
  const p=trainPlan(all),plan=[...p.d,...p.n],n=plan.length,st=streak(),td=today(),gl=goal(),log=DB.log||{},t=day(),mon=t-(new Date().getDay()+6)%7;
  const top1=bar("Сегодня",quickBtns("ib")),nu=rookie();
  const keysHtml=cs=>cs.map(c=>`<button data-a="say" data-t="${esc(c.t)}" aria-label="Послушать: ${esc(c.t)}"><b lang="de">${dw(c.t)}</b><span>${esc(c.d)}</span>${I.say}</button>`).join("");
  const line=(lab,b,btn)=>`<div class="card cont"><div><small>${lab}</small><b>${b}</b></div>${btn}</div>`;
  const lvls=`<div class="steps">${LV.map(x=>stepTile(x,`${LEVELS[x]}, ${plural(CATALOG.filter(p=>p.level===x).length,"тема","темы","тем")}`,"cat")).join("")}</div>`;
  if(!all.length)return top1+`<section class="today day"><div><h1 class="n">${metaOf("/").h1}</h1><p class="sub">Три коротких вопроса, и сразу первое занятие</p><button class="btn big" data-a="start">Начать учить</button></div><div class="keys">${keysHtml(SEED[0].cards.slice(0,3).map(([,t,d])=>({t,d})))}</div></section><div class="sec"><h2>Твой уровень</h2></div>${lvls}${line("Не знаешь свой уровень?","Короткий тест на пару минут",`<button class="btn co" data-a="tab" data-to="level">Пройти</button>`)}${line("Есть свой список?","Вставь из Quizlet, Excel или заметок",`<button class="btn ghost" data-a="import">Импорт</button>`)}${about("/")}${tabbar()}`;
  const dp=dayPlan(),steps=stepsOf(dp),nxs=nextStep(),left=steps.filter(x=>!dp.done[x]).length,w=cardBy(dp.w),todo=[p.d.length&&`${p.d.length} повторить`,p.n.length&&`${p.n.length} ${p.n.length===1?"новое":"новых"}`].filter(Boolean).join(", ");
  const [ttl,sub,go1]=nu?["Первые "+words(n),"Покажу их, а потом сразу спрошу. Это пара минут","Начать"]:nxs==="train"?[p.extra?"Всё повторено":plural(n,"слово","слова","слов"),p.extra?`Можно закрепить ещё ${words(n)}`:todo,p.extra?"Закрепить":"Начать тренировку"]
    :nxs?[left===1?"Последний шаг":"Осталось "+plural(left,"шаг","шага","шагов"),`Дальше «${stepName(nxs)}»: ${GAMES[nxs].s}`,"Продолжить"]:["План выполнен",p.extra?"На сегодня всё, возвращайся завтра":`Если есть силы: ещё ${todo}`,"Ещё тренировка"];
  const step=(x,i)=>{const d=dp.done[x];return`<button class="game step g-${x} ${d?"done":""}" data-a="game" data-g="${x}" data-id="all" data-from="home" ${x===nxs?'aria-current="step"':""}><img src="/img/games/${x}.webp" alt="" width="720" height="540"><span class="gl"><b>${stepName(x)}</b><small>${d?"Сделано":x==="train"?(p.extra?"закрепить слова":todo):x===dp.weak?"тут больше ошибок":GAMES[x].s}</small></span><span class="stn">${d?I.ok:i+1}</span></button>`};
  // три слова дня крупно: сначала по одному на каждый артикль; нажатие произносит
  const pool=[...plan,...all].filter(c=>c.t.length<15),keys=[...new Set(["die","der","das"].map(a=>pool.find(c=>c.t.startsWith(a+" ")&&isNoun(c))).filter(Boolean).concat(pool))].slice(0,3);
  return top1+`<section class="today day"><div>${nu?`<p class="hi">Добро пожаловать в Umlautik</p>`:""}<p class="n">${ttl}</p><p class="sub">${sub}</p>
   <div class="path">${steps.map((x,i)=>`<button class="${dp.done[x]?"done":x===nxs?"now":""}" data-a="game" data-g="${x}" data-id="all" data-from="home" aria-label="Шаг ${i+1}: ${stepName(x)}${dp.done[x]?", сделано":""}">${dp.done[x]?I.ok:i+1}</button>`).join("")}</div>
   <button class="btn big" data-a="game" data-g="${nxs||"train"}" data-id="all" data-from="home">${go1}</button>${nu?"":td<gl?`<div class="gday">${bar2(td,gl,` очков за день, уровень ${lvl()}`)}</div>`:`<p class="gday met">${I.ok}Цель дня взята: ${plural(td,"очко","очка","очков")}, уровень ${lvl()}</p>`}</div>
   <div class="keys">${keysHtml(keys)}</div></section>
  <div class="sec"><h2>План на день</h2><span class="muted small">${steps.length-left} из ${steps.length}</span></div><div class="steps">${steps.map(step).join("")}</div>
  ${nu?`<div class="sec"><h2>Или выбери темы по уровню</h2></div>${lvls}${tabbar()}`:`<div class="trio"><div class="card wday"><small>Слово дня</small><button class="ib" data-a="say" data-t="${esc(w.t)}" aria-label="Произнести">${I.say}</button><p class="wd" lang="de">${dw(w.t)}</p>${V.wd?`<p>${esc(w.d)}</p>${note(w)}`:`<button class="btn ghost" data-a="wd">Показать перевод</button>`}</div>
   <div class="card"><small>Дней подряд</small><p class="wd">${st}</p><div class="week">${["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map((x,i)=>`<span class="${log[mon+i]?"on":""} ${mon+i===t?"now":""}"><i>${log[mon+i]?I.ok:""}</i>${x}</span>`).join("")}</div></div>
   ${nx?`<button class="card nxa" data-a="tab" data-to="aw"><small>Ближайшая награда</small><span class="wd">${nx[1]}</span><img src="/img/aw/${nx[0]}.webp" alt="" width="720" height="540">${of(nx)[1]>1?`<span class="nb">${bar2(...of(nx))}</span>`:`<span class="nb muted">${nx[2]}</span>`}</button>`:""}</div>
  ${missLine()||cont}${tabbar()}`}`}

const termList=list=>{const q=norm(V.qs2||""),l=q?list.filter(x=>norm(x.t+" "+x.d).includes(q)):list,n=V.n||30;
  return`<div class="terms">${l.slice(0,n).map(termRow).join("")||`<div class="empty">${q?"Такого слова нет.":"Тут пусто."}</div>`}</div>${l.length>n?`<button class="btn ghost big more" data-a="more">Показать ещё ${Math.min(30,l.length-n)}</button>`:""}`};
const pickList=()=>{const s=setOf(V.id),f=V.f||"all";return s.cards.filter(x=>f==="all"||(f==="st"?x.st:f==="k"?x.lv===2:x.lv!==2))};
// ================= SET =================
function setPage(){
  const s=setOf(V.id);
  const virt=!!VIRT[s.id],c=counts(s),f=V.f||"all";
  const list=s.cards.filter(x=>f==="all"||(f==="st"?x.st:f==="k"?x.lv===2:x.lv!==2));
  const m=(k,n,ic,sub)=>`<button class="mode" data-a="mode" data-m="${k}" data-id="${s.id}" ${s.cards.length?"":"disabled"} ><i>${I[ic]}</i><span>${n}<small>${sub}</small></span></button>`;
  return`${top("Слова","sets")}${virt?"":`<button class="ib" data-a="edit" data-id="${s.id}" aria-label="Редактировать набор">${I.edit}</button><button class="ib" data-a="share" aria-label="Поделиться набором">${I.share}</button><button class="ib" data-a="drop" data-id="${s.id}" aria-label="Убрать набор">${I.trash}</button>`}</div>
  ${head(s.id,s.title,`<button class="btn co big" data-a="game" data-g="train" data-id="${s.id}" data-from="set" ${s.cards.length?"":"disabled"}>Тренировка</button>`,
   `<span>${words(c.all)}</span>${c.k?`<span><span class="dot k"></span>${c.k} выучено</span>`:""}${c.l?`<span><span class="dot l"></span>${c.l} изучаю</span>`:""}`,c.k+c.l?bar3(s):"")}
  <div class="modes">${m("cards","Карточки","cards","листай")}${m("learn","Заучивание","learn","до результата")}${m("test","Тест","test","проверь себя")}${m("write","Письмо","write","пиши ответ")}</div><button class="mode moreg" data-a="mo" aria-expanded="${!!V.mo}"><i>${I.bolt}</i>Игры с этими словами${I.back}</button>${V.mo?`<div class="games">${gameBtns(s.cards,s.id,"set")}</div>`:""}
  ${virt?"":voiceOffer(s.cards)}<div class="sec"><h2>Слова набора</h2></div>
  <div class="find"><div class="tabs">${[["all","Все"],["l","Ещё учу"],["k","Выучено"],["st","Избранное"]].map(([k,n])=>`<button data-a="filt" data-f="${k}" aria-pressed="${f===k}">${n}</button>`).join("")}</div>
  ${s.cards.length>25?`<input class="inp srch" id="srch" type="search" data-a-input="srch" value="${esc(V.qs2||"")}" placeholder="Найти слово" aria-label="Найти слово">`:""}</div>
  <div id="terms">${termList(list)}</div>${tabbar()}`}

// ================= ГОТОВЫЕ НАБОРЫ И ССЫЛКИ =================
const mini=cs=>`<div class="terms peek">${cs.map(([t,d,n])=>`<div class="term"><b lang="de">${dw(t)}</b><span>${esc(d)}${n?note({t,d,n}):""}</span><div class="acts">${canSay(t)?`<button data-a="say" data-t="${esc(t)}" aria-label="Произнести">${I.say}</button>`:""}</div></div>`).join("")}</div>`;
const has=id=>DB.sets.some(s=>s.id===id);
const packRow=x=>`<div class="card pack">${cover(x.id)}<a class="open" href="${packUrl(x)}" data-a="pack" data-id="${x.id}"><b>${esc(x.title)}</b><small lang="de">${x.cards.slice(0,3).map(c=>esc(c[1].replace(/[.?!]$/,""))).join(", ")}…</small></a>${has(x.id)?`<button class="btn ghost" data-a="drop" data-id="${x.id}" aria-label="Убрать «${esc(x.title)}»">Убрать</button>`:`<button class="btn co" data-a="take" data-id="${x.id}" aria-label="Добавить «${esc(x.title)}»">${I.plus}${x.cards.length}</button>`}</div>`;
function catView(){const p=V.pack&&CATALOG.find(x=>x.id===V.pack);
  if(p)return`${top(p.level,"cat")}</div>${head(p.id,metaOf(packUrl(p))?.h1||p.title,has(p.id)?`<button class="btn co big" data-a="open" data-id="${p.id}">Открыть набор</button>`:`<button class="btn co big" data-a="take" data-id="${p.id}">Добавить себе</button>`,words(p.cards.length))}${mini(p.cards.map(c=>c.slice(1)))}${about(packUrl(p))}${tabbar()}`;
  const l=V.lvl,
    packs=l=>`<div class="packs">${CATALOG.filter(x=>x.level===l).map(packRow).join("")}</div>`;
  return`${top("Готовые наборы","sets")}</div><div class="shead cath"><h1>${metaOf(urlOf()).h1}</h1></div><div class="setg lvl">${Object.keys(LEVELS).map(x=>`<button data-a="lvl" data-v="${x}" aria-pressed="${l===x}">${x}<small>${LEVELS[x]}</small></button>`).join("")}</div>
   ${rookie()&&DB.sets.length?`<div class="card cont catb"><div><b>Выбрано: ${words(allCards().length)}</b><small>Можно взять ещё темы или начать</small></div><button class="btn co" data-a="game" data-g="train" data-id="all" data-from="home">Начать учить</button></div>`:""}${l?packs(l):Object.keys(LEVELS).map(x=>`<div class="sec"><h2>${x}: ${LEVELS[x]}</h2></div>${packs(x)}`).join("")}${about(urlOf())}${tabbar()}`}
// слово уже учишь в другом наборе: прогресс у него общий. Иначе первый же ответ на новую копию сбросил бы выученное.
// копии знают слово по-разному: начинаем с лучшей, остальные становятся как она
const known=c=>box(c)*10+c.lv,shareRep=()=>DB.sets.flatMap(s=>s.cards).filter(c=>!isNew(c)).sort((a,b)=>known(b)-known(a)).forEach(twins);
const take=id=>{const p=CATALOG.find(x=>x.id===id);if(!p||has(id))return;for(const c of p.cards)delete DB.seen[c[0]];DB.seen.own=1;DB.sets.unshift({id,title:p.title,cards:[],at:Date.now()});seed();shareRep();save();keep(want()).catch(()=>{})};
// чужой набор по ссылке
function sharedView(){const p=V.p,id="sh-"+V.s;return`${top("Набор по ссылке","sets")}</div>${!p?`<div class="empty">${V.err||"Открываю набор…"}</div>`
  :`${head(id,p.title,has(id)?`<button class="btn co big" data-a="open" data-id="${id}">Открыть набор</button>`:`<button class="btn co big" data-a="takes">Добавить себе</button>`,words(p.cards.length))}${mini(p.cards)}`}${tabbar()}`}
function openShared(s){go("shared",{s});api("share/"+encodeURIComponent(s)).then(p=>{if(V.s===s)V.p=p},e=>{if(V.s===s)V.err=e.status===404?"Такой ссылки больше нет. Попроси прислать новую.":"Не получилось открыть. Проверь интернет и обнови страницу."}).then(()=>{if(V.v==="shared"&&V.s===s)render()})}
const shareModal=()=>`<div class="ov" data-a="close"><div class="modal" role="dialog" aria-label="Поделиться"><h2>Ссылка на набор</h2><p class="muted">Любой, у кого она есть, увидит слова и добавит их себе. Твой прогресс не виден. Изменишь набор, нажми «Поделиться» ещё раз, и ссылка обновится.</p>
 <input class="inp" readonly id="shl" value="${esc(V.link)}" aria-label="Ссылка"><button class="btn co big" data-a="shcopy">${navigator.share?"Отправить":"Скопировать"}</button><button class="btn ghost danger" data-a="shoff">Закрыть доступ</button><button class="btn ghost" data-a="closeb">Готово</button></div></div>`;

// ================= FLASHCARDS =================
// «Избранные» включены, а в наборе их нет: не подменяем молча всем набором, а спрашиваем
const starred=s=>s.cards.filter(c=>!DB.prefs.starred||c.st);
function none(v,id){V={v,id,none:1};render()}
const noneView=()=>`${top({cards:"Карточки",learn:"Заучивание",write:"Письмо"}[V.v],"set")}</div><div class="fin">${total(0,"Избранных слов нет","","В этом наборе ни одно слово не отмечено звёздочкой")}<div class="btns"><button class="btn co big" data-a="allw">Учить все слова</button><button class="btn ghost big" data-a="nav" data-to="set">К набору</button></div></div>`;
function startCards(id,ids){const s=setOf(id);let pool=ids?s.cards.filter(c=>ids.includes(c.id)):starred(s);if(!pool.length)return none("cards",id);if(!ids)pool=cap(id,pool,20);
  V={v:"cards",id,order:(DB.prefs.shuffle?shuffle(pool):pool).map(c=>c.id),i:0,k:[],l:[],hist:[],flip:false};T.begin(V,"cards",id,"set",V.order.length);render()}
function cardsView(){
  const s=setOf(V.id),n=V.order.length;
  if(V.i>=n){const p=Math.round(V.k.length/n*100);
    return`${top("Карточки","set")}</div><div class="fin">${total(1,p===100?"Всё знаешь":"Так держать",p+"%",`Знаю ${V.k.length}, ещё учу ${V.l.length}`)}
    <div class="btns">${V.l.length?`<button class="btn co big" data-a="cardsAgain">Повторить ${plural(V.l.length,"карточку","карточки","карточек")}</button>`:""}
    <button class="btn big" data-a="mode" data-m="learn" data-id="${s.id}">Перейти в заучивание</button><button class="btn ghost big" data-a="mode" data-m="cards" data-id="${s.id}">Начать заново</button></div></div>`}
  const c=cardBy(V.order[V.i]);
  const tFirst=DB.prefs.dir==="td";
  return`${top(`${V.i+1} / ${n}`,"set")}<button class="ib" data-a="nav" data-to="set" aria-label="Закрыть">${I.x}</button></div>
  <div class="pbar"><i style="width:${V.i/n*100}%"></i></div>
  <div class="fc ${V.flip?"flip":""}" id="fc" tabindex="0" role="button" aria-label="Карточка, нажми чтобы перевернуть">
   <span class="stamp l" id="stl">Ещё учу</span><span class="stamp k" id="stk">Знаю</span>
   <div class="in"><div class="face"><span class="lab">${tFirst?"По-немецки":"По-русски"}</span>${tFirst?`<button class="say slow" data-a="say" data-s="1" data-t="${esc(c.t)}" aria-label="Произнести медленно" title="Медленно">${NI.slow}</button><button class="say" data-a="say" data-s="0" data-t="${esc(c.t)}" aria-label="Произнести">${NI.say}</button>`:""}<button class="star ${c.st?"on":""}" data-a="star" data-c="${c.id}" aria-label="Избранное">${c.st?I.star:I.starO}</button><div class="w${Q(c).length>14?" long":""}" lang="${DB.prefs.dir==="td"?"de":"ru"}">${qh(c)}</div><span class="tip">${PC.matches?"Пробел: перевернуть · ← ещё учу · → знаю":"Нажми, чтобы перевернуть · свайп влево или вправо"}</span></div>
   <div class="face b"><span class="lab">${tFirst?"По-русски":"По-немецки"}</span>${!tFirst?`<button class="say slow" data-a="say" data-s="1" data-t="${esc(c.t)}" aria-label="Произнести медленно" title="Медленно">${NI.slow}</button><button class="say" data-a="say" data-s="0" data-t="${esc(c.t)}" aria-label="Произнести">${NI.say}</button>`:""}<div class="w${A(c).length>14?" long":""}" lang="${DB.prefs.dir==="td"?"ru":"de"}">${ah(c)}</div>${note(c)}</div></div></div>
  <div class="fbtns"><button class="l" data-a="fc" data-k="0">${I.x}Ещё учу <em>${V.l.length}</em></button><button class="k" data-a="fc" data-k="1">${I.ok}Знаю <em>${V.k.length}</em></button></div>
  <div class="tools"><button data-a="fcUndo" ${V.hist.length?"":"disabled"}>${I.undo}Назад</button><button data-a="pref" data-p="shuffle" aria-pressed="${DB.prefs.shuffle}">${I.mix}Перемешать</button><button data-a="pref" data-p="starred" aria-pressed="${DB.prefs.starred}">${I.star}Избранные</button><button data-a="dir">${I.swap}${tFirst?"Нем → рус":"Рус → нем"}</button></div>`}
function fcAnswer(know){const s=setOf(V.id),c=cardBy(V.order[V.i]),m=L.mark(DB,c);
  if(know&&isDue(c))gain(2);else if(know)gain(1);sfx("tap");rep(c,know);if(know)c.lv=2;twins(c);V.hist.push({...L.done(DB,m),know});(know?V.k:V.l).push(c.id);V.i++;V.flip=false;T.answer(V,know);if(!VIRT[s.id])DB.last=s.id;save();if(V.i>=V.order.length)T.complete(V);render()}
function bindSwipe(){const el=$("#fc");if(!el)return;let x0=null,dx=0,id=null;const inn=el.querySelector(".in");
  el.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;x0=e.clientX;dx=0;id=e.pointerId;el.setPointerCapture(id);el.classList.add("drag")});
  el.addEventListener("pointermove",e=>{if(x0===null)return;dx=e.clientX-x0;inn.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)${V.flip?" rotateY(180deg)":""}`;$("#stk").style.opacity=Math.max(0,dx/100);$("#stl").style.opacity=Math.max(0,-dx/100)});
  const end=()=>{if(x0===null)return;el.classList.remove("drag");inn.style.transform="";$("#stk").style.opacity=0;$("#stl").style.opacity=0;const d=dx;x0=null;
    if(Math.abs(d)>90)fcAnswer(d>0);else if(Math.abs(d)<6){V.flip=!V.flip;el.classList.toggle("flip",V.flip)}};
  // браузер забрал жест под прокрутку: 50 это ни нажатие, ни свайп
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",()=>{dx=50;end()})}

// ================= LEARN =================
function startLearn(id,only){const s=setOf(id);const pool=only?only.map(cardBy).filter(Boolean):starred(s);if(!pool.length)return none("learn",id);const use=cap(id,pool,12);
  V={v:"learn",id,ids:use.map(c=>c.id),stage:Object.fromEntries(use.map(c=>[c.id,c.lv===2?1:0])),last:null,q:null,ans:null,streak:0};T.begin(V,"learn",id,"set",V.ids.length);nextLearn()}
function nextLearn(){const s=setOf(V.id);const active=shuffle(V.ids.filter(i=>V.stage[i]<2)).slice(0,7);
  if(!active.length){V.q=null;T.complete(V);render();return}
  let id=active.find(i=>i!==V.last)||active[0];V.last=id;const c=cardBy(id);
  const o=odd(s,c),type=V.stage[id]===0&&o.length?"mc":"wr";
  V.q={id,type,opts:type==="mc"?shuffle([c,...o]).map(x=>x.id):null};V.ans=null;render()}
const dirBtn=()=>`<div class="tools one"><button data-a="dir">${I.swap}${DB.prefs.dir==="td"?"Нем → рус":"Рус → нем"}</button></div>`;
const verdict=(a,c,yes,next,more="")=>`<div class="panel ${a.ok?"ok":"no"}" role="status"><div class="in"><h3><span class="pi">${a.ok?I.ok:I.x}</span>${a.ok?yes:"Мимо"}</h3><p class="pw">${ah(c)}</p>${!a.ok&&a.given?`<p class="giv">Твой ответ: «${esc(a.given)}»</p>`:""}</div>${note(c)||more?`<div class="nx">${note(c)}${more}</div>`:""}<button class="btn big" data-a="${next}" id="${next}">Дальше</button></div>`;
function learnView(){const s=setOf(V.id),tot=V.ids.length,done=V.ids.filter(i=>V.stage[i]>=2).length,half=V.ids.filter(i=>V.stage[i]===1).length;
  const head=`${top("Заучивание","set")}<span class="chip">${done} / ${tot}</span></div><div class="pbar"><i style="width:${(done+half/2)/tot*100}%"></i></div>`;
  if(!V.q)return head+`<div class="fin">${total(1,"Всё выучено","",words(tot)+" пройдено и с выбором, и письменно")}<div class="btns"><button class="btn co big" data-a="mode" data-m="test" data-id="${s.id}">Пройти тест</button><button class="btn ghost big" data-a="learnReset">Начать заново</button></div></div>`;
  const c=cardBy(V.q.id),a=V.ans;
  let body="";
  if(V.q.type==="mc")body=`<div class="opts ${a?"lans":""}">${V.q.opts.map((o,i)=>{const x=cardBy(o);const cls=a?(o===c.id?"ok":a.pick===o?"no":""):"";return`<button class="opt ${cls}" data-a="lmc" data-o="${o}" ${a?"disabled":""}><kbd>${i+1}</kbd>${esc(A(x))}</button>`}).join("")}</div>`;
  else body=`${a?"":`<form class="answer" data-a-submit="lwr"><input class="inp" id="lin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Твой ответ" aria-label="Твой ответ"><button class="btn co">Ответить</button></form><div class="tools one"><button data-a="lskip">Не знаю</button></div>`}`;
  const fb=a?verdict(a,c,["Отлично","Верно","Так держать","Супер"][c.id.charCodeAt(c.id.length-1)%4],"lnext",V.q.type==="wr"&&a.given?`<button class="btn" data-a="lover">Я ответил правильно</button>`:""):"";
  const w=`${DB.prefs.dir==="td"?snd(c.t):""}<div class="w">${ask1(c)}</div>`;
  return head+`<div class="qbox run ${a?"ans":""}">${scene(V.q.type==="mc"?"mc":"type",a?a.ok?"ok":"no":"",V.q.type==="mc"?"Выбери перевод":"Переведи",w)}${body}${a?"":dirBtn()}</div>${fb}`}
function learnAnswer(ok,info){const s=setOf(V.id),c=cardBy(V.q.id),m=L.mark(DB,c);if(ok)gain(V.q.type==="mc"?3:8);sfx(ok?"ok":"no");
  if(ok){V.stage[c.id]++;if(V.stage[c.id]>=2){rep(c,true);c.lv=2}else if(c.lv===0)c.lv=1}else{V.stage[c.id]=0;rep(c,false)}twins(c);noteWord(c,ok);
  T.answer(V,ok);V.ans={ok,m:L.done(DB,m),...info};if(!VIRT[s.id])DB.last=s.id;save();render();setTimeout(()=>$("#lnext")?.focus(),30)}

// ================= TEST =================
function testView(){const s=setOf(V.id);
  if(!V.qs){const o=V.o||(V.o={n:Math.min(10,s.cards.length),mc:true,tf:true,wr:true});
    const ns=[5,10,20,s.cards.length].filter((x,i,a)=>x<=s.cards.length&&a.indexOf(x)===i),tt=(k,g,n,sub)=>`<label class="sw g-${g}"><i><img src="/img/games/${g}.webp" alt="" width="480" height="360"></i><span><b>${n}</b><small>${sub}</small></span><input type="checkbox" role="switch" data-a-change="tt" data-k="${k}" ${o[k]?"checked":""}></label>`;
    return`${top("Тест","set")}</div>${intro("Проверь себя",esc(s.title),"sets/tasks")}
    <div class="setup"><div class="card tnum"><b>Сколько вопросов</b><div class="setg" style="--c:${ns.length}">${ns.map(x=>`<button data-a="tn" data-v="${x}" aria-pressed="${x===o.n}">${x}</button>`).join("")}</div></div>
    ${tt("mc","train","С выбором ответа","один из четырёх")}${tt("tf","flash","Верно или неверно","совпадает ли перевод")}${tt("wr","build","Написать самому","без подсказок")}
    <button class="btn co big" data-a="tstart">Начать тест</button></div>`}
  const res=V.done?V.qs.map((q,i)=>grade(q,V.ans[i])):null,score=res?res.filter(Boolean).length:0,p=res?Math.round(score/V.qs.length*100):0;
  return`${top("Тест","set")}<span class="chip" id="tcnt">${tcnt()}</span></div>
  ${V.done?`<div class="fin">${total(p>=60,p>=90?"Блестяще":p>=60?"Хороший результат":"Есть над чем поработать",p+"%",`Правильно ${score} из ${V.qs.length}`)}
    <div class="btns two"><button class="btn co big" data-a="tnew">Новый тест</button>${score<V.qs.length?`<button class="btn ghost big" data-a="tbad">Учить ошибки</button>`:""}</div></div>`:""}
  <div class="tests">${V.qs.map((q,i)=>{const c=cardBy(q.id),a=V.ans[i],r=res?.[i],dis=V.done?"disabled":"",x=q.t==="tf"&&cardBy(q.show),right=q.show===q.id?"true":"false";
    let h=`<div class="tq run ${V.done?r?"yes":"nope":""}">`+scene(q.t==="mc"?"mc":q.t==="tf"?"flash":"type",V.done?r?"ok":"no":"",`${i+1}. ${q.t==="mc"?"Выбери перевод":q.t==="tf"?"Это правильный перевод?":"Напиши перевод"}`,`${V.done&&DB.prefs.dir==="td"?snd(c.t):""}<div class="w">${ask1(c)}</div>${x?`<p class="newru">${esc(A(x))}</p>`:""}`);
    if(q.t==="mc")h+=`<div class="opts">${q.opts.map(o=>`<button class="opt ${V.done?o===c.id?"ok":a===o?"no":"":a===o?"pick":""}" data-a="tans" data-i="${i}" data-v="${o}" ${dis}>${esc(A(cardBy(o)))}</button>`).join("")}</div>`;
    if(x)h+=`<div class="tf">${["false","true"].map(v=>`<button class="opt ${V.done?v===right?"ok":a===v?"no":"":a===v?"pick":""}" data-a="tans" data-i="${i}" data-v="${v}" ${dis}>${v==="true"?I.ok+"Да":I.x+"Нет"}</button>`).join("")}</div>`;
    if(q.t==="wr")h+=`<input class="inp" data-a-input="twr" data-i="${i}" value="${esc(a||"")}" ${dis} autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Твой ответ" aria-label="Ответ на вопрос ${i+1}">`;
    if(V.done)h+=`<div class="res1"><span class="pi">${r?I.ok:I.x}</span><div><b>${r?"Верно":a?"Мимо":"Без ответа"}</b>${r?"":`<p>Правильно: <b>${ah(c)}</b></p>`}${note(c)}</div></div>`;return h+"</div>"}).join("")}</div>
  ${V.done?"":`<div class="tdock"><button class="btn co big" data-a="tcheck">Проверить ответы</button></div>`}`}
const tcnt=()=>V.done?plural(V.qs.length,"вопрос","вопроса","вопросов"):`${V.qs.filter((_,i)=>(V.ans[i]||"").trim()).length} из ${V.qs.length}`;
function grade(q,a){const s=setOf(V.id),c=cardBy(q.id);if(q.t==="mc")return a===q.id;if(q.t==="tf")return a===(q.show===q.id?"true":"false");return isRight(a||"",A(c))}
function makeTest(){V.ms=[];const s=setOf(V.id),o=V.o,types=["mc","tf","wr"].filter(t=>o[t]);if(!types.length)return toast("Выбери хотя бы один тип вопросов");if(!s.cards.length)return go("set",{id:V.id});
  V.qs=shuffle(s.cards).slice(0,o.n).map((c,i)=>{const x=odd(s,c);let t=types[i%types.length];if(!x.length)t="wr";
    if(t==="mc")return{t,id:c.id,opts:shuffle([c,...x]).map(x=>x.id)};
    if(t==="tf")return{t,id:c.id,show:Math.random()<.5?c.id:x[0].id};return{t,id:c.id}});
  V.qs=shuffle(V.qs);V.ans={};V.done=false;T.begin(V,"test",V.id,"set",V.qs.length);render();window.scrollTo(0,0)}

// ================= MATCH =================
let timer=null;
function startMatch(){const s=setOf(V.id);const cs=[];for(const c of shuffle(s.cards))if(cs.length<6&&!cs.some(x=>x.t===c.t||near(x,c)))cs.push(c);
  V.tiles=shuffle(cs.flatMap(c=>[{id:c.id,txt:c.t,k:c.id+"t"},{id:c.id,txt:c.d,k:c.id+"d"}]));V.gone={};V.sel=null;V.t0=Date.now();V.pen=0;V.end=null;T.begin(V,"match",V.id,V.from||"set",cs.length);render();tickMatch()}
function tickMatch(){clearInterval(timer);timer=setInterval(()=>{const e=$("#clock");if(!e||V.v!=="match"||V.end){clearInterval(timer);return}e.textContent=fmt(Date.now()-V.t0+V.pen)},100)}
const fmt=ms=>(ms/1000).toFixed(1)+" с";
function matchView(){const s=setOf(V.id),best=DB.best[s.id];
  if(!V.tiles)return`${top("Подбор",V.from||"set")}</div>${intro("Собери пары","Нажимай на слово и его перевод. За ошибку плюс секунда"+(best?`<br>Твой рекорд: <b>${fmt(best)}</b>`:""),"games/match")}<button class="btn co big" data-a="mstart" ${s.cards.length<2?"disabled":""}>Начать игру</button>`;
  if(V.end){const rec=!best||V.end<=best;return`${top("Подбор",V.from||"set")}</div><div class="fin">${total(1,rec?"Новый рекорд":"Готово",`<span class="big-time">${fmt(V.end)}</span>`,`+${V.got} очков${best&&!rec?`, рекорд ${fmt(best)}`:""}`)}<button class="btn co big" data-a="mstart">Играть ещё</button></div>`}
  const n=V.tiles.length/2,k=Object.keys(V.gone).length;
  return`${top("Подбор",V.from||"set")}<span class="chip">${k} из ${n}</span><span class="clock" id="clock">${fmt(Date.now()-V.t0+V.pen)}</span></div><div class="pbar"><i style="width:${k/n*100}%"></i></div>
  <div class="mgrid g-match">${V.tiles.map(t=>`<button class="tile ${t.k.endsWith("t")?"":"ru"} ${V.gone[t.id]?"gone":""} ${V.sel===t.k?"sel":""}" data-a="tile" data-k="${t.k}" lang="${t.k.endsWith("t")?"de":"ru"}">${t.k.endsWith("t")?dw(t.txt):esc(t.txt)}</button>`).join("")}</div>`}
function tile(k){const t=V.tiles.find(x=>x.k===k);if(!V.sel){V.sel=k;render();return}if(V.sel===k){V.sel=null;render();return}
  const a=V.tiles.find(x=>x.k===V.sel);
  if(a.id===t.id){V.gone[t.id]=1;V.sel=null;T.answer(V,true);if(Object.keys(V.gone).length*2===V.tiles.length){V.end=Date.now()-V.t0+V.pen;const s=setOf(V.id);if(!DB.best[s.id]||V.end<DB.best[s.id])DB.best[s.id]=V.end;V.got=gain(V.tiles.length*2);sfx("up");save();T.complete(V,!V.pen)}else sfx("ok");render()}
  else{sfx("no");V.pen+=1000;T.answer(V,false);const ks=[V.sel,k];V.sel=null;render();ks.forEach(x=>document.querySelector(`[data-k="${x}"]`)?.classList.add("bad"))}}

// ================= WRITE (spell) =================
function startWrite(id){const s=setOf(id);const p=starred(s);if(!p.length)return none("write",id);V={v:"write",id,order:shuffle(cap(id,p,15)).map(c=>c.id),i:0,ok:0,ans:null};T.begin(V,"write",id,"set",V.order.length);render()}
function writeView(){const s=setOf(V.id),n=V.order.length;
  if(V.i>=n){const p=Math.round(V.ok/n*100);return`${top("Письмо","set")}</div><div class="fin">${total(p>=60,"Раунд окончен",p+"%",`${V.ok} из ${n} без ошибок`)}<button class="btn co big" data-a="mode" data-m="write" data-id="${s.id}">Ещё раунд</button></div>`}
  const c=cardBy(V.order[V.i]),a=V.ans;
  return`${top(`${V.i+1} / ${n}`,"set")}<span class="chip">${V.ok} верно</span></div><div class="pbar"><i style="width:${V.i/n*100}%"></i></div>
  <div class="qbox run ${a?"ans":""}">${scene("type",a?a.ok?"ok":"no":"",`Напиши ${DB.prefs.dir==="td"?"перевод":"по-немецки"}`,`<div class="w">${ask1(c)}</div>`)}
  ${a?"":`<form class="answer" data-a-submit="wgo"><input class="inp" id="win" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ответ" aria-label="Ответ"><button class="btn co">Проверить</button></form><div class="tools"><button data-a="wskip">Показать ответ</button><button data-a="dir">${I.swap}${DB.prefs.dir==="td"?"Нем → рус":"Рус → нем"}</button></div>`}</div>${a?verdict(a,c,"Верно","wnext"):""}`}

// ================= EDITOR / IMPORT =================
const rowsOf=s=>s.cards.map(c=>({id:c.id,t:c.t,d:c.d,n:raw(c)}));
// was: каким набор был при открытии, по нему видно, что поменяла другая вкладка
function openEditor(id){const s=id&&setOf(id);
  V={v:"edit",id:id||null,title:s?s.title:"",was:s?rowsOf(s):null,rows:s?rowsOf(s):[1,2,3].map(()=>({id:uid(),t:"",d:"",n:""}))};render()}
// Импорт: вставил или выбрал файл, проверил, добавил. V.ed: редактор, из которого пришли
function openImport(ed){V={v:"import",txt:"",sep:"auto",rows:[],to:"new",title:"",skip:true,ed};render();window.scrollTo(0,0)}
function impCheck(){const key=c=>({t:norm(c.t),d:c.d}),have=(V.ed?V.ed.rows:DB.sets.flatMap(s=>s.cards)).map(key);
  const by=new Map();for(const k of have)by.has(k.t)?by.get(k.t).push(k):by.set(k.t,[k]);for(const x of V.rows){const k=key(x),l=by.get(k.t)||[];x.dup=!!k.t&&l.some(o=>sameWord(o,k));if(k.t&&x.d.trim())by.set(k.t,[...l,k])}
  V.good=V.rows.filter(x=>x.t.trim()&&x.d.trim()&&!(V.skip&&x.dup))}
const impParse=()=>{V.rows=parseWords(V.txt,V.sep)};
function impPrev(){impCheck();const no=V.rows.filter(x=>!x.t.trim()||!x.d.trim()).length,dup=V.rows.filter(x=>x.dup).length;
  if(!V.rows.length)return`<div class="imphelp"><b>Любой вид подойдёт</b><p>der Hund - собака</p><p>die Katze, -n = кошка</p><p>дом; das Haus</p><p>Разделитель, порядок языков и множественное число распознаются сами. Третий столбец таблицы станет пояснением</p></div>`;
  return`<div class="sec"><h2>Распознано: ${V.rows.length}</h2>${no?`<span class="chip warn">без пары: ${no}</span>`:""}${dup?`<label class="chip"><input type="checkbox" data-a-change="iskip" ${V.skip?"checked":""}>Пропустить повторы: ${dup}</label>`:""}</div>
  <div class="irows">${V.rows.map((x,i)=>`<div class="irow ${!x.t.trim()||!x.d.trim()?"warn":x.dup&&V.skip?"dup":""}"><input data-a-input="ir" data-i="${i}" data-k="t" value="${esc(x.t)}" lang="de" placeholder="Немецкий" aria-label="Слово ${i+1}"><input data-a-input="ir" data-i="${i}" data-k="d" value="${esc(x.d)}" placeholder="Перевод" aria-label="Перевод ${i+1}"><button data-a="idel" data-i="${i}" aria-label="Убрать строку ${i+1}">${I.x}</button>${x.n||x.dup?`<small>${[x.dup?"уже есть":"",esc(x.n)].filter(Boolean).join(" · ")}</small>`:""}</div>`).join("")}</div>`}
const impBtn=()=>V.good.length?`Добавить ${plural(V.good.length,"слово","слова","слов")}`:"Добавить";
function impFresh(){const p=$("#prev");if(p)p.innerHTML=impPrev();impFoot()}
function impFoot(){impCheck();const b=$("#iadd");if(b){b.textContent=impBtn();b.disabled=!V.good.length}}
function importView(){const prev=impPrev();return`<div class="sbar"><button class="ib" data-a="iback" aria-label="Назад">${I.back}</button><h2>Импорт слов</h2></div>
  <div class="impg"><section class="card drop"><h1>Вставь список слов</h1><p class="muted">Из Quizlet, Excel, заметок или учебника. Файл можно перетащить прямо сюда</p>
   <div class="ibtns">${navigator.clipboard?.readText?`<button class="btn co" data-a="ipaste">Вставить из буфера</button>`:""}<label class="btn ghost">${I.imp}Выбрать файл<input class="vh" type="file" accept=".txt,.csv,.tsv,text/plain,text/csv" data-a-change="ifile"></label></div>
   <textarea data-a-input="etxt" aria-label="Список слов" placeholder="der Hund - собака&#10;die Katze - кошка">${esc(V.txt)}</textarea>
   <details><summary>Распозналось неправильно?</summary><label>Что стоит между словом и переводом<select data-a-change="isep">${Object.entries(SEPS).map(([k,n])=>`<option value="${k}" ${V.sep===k?"selected":""}>${n}</option>`).join("")}</select></label><button class="btn ghost" data-a="iswap">${I.swap}Поменять столбцы местами</button></details></section>
  <section id="prev">${prev}</section></div>
  <div class="sticky ifoot">${V.ed?"":`<select data-a-change="ito" aria-label="Куда добавить"><option value="new">Новый набор</option>${DB.sets.map(s=>`<option value="${s.id}" ${V.to===s.id?"selected":""}>${esc(s.title)}</option>`).join("")}</select>${V.to==="new"?`<input class="inp" data-a-input="etitle" value="${esc(V.title)}" placeholder="Название набора" aria-label="Название набора">`:""}`}<button class="btn co big" id="iadd" data-a="iadd" ${V.good.length?"":"disabled"}>${impBtn()}</button></div>`}
async function readFile(f){if(!f)return;if(f.size>2e6)return toast("Файл больше 2 МБ, раздели его на части");
  const b=new Uint8Array(await f.arrayBuffer());if(b[0]===0x50&&b[1]===0x4b)return toast("Это файл Excel или Word. Скопируй столбцы и вставь сюда");let t;
  // Excel на Windows сохраняет CSV в UTF-16 или cp1251
  try{t=new TextDecoder(b[0]===0xff&&b[1]===0xfe?"utf-16le":"utf-8",{fatal:true}).decode(b)}catch(e){t=new TextDecoder("windows-1251").decode(b)}
  if(V.v!=="import")return;V.txt=t;V.title=V.title||f.name.replace(/\.[^.]+$/,"");impParse();render()}
function editView(){
  const r=(x,i)=>`<div class="erow"><span class="n">${i+1}</span><label>По-немецки<input data-a-input="er" data-i="${i}" data-k="t" value="${esc(x.t)}" lang="de" autocapitalize="off" aria-label="По-немецки ${i+1}"></label><label>Перевод<input data-a-input="er" data-i="${i}" data-k="d" value="${esc(x.d)}" aria-label="Перевод ${i+1}"></label><label class="en">Пояснение<input data-a-input="er" data-i="${i}" data-k="n" value="${esc((x.n||"").replace(/\n/g," | "))}" placeholder="Plural: die Hunde | Genitiv: des Hundes | Пример." aria-label="Пояснение ${i+1}"></label><button data-a="edel" data-i="${i}" aria-label="Удалить карточку ${i+1}">${I.trash}</button></div>`;
  return`${top(V.id?"Редактировать набор":"Новый набор",V.id?"set":"sets")}</div>
  <div class="ed"><input class="title" data-a-input="etitle" value="${esc(V.title)}" placeholder="Название набора" aria-label="Название набора">
  <button class="btn ghost" data-a="eimp">${I.imp}Вставить списком</button>
  ${V.rows.map(r).join("")}
  <button class="btn ghost big" data-a="erow">${I.plus}Добавить карточку</button>
  ${V.id?`<button class="btn ghost danger" data-a="edelset">Удалить набор</button>`:""}
  <div class="sticky"><button class="btn co big" data-a="esave">${V.id?"Сохранить":"Создать набор"}</button></div></div>`}
const wordModal=()=>`<div class="ov" data-a="close"><div class="modal" role="dialog" aria-label="Слово изменилось"><h2>${V.chg.length>1?"Слова изменились":"Слово изменилось"}</h2><ul class="chg" lang="de">${V.chg.slice(0,5).map(([a,b])=>`<li>${esc(a)} → <b>${esc(b)}</b></li>`).join("")}${V.chg.length>5?`<li>и ещё ${V.chg.length-5}</li>`:""}</ul><p class="muted">У ${V.chg.length>1?"этих карточек":"этой карточки"} уже есть прогресс. Если слово новое, его лучше учить с начала.</p>
 <button class="btn co big" data-a="esave" data-m="new">Новое слово, учить с начала</button><button class="btn ghost big" data-a="esave" data-m="fix">Исправил опечатку, прогресс оставить</button></div></div>`;
// how: что делать с прогрессом слов, которые заменили другими: "new" с начала, "fix" оставить
function saveEdit(how){let rows=V.rows.filter(r=>r.t.trim()&&r.d.trim()),nn=r=>{const n=(r.n||"").split(/\s*[|\n]\s*/).filter(Boolean).join("\n");return n===(NOTES[r.id]||"")?{}:{n}};if(!rows.length)return toast("Добавь хотя бы одну карточку");
  const half=V.rows.findIndex(r=>!r.t.trim()!==!r.d.trim());if(half>=0){app.querySelectorAll(".erow")[half]?.scrollIntoView({block:"center"});return toast(`Строка ${half+1}: заполни слово и перевод или удали её`)}
  const title=V.title.trim()||"Набор без названия";let s=V.id&&setOf(V.id);
  if(s){rows=L.rebase(V.was,rows,rowsOf(s));const old=Object.fromEntries(s.cards.map(c=>[c.id,c])),chg=rows.filter(r=>old[r.id]&&!isNew(old[r.id])&&norm(old[r.id].t)!==norm(r.t));
    if(chg.length&&!how){V.chg=chg.map(r=>[old[r.id].t,r.t.trim()]);V.modal="word";const y=scrollY;render();return scrollTo(0,y)}
    if(how==="new")for(const r of chg)old[r.id]={st:old[r.id].st,lv:0};
    s.title=title;s.cards=rows.map(r=>({...(old[r.id]||{lv:0,st:false}),n:undefined,id:r.id,t:r.t.trim(),d:r.d.trim(),...nn(r)}))}
  else{s={id:uid(),title,at:Date.now(),cards:rows.map(r=>({id:r.id,t:r.t.trim(),d:r.d.trim(),lv:0,st:false,...nn(r)}))};DB.sets.unshift(s)}
  const made=!V.id;if(!VIRT[s.id])DB.last=s.id;V.id=s.id;V.modal=0;V.was=rowsOf(s);V.rows=rowsOf(s);shareRep();
  // не записалось: остаёмся в редакторе со всем введённым
  if(!save()&&!ls.off){render();scrollTo(0,0);return toast("Не сохранилось")}if(made)T.event("set_create",{words_count:s.cards.length});toast(noStore&&!cloud.me?"Сохранено только до закрытия вкладки":"Сохранено");go("set",{id:s.id})}

// ================= SETTINGS =================
// голос для своих слов: слова сайта уже озвучены, для остальных движок качается по кнопке
const voiceBox=()=>`<div class="vbox" role="status">${voice.state==="on"?`<p class="muted">Скачан. Озвучивает любые новые слова.</p><button class="btn ghost" data-a="vdrop">Удалить голос</button>`
  :voice.state==="load"?`<p class="muted">${voice.pct<99?`Скачиваю голос: ${voice.pct}%`:"Готовлю голос…"}</p><div class="pbar"><i style="width:${voice.pct}%"></i></div>`
  :`<p class="muted">${voice.err?"Не получилось скачать. Проверь интернет и попробуй ещё раз.":voice.part?"Голос скачан не до конца. Докачаю только то, чего не хватает.":`Слова сайта уже озвучены. Чтобы твои слова звучали так же хорошо, скачай голос: один раз, около ${VOICE_MB} МБ, лучше по Wi-Fi.`}</p><button class="btn ghost" data-a="vget">${voice.part||voice.err?"Докачать голос":"Скачать голос"}</button>`}</div>`;
const phoneBox=()=>`<div class="rbox" role="status">${phone.app?"":`<h2>На телефон</h2><p class="muted">${phone.ask?"Сайт встанет иконкой на экран и будет открываться без интернета.":phone.ios?"В Safari нажми «Поделиться», потом «На экран Домой». Сайт встанет иконкой и будет открываться без интернета.":"Открой меню браузера и выбери «Установить» или «Добавить на главный экран»."}</p>${phone.ask?`<button class="btn ghost" data-a="inst">Установить</button>`:""}<hr>`}
 <h2>Напоминания</h2>${phone.ios&&!phone.app?`<p class="muted">На iPhone они работают после добавления сайта на экран Домой.</p>`:!phone.push?`<p class="muted">Этот браузер не умеет присылать уведомления${import.meta.dev?", а при разработке они выключены":""}.</p>`
 :!cloud.me?`<p class="muted">Напомню, когда пора повторить слова. Для этого нужно войти в аккаунт.</p><button class="btn ghost" data-a="acc">Войти</button>`
 :`<p class="muted">Приходят раз в день и только если ты ещё не занимался.</p><label class="hr">Когда<select data-a-change="remind" ${phone.busy?"disabled":""}><option value="-1">Не напоминать</option>${[...Array(24).keys()].filter(h=>h>6).map(h=>`<option value="${h}" ${phone.hour===h?"selected":""}>${h}:00</option>`).join("")}</select></label>${phone.busy?`<p class="muted">Включаю…</p>`:phone.err?`<p class="accerr">${phone.err}</p>`:""}`}</div>`;
const voiceOffer=cs=>voice.can&&voice.state!=="on"&&cs.some(c=>!hasClip(c.t))?`<div class="card voff" ${voice.known?"":"hidden"}><h2>Озвучка твоих слов</h2>${voiceBox()}</div>`:"";
let wasLoad=false;
onVoice(()=>{document.querySelectorAll(".voff").forEach(x=>{x.hidden=voice.state==="on"});document.querySelectorAll(".vbox").forEach(x=>{x.outerHTML=voiceBox()});if(voice.state==="on"&&wasLoad){T.event("voice_download");toast("Голос готов")};wasLoad=voice.state==="load"});
// ================= АККАУНТ =================
const accState=()=>`<p class="muted accs" role="status">${{sync:"Сохраняю…",ok:"Всё сохранено в аккаунте.",wait:"Есть изменения с другого устройства. Объединю их, когда закончишь занятие.",big:"Слов слишком много, в аккаунт не помещаются. Они остались в этом браузере, сохрани копию ниже.",err:"Нет связи. Сохраню, как только появится интернет."}[cloud.state]||""}</p>`;
// вход и регистрация: две страницы с одной формой
function loginView(){const reg=V.v==="signup";
  return`${top("")}</div><div class="auth"><svg class="mark" viewBox="0 0 96 120" aria-hidden="true"><circle cx="18" cy="15" r="15"/><circle cx="78" cy="15" r="15"/><path d="M18 52v20a30 30 0 0 0 60 0V52"/></svg><h1>${reg?"Новый аккаунт":"С возвращением"}</h1>
  <p class="muted">${reg?"Слова и прогресс из этого браузера сразу перейдут в аккаунт и появятся на всех твоих устройствах.":"Войди, и твои слова и прогресс откроются здесь."}</p>
  <form data-a-submit="login" class="accf"><label>Логин<input class="inp ym-disable-keys" name="login" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="64" required></label>
  <label>Пароль<input class="inp" name="password" type="password" autocomplete="${reg?"new-password":"current-password"}" ${reg?'minlength="8"':""} required></label>${reg?`<p class="muted small">Не меньше 8 символов. Запиши его или сохрани в браузере.</p>`:""}
  <p class="accerr" role="alert"></p><button class="btn co big">${reg?"Создать аккаунт":"Войти"}</button>${reg?"":`<p class="muted alt"><button type="button" data-a="authto" data-to="forgot">Не помню пароль</button></p>`}${reg?`<p class="muted small">Что хранится в аккаунте, написано в <a href="/privacy" data-a="tab" data-to="priv">политике конфиденциальности</a>.</p>`:""}</form>
  <p class="muted alt">${reg?"Уже есть аккаунт?":"Ещё нет аккаунта?"} <button data-a="authto" data-to="${reg?"login":"signup"}">${reg?"Войти":"Создать"}</button></p></div>`}
// ================= ТЕСТ НА УРОВЕНЬ =================
// до 18 слов: по шесть на уровень, дальше пускаем с четырьмя верными. На очки и повторения не влияет
const LV=Object.keys(LEVELS),LN=6,LOK=4,lvPool=l=>{const seen=new Set();return CATALOG.filter(p=>p.level===l&&!/^(seed-(dativ|aufgaben)|st-|gov-)/.test(p.id)).flatMap(p=>p.cards).filter(c=>!seen.has(c[1])&&seen.add(c[1]))};
const ruKey=s=>s.toLowerCase().split(/[,;(]/)[0].trim();
function lvAsk(l){const pool=lvPool(l);return shuffle(pool.slice()).slice(0,LN).map(c=>{const keys=new Set([ruKey(c[2])]),o=[c[2]];for(const x of shuffle(pool.slice())){if(o.length===4)break;const k=ruKey(x[2]);if(!keys.has(k)&&/^(der|die|das) /.test(x[1])===/^(der|die|das) /.test(c[1])){keys.add(k);o.push(x[2])}}return{l,c,o:shuffle(o)}})}
const lvRight=l=>V.res.filter(r=>r.l===l&&r.ok).length;
function lvPick(o){if(V.pick!=null)return;const q=V.qs[V.i],ok=o===q.c[2];V.pick=o;V.res.push({l:q.l,ok,c:q.c});sfx(ok?"ok":"no");render();
  const at=V;setTimeout(()=>{if(V===at)lvNext()},ok?600:1500)}
function lvNext(){if(V.pick==null)return;V.pick=null;V.i++;if(V.i===V.qs.length){const l=V.qs.at(-1).l,nx=LV[LV.indexOf(l)+1];if(nx&&lvRight(l)>=LOK)V.qs.push(...lvAsk(nx));else{V.end=1;const n=V.res.filter(r=>r.ok).length;T.levelTest(LV[LV.filter(l=>lvRight(l)>=LOK).length-1],n,V.res.length-n);sfx("up")}}render();if(V.end)scrollTo(0,0)}
function levelView(){
  if(!V.qs)return`${top("")}</div><section class="today lvh"><div><h1 class="n">Тест на уровень немецкого</h1><p class="sub">До 18 слов, пара минут. Узнаешь свой уровень и какие темы брать</p><button class="btn big" data-a="lvgo">Начать тест</button></div><div class="lvl3" aria-hidden="true">${LV.map(l=>`<span>${l}</span>`).join("")}</div></section>${about("/level")}${tabbar()}`;
  if(!V.end){const q=V.qs[V.i],p=V.pick,r=q.c[2];return`${top("Тест на уровень","level")}<span class="chip">${V.i+1}</span></div><div class="pbar"><i style="width:${V.i/(LN*LV.length)*100}%"></i></div>
   <div class="qbox run ${p!=null?"ans":""}">${scene("mc",p!=null?p===r?"ok":"no":"","Выбери перевод",`${snd(q.c[1])}<div class="w fit" data-max="88" lang="de"><span>${dw(q.c[1])}</span></div>`)}
   <div class="opts ${p!=null?"lans":""}">${q.o.map((o,i)=>`<button class="opt ${p!=null?o===r?"ok":o===p?"no":"":""}" data-a="lvp" data-o="${esc(o)}" ${p!=null?"disabled":""}><kbd>${i+1}</kbd>${esc(o)}</button>`).join("")}</div>${p!=null?"":`<div class="tools one"><button data-a="lvp" data-o="">Не знаю</button></div>`}</div>`}
  const got=LV.filter(l=>lvRight(l)>=LOK).length,nx=LV[Math.min(got,2)],miss=V.res.filter(r=>!r.ok).map(r=>r.c),packs=CATALOG.filter(p=>p.level===nx&&!has(p.id)&&!/^seed-/.test(p.id)).slice(0,4);
  return`${top("Тест на уровень","home")}</div><section class="today lvh"><div><p class="sub">По словарному запасу</p><h1 class="n">${got?"Примерно "+LV[got-1]:"Самое начало"}</h1><p class="sub">${["Первые слова A1 как раз для тебя","Основу ты знаешь, можно брать темы A2","Уверенно! Впереди темы B1","Все три уровня пройдены. Осталось добрать темы B1"][got]}</p><div class="btns">${DB.sets.length?"":`<button class="btn big" data-a="lvst" data-v="${nx}">Выбрать темы ${nx}</button>`}<button class="btn big${DB.sets.length?"":" ghost"}" data-a="lvshare">Поделиться</button><button class="btn big ghost" data-a="lvgo">Ещё раз</button></div></div>
   <div class="lvb">${LV.map(l=>{const n=V.res.some(r=>r.l===l),k=lvRight(l);return`<div class="${n?"":"z"}"><b>${l}</b><span class="lvd">${Array.from({length:LN},(_,i)=>`<i class="${i<k?"on":""}"></i>`).join("")}</span><small>${n?`${k} из ${LN}`:"не дошли"}</small></div>`}).join("")}</div></section>
   ${packs.length?`<div class="sec"><h2>Начни с этих тем</h2></div><div class="packs">${packs.map(packRow).join("")}</div>`:""}<div class="hl lvm"><a href="/catalog/${nx.toLowerCase()}" data-a="cat" data-v="${nx}">Все темы ${nx}</a></div>
   ${miss.length?`<div class="sec"><h2>Эти слова пока не знакомы</h2></div>${mini(miss.map(c=>c.slice(1)))}`:""}${tabbar()}`}

// ================= ВХОД И СМЕНА ПАРОЛЯ ПО ПОЧТЕ =================
let shownMe=0,acct=null; // {mail: письма работают, email: привязанная почта, wait: ждёт подтверждения}
const loadAcct=()=>{const uid=cloud.me?.id;api("account").then(a=>{if(cloud.me?.id!==uid)return;acct=a;const b=$("#mailbox");if(b)b.innerHTML=mailBox()},()=>{})};
const field=(name,label,type,x="")=>`<label>${label}<input class="inp ym-disable-keys" name="${name}" type="${type}" ${x} required></label>`,formEnd=t=>`<p class="accerr" role="alert"></p><button class="btn co">${t}</button>`;
// строка, которая раскрывается: то же, что вопросы на главной
const pd=(h,sub,x,c="",open)=>`<details class="why ${c}" ${open?"open":""}><summary><span>${h}${sub?`<small>${sub}</small>`:""}</span></summary><div class="pdb">${x}</div></details>`;
const mailBox=()=>!acct?.mail?"":pd("Почта для восстановления",acct.email?esc(acct.email):acct.wait?"ждёт подтверждения":"не добавлена",acct.email&&!V.chm?`<p class="muted">Если забудешь пароль, пришлём сюда ссылку.</p><button class="btn ghost" data-a="chmail">Сменить почту</button>`
  :`<p class="muted">${acct.wait?`Письмо ушло на ${esc(acct.wait)}. Открой его и нажми на ссылку. Не пришло? Проверь «Спам» или отправь ещё раз.`:"Добавь почту, чтобы вернуть доступ, если забудешь пароль."}</p><form class="accf" data-a-submit="mail">${field("email","Почта","email",'autocomplete="email" maxlength="254"')}${field("password","Пароль от аккаунта","password",'autocomplete="current-password"')}${formEnd("Отправить письмо")}</form>`,"",V.chm||acct.wait);
const linkOf=()=>location.hash.match(/^#(mail|pass)\.([\w-]+)$/)||[];
const card1=(h,p,x)=>`${top("")}</div><div class="auth"><h1>${h}</h1><p class="muted">${p}</p>${x}</div>`;
const forgotView=()=>V.sent?card1("Проверь почту","Если к аккаунту привязана почта, письмо со ссылкой уже в пути. Ссылка работает час. Загляни и в «Спам».",`<button class="btn ghost big" data-a="authto" data-to="login">Вернуться ко входу</button>`)
  :V.off?card1("Напиши мне","Письма с сайта пока не отправляются. Напиши в Телеграм и укажи логин, помогу вернуть доступ.",`<a class="btn co big" href="${TG}" target="_blank" rel="noopener">Открыть Телеграм</a>`)
  :card1("Новый пароль","Укажи логин или почту из профиля. Пришлём ссылку, по ней придумаешь новый пароль.",`<form class="accf" data-a-submit="forgot">${field("login","Логин или почта","text",'autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254"')}<p class="accerr" role="alert"></p><button class="btn co big">Получить ссылку</button></form><p class="muted alt">Почту не добавлял? <a href="${TG}" target="_blank" rel="noopener">Напиши мне</a></p>`);
const resetView=()=>{const k=linkOf()[1];return k==="pass"?card1("Придумай новый пароль","Не меньше 8 символов. На остальных устройствах придётся войти заново.",`<form class="accf" data-a-submit="reset">${field("fresh","Новый пароль","password",'minlength="8" maxlength="200" autocomplete="new-password"')}<p class="accerr" role="alert"></p><button class="btn co big">Сохранить и войти</button></form>`)
  :k==="mail"?card1("Подтверди почту","По ней можно будет восстановить пароль.",`<form class="accf" data-a-submit="confirm"><p class="accerr" role="alert"></p><button class="btn co big">Подтвердить</button></form>`)
  :card1("Ссылка не открылась","Скопируй её из письма целиком или запроси новую.",`<button class="btn co big" data-a="authto" data-to="forgot">Запросить новую</button>`)};
// ================= ПРОФИЛЬ И НАСТРОЙКИ =================
const sec=(h,x)=>`<section class="card psec"><h2>${h}</h2>${x}</section>`;
// последние 8 недель по дням: чем больше ответов, тем ярче
function heat(){const log=DB.log||{},t=day(),wd=(new Date().getDay()+6)%7,from=t-wd-49,n=x=>x>=60?4:x>=30?3:x>=10?2:x?1:0;let sum=0,days=0;
  const cells=Array.from({length:50+wd},(_,i)=>{const d=from+i,x=log[d]||0;if(x){sum+=x;days++}return`<i class="h${n(x)}" title="${new Date(d*864e5).toLocaleDateString("ru",{day:"numeric",month:"long",timeZone:"UTC"})}: ${plural(x,"ответ","ответа","ответов")}"></i>`}).join("");
  return`<div class="heat" role="img" aria-label="Занимался ${plural(days,"день","дня","дней")} за 8 недель">${cells}</div><p class="muted">${days?`За 8 недель: ${plural(days,"день","дня","дней")} занятий, ${plural(sum,"ответ","ответа","ответов")}`:"Здесь появятся дни, когда ты занимался"}</p>`}
function meView(){const all=allCards(),k=all.filter(c=>c.lv===2).length,me=cloud.me,
  got=AW.filter(a=>DB.aw[a[0]]).sort((a,b)=>DB.aw[b[0]]-DB.aw[a[0]]),weak=DAILY.filter(g=>missed(g)>0&&GAMES[g].ok(all).length>=GAMES[g].min).sort((a,b)=>missed(b)-missed(a))[0];
  const xp=DB.xp||0,L=lvl(),a=NEED(L),b=NEED(L+1),set=(v,t,on,act)=>`<button data-a="${act}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  const hero=`<section class="pfh mehead"><div class="pfn"><span class="ava" aria-hidden="true">${me?esc([...me.login][0].toUpperCase()):NI.user}</span><div><h1${me?` class="ym-hide-content"`:""}>${me?esc(me.login):"Гость"}</h1>${me?accState():`<p>Слова хранятся только в этом браузере</p>`}</div></div>
   ${me?"":`<div class="meb"><button class="btn" data-a="authto" data-to="signup">Создать аккаунт</button><button class="btn ghost" data-a="authto" data-to="login">Войти</button></div>`}
   ${rookie()?`<div class="pfl"><p>Здесь появятся выученные слова, дни подряд и награды. Всё начнётся с первой тренировки.</p><button class="btn co" data-a="game" data-g="train" data-id="all" data-from="home">Начать</button></div>`
   :`<div class="pfl"><p><b>Уровень ${L}</b><span>ещё ${plural(b-xp,"очко","очка","очков")} до следующего</span></p><div class="pfb"><i style="width:${Math.max(4,(xp-a)/(b-a)*100)}%"></i></div></div>
   <div class="pfs">${[["fire",streak(),plural(streak(),"день","дня","дней").replace(/^\d+ /,"")+" подряд"],["sets",k,`выучено из ${all.length}`],["home",xp,"очков"],["aw",got.length,`наград из ${AW.length}`]].map(([ic,n,t])=>`<div class="s-${ic}">${NI[ic]}<b>${n}</b><span>${t}</span></div>`).join("")}</div>`}</section>`;
  return`${top("Профиль")}</div>${hero}
  ${rookie()?"":`<div class="pgrid">${sec("Активность",heat())}
  ${sec("Награды",`<div class="mya">${[...got,...AW.filter(a=>!DB.aw[a[0]])].slice(0,8).map(a=>`<img class="${DB.aw[a[0]]?"":"no"}" src="/img/aw/${a[0]}.webp" alt="${esc(a[1])}${DB.aw[a[0]]?"":", ещё не получена"}" title="${esc(a[1])}" width="96" height="72">`).join("")}</div><button class="btn ghost" data-a="tab" data-to="aw">Все награды</button>`)}</div>
  ${weak?`<div class="card cont"><div><small>Стоит подтянуть, ${Math.round(missed(weak)*100)}% ответов мимо</small><b>${GAMES[weak].n}</b></div><button class="btn co" data-a="game" data-g="${weak}" data-id="all" data-from="home">Играть</button></div>`:""}`}
  <div class="sec"><h2>Настройки</h2></div><div class="card pset">
   <div><b>Цель на день</b><span class="muted">сегодня ${today()} из ${goal()} очков</span><div class="setg">${[100,200,400].map(x=>set(x,x,goal()===x,"goal")).join("")}</div></div>
   <div><b>Тема</b><span class="muted">как выглядит сайт</span><div class="setg">${[["light","Светлая"],["dark","Тёмная"],["auto","Системная"]].map(([v,n])=>set(v,n,(DB.prefs.theme||"light")===v,"theme")).join("")}</div></div>
   <div><b>Звук</b><span class="muted">озвучка слов и сигналы</span><div class="setg two">${[["Включён",!DB.prefs.mute],["Выключен",!!DB.prefs.mute]].map(([n,on])=>`<button data-a="${on?"":"mute"}" aria-pressed="${on}">${n}</button>`).join("")}</div></div></div>
  <div class="whys faq pmore">${pd("На телефон и напоминания","",phoneBox())}${voice.can?pd("Голос для своих слов","",voiceBox()):""}</div>
  <div class="sec"><h2>${me?"Аккаунт и данные":"Данные"}</h2></div><div class="whys faq pmore">
  ${me?`<div id="mailbox" class="ym-hide-content">${mailBox()}</div>${pd("Сменить пароль","",`<form class="accf" data-a-submit="pass"><input type="hidden" autocomplete="username" value="${esc(me.login)}"><label>Нынешний пароль<input class="inp" type="password" name="old" autocomplete="current-password" required></label><label>Новый пароль<input class="inp" type="password" name="fresh" minlength="8" autocomplete="new-password" required></label><p class="accerr" role="alert"></p><button class="btn co">Сменить пароль</button></form>`)}`:""}
  ${pd("Резервная копия","",`<p class="muted">${me?"Слова и прогресс и так сохраняются в аккаунте. Копия пригодится, если захочешь вернуться назад.":"Сохрани копию, чтобы не потерять слова, или войди в аккаунт."}</p><button class="btn co" data-a="copy">Скопировать копию</button><label class="pre">Восстановить из копии<textarea id="rs" class="inp" placeholder="Вставь сюда скопированную копию"></textarea></label><button class="btn ghost" data-a="restore">Восстановить</button>`)}
  ${pd("Сбросить прогресс","",`<p class="muted">Очки, награды и повторения начнутся с нуля. Сами слова останутся.</p><button class="btn ghost danger" data-a="resetp">Сбросить прогресс, очки и награды</button>`)}
  ${me?pd("Удалить аккаунт","",`<p class="muted">Логин, слова и прогресс сотрутся на сервере и в этом браузере. Вернуть их будет нельзя, поэтому сначала скопируй резервную копию.</p><form class="accf" data-a-submit="delacc">${field("password","Пароль","password",'autocomplete="current-password"')}<p class="accerr" role="alert"></p><button class="btn ghost danger">Удалить навсегда</button></form>`,"delacc"):""}</div>
  ${me?`<div class="mout"><button class="btn ghost big" data-a="logout">Выйти из аккаунта</button></div>`:""}<div class="card cont supc"><div><small>Сайт бесплатный и без рекламы</small><b>Помоги ему расти</b></div><button class="btn ghost" data-a="tab" data-to="sup">Поддержать</button></div>${tabbar()}`}

// ================= МОИ ОШИБКИ =================
const errs=n=>plural(n,"ошибка","ошибки","ошибок"),missN=()=>missWords().length+missTasks().length;
const missLine=(cl="")=>{const n=missN();return n?`<div class="card cont ${cl}"><div><small>Мои ошибки</small><b>${plural(n,"ошибка ждёт","ошибки ждут","ошибок ждут")} разбора</b></div><button class="btn ghost" data-a="tab" data-to="mist">Разобрать</button></div>`:""};
const missGo=(w,cl="big")=>w?`<button class="btn go ${cl}" data-a="game" data-g="mistakes" data-id="mistakes" data-from="mist">`:`<button class="btn go ${cl}" data-a="drill" data-r="mistakes" data-from="mist">`;
// после раунда: сначала остаток того же вида, потом другого, а если ничего не осталось, только «Закончить»
const missNext=()=>{const w=missWords().length,r=missTasks().length,same=V.v==="run"?w:r;return w+r?missGo(V.v==="run"?!!w:!r)+(same?"Ещё раунд":V.v==="run"?"Дальше: правила":"Дальше: слова")+"</button>":""};
function missView(){const w=missWords(),r=missTasks(),n=w.length+r.length,cut=l=>l.length>30?`<p class="muted small">И ещё ${l.length-30}</p>`:"";
  const sec=(t,l,row)=>l.length?`<div class="sec"><h2>${t}</h2><span class="muted small">${l.length}</span></div><div class="terms">${l.slice(0,30).map(row).join("")}</div>${cut(l)}`:"",kind=k=>w.filter(x=>x.k===k).map(x=>x.c);
  const btns=n?`<div class="btns">${w.length?missGo(1)+`Повторить слова: ${w.length}</button>`:""}${r.length?missGo(0)+`Повторить правила: ${r.length}</button>`:""}</div>`:`<button class="btn big" data-a="tab" data-to="games">К играм</button>`;
  return`${top("")}</div><section class="today seth"><div><h1 class="n">${n?"Мои ошибки":"Ошибок нет"}</h1><p class="meta">${n?`Здесь ${errs(n)}. Ответь верно с первого раза, и ошибка уйдёт из списка`:"Когда ошибёшься в игре, тренировке или упражнении, слово или задание появится здесь"}</p>${btns}</div><img src="/img/sets/${n?"tasks":"smile"}.webp" alt="" width="480" height="360"></section>
  <div class="mist">${sec("Слова",kind("w"),termRow)}${sec("Артикли",kind("art"),termRow)}${sec("Множественное число",kind("pl"),termRow)}${sec("Правила",r,x=>taskRow(x.q))}</div>${tabbar()}`}

// ================= АДРЕСА =================
const here=()=>(location.pathname.replace(/(index\.html)?\/*$/,"")||"/")+location.search;
const urlOf=()=>{const q=new URLSearchParams();if(V.id)q.set("set",V.id);if(V.v==="cat"&&(V.pack||V.lvl))return V.pack?packUrl(CATALOG.find(p=>p.id===V.pack)):"/catalog/"+V.lvl.toLowerCase();if(V.v==="rules"&&V.r)return"/rules/"+V.r;if(V.v==="shared")q.set("s",V.s);if(V.v==="set"&&V.f&&V.f!=="all")q.set("show",V.f);
  if(V.v==="drill"){q.set("rule",V.r);if(V.from==="games")q.set("from","games")}if(V.v==="run"||V.v==="flash"){q.set("game",V.v==="flash"?"flash":V.kind);q.set("from",V.from)}return PATHS[V.v]+(q.size?"?"+q:"")};
const viewAt=()=>{const p=here().split("?")[0];return p.startsWith("/catalog/")?"cat":p.startsWith("/rules/")?"rules":Object.keys(PATHS).find(k=>PATHS[k]===p)||"home"};
let shown="",at="";
// заголовок вкладки, описание и главный адрес те же, что отдаёт сервер
function headTags(path){const m=metaOf(path),set=(sel,mk,k,v)=>{let e=document.head.querySelector(sel);if(!v)return e?.remove();if(!e){e=document.createElement(mk[0]);e.setAttribute(mk[1],mk[2]);document.head.append(e)}e.setAttribute(k,v)};
  set("link[rel=canonical]",["link","rel","canonical"],"href",m&&SITE+path);set("meta[name=description]",["meta","name","description"],"content",m?.desc);set("meta[name=robots]",["meta","name","robots"],"content",m?"index,follow,max-image-preview:large":"noindex,follow");return m}
function syncUrl(){const u=urlOf(),m=headTags(u.split("?")[0]);document.title=m?m.title:({games:"Игры",sets:"Слова",aw:"Награды",import:"Импорт",edit:"Редактор",cat:"Готовые наборы",shared:"Набор по ссылке",login:"Вход",signup:"Регистрация",me:"Профиль",mist:"Мои ошибки",forgot:"Новый пароль",reset:"Новый пароль"}[V.v]||V.id&&setOf(V.id)?.title||"Немецкие слова")+" — Umlautik";
  // из игры или упражнения «Назад» ведёт к разделу, а не в уже закрытый раунд
  if(u!==here()){const p=isTab(shown)||["cat","shared","me","dev","priv","sup","mist","rules","level"].includes(shown)||shown==="set"&&V.v!=="set";history[p?"pushState":"replaceState"](null,"",u)}shown=V.v;at=u;trackPage(pageKey(u,T.isPublic),V.id&&!T.isPublic(V.id)?"Свой набор":document.title)}
function openUrl(){clearInterval(timer);NEWS=[];const q=new URLSearchParams(location.search),id=q.get("set"),v=viewAt(),g=q.get("game"),from=isTab(q.get("from"))||q.get("from")==="mist"?q.get("from"):"set";V={v:"home"};
  if(["login","signup","me","dev","priv","sup","mist","level","forgot","reset"].includes(v))return go(v);if(v==="rules"){const r=here().split("?")[0].slice(7);return go("rules",{r:Object.hasOwn(RULES,r)?r:undefined})}if(v==="cat"){const k=here().split("?")[0].slice(9),l=k.toUpperCase(),p=packBy(k)||CATALOG.find(x=>x.id===q.get("pack"));return go("cat",{pack:p?.id,lvl:p?.level||(Object.hasOwn(LEVELS,l)?l:undefined)})}if(v==="shared")return q.get("s")?openShared(q.get("s")):go("home");
  if(v==="import")return openImport();if(v==="edit"&&!id)return openEditor(null);
  if(v==="drill"){const r=q.get("rule");return Object.hasOwn(RULES,r)||r==="mistakes"?startDrill(r,q.get("from")==="games"?"games":"rule"):go("rules")}if(v==="start")return allCards().length?go("home"):goStart();
  if(isTab(v)||!id||!setOf(id))return go(isTab(v)?v:"home");
  if(v==="set")return go("set",{id,f:q.get("show")||undefined});if(v==="edit")return VIRT[id]?go("set",{id}):openEditor(id);
  if(v==="run"){if(g==="flash")startFlash(id,from);else if(g==="train"||g==="mistakes"||Object.hasOwn(GAMES,g))startRun(id,g,from);if(V.v==="home")go("set",{id});return}
  H.mode({dataset:{id,m:v}})}
// обновление страницы: экран со всем вводом и местом в игре лежит в sessionStorage вкладки
const SNAP="wortschatz-view";
const snap=()=>{try{sessionStorage.setItem(SNAP,JSON.stringify({u:here(),uid:cloud.owner,V:{...V,modal:0},NEWS,y:scrollY}))}catch(e){}};
function boot(){shown="";try{const s=JSON.parse(sessionStorage.getItem(SNAP));
    if(s&&s.u===here()&&(s.uid==null||s.uid===cloud.owner)&&!(s.V.v==="shared"&&!s.V.p)&&(!s.V.id||setOf(s.V.id))){V=s.V;NEWS=s.NEWS;shown=V.v;T.resume(V);if(!mend())render();if(V.v==="flash"&&!V.end)tickFlash();if(V.v==="match"&&V.tiles&&!V.end)tickMatch();if(V.v==="level")lvNext();scrollTo(0,s.y);return}
    T.lost(s?.V.sn)
  }catch(e){}
  openUrl()}
// сначала останавливаем часы занятия, потом снимок: в нём уже верное время
addEventListener("pagehide",()=>{T.hide();snap()});addEventListener("pageshow",e=>{if(e.persisted)T.show()});document.addEventListener("visibilitychange",()=>{if(document.hidden){T.hide();snap()}else T.show()});
// после закрытой игры в истории два одинаковых адреса подряд, лишний пропускаем
addEventListener("popstate",()=>{if(here()===at&&V.v!=="reset")return history.back();shown=viewAt();openUrl()});

// ================= КУКИ =================
// Метрика включена, пока её не отключили: см. metrika() в nuxt.config.ts, она читает этот же ключ
const COOK=COOKIE_KEY;let cookNew=" new",cookV;
const cook=()=>{try{return cookV??localStorage.getItem(COOK)}catch(e){return cookV}};
const cookBar=()=>`<section class="cook${cookNew}" aria-label="Куки"><i aria-hidden="true"></i><div><b>На сайте есть куки</b><p>Яндекс Метрика считает посещения, чтобы было видно, что неудобно. Её можно отключить. <a href="/privacy" data-a="tab" data-to="priv">Подробнее</a></p></div><div class="btns"><button class="btn co" data-a="cook" data-v="1">Хорошо</button><button class="btn ghost" data-a="cook" data-v="0">Отключить</button></div></section>`;
function setCook(v){cookV=v;try{localStorage.setItem(COOK,v)}catch(e){}
  if(v==="1"){window.metrika?.();T.init(host)}else{for(const c of document.cookie.split("; "))if(/^_ym/.test(c))for(const d of ["",";domain=."+location.hostname])document.cookie=c.split("=")[0]+"=;max-age=0;path=/"+d;if(window.ym)return location.reload()}
  if(V.v==="priv"){const y=scrollY;render();scrollTo(0,y);toast(v==="1"?"Статистика включена":"Статистика отключена")}else $(".cook")?.remove()}

const lostBar=()=>`<section class="card lost" role="alert"><b>${ls.off?"Прогресс не сохранится":"Браузер не сохранил изменения"}</b><p>${ls.off?"Браузер запретил сайту хранить данные. Заниматься можно, но после закрытия вкладки всё пропадёт.":"Похоже, кончилось место. Освободи его и повтори или скачай копию, чтобы ничего не потерять."}</p><div class="btns">${ls.off?"":`<button class="btn co" data-a="again">Повторить</button>`}<button class="btn ghost" data-a="dl">Скачать копию</button></div></section>`;
// слова поменяла другая вкладка или облако: приводим занятие в порядок
function mend(){const w=L.heal(V,id=>!!cardBy(id));if(!w)return false;
  if(w==="end"){const id=V.id;toast("Этих слов больше нет в наборе");setOf(id)?go("set",{id}):go("home");return true}
  if(w==="new"){if(V.v==="run"){if(V.q.length)prep();else endRun()}else if(V.v==="flash")dealFlash();else if(V.v==="learn"){nextLearn();return true}}
  const inp=()=>$("#lin,#win,#rin"),t=w==="same"&&inp()?.value;render();if(t&&inp())inp().value=t;return true}

// ================= RENDER & EVENTS =================
function render(){
  // экран, который сейчас показать нельзя, заменяем до отрисовки
  if((V.v==="login"||V.v==="signup")&&cloud.me)V={v:"me"};else if(V.v==="set"&&!setOf(V.id))V={v:"home"};
  const v=V.v;app.classList.toggle("enter",shown!==v);syncUrl();T.view(V);document.documentElement.dataset.theme=DB.prefs.theme||"light";const tc=$("meta[name=theme-color]");if(tc)tc.content=isDark()?"#05151b":"#f3f5f7";
  app.innerHTML=V.none?noneView():isTab(v)?home():v==="set"?setPage():v==="cards"?cardsView():v==="learn"?learnView():v==="test"?testView():v==="match"?matchView():v==="write"?writeView():v==="edit"?editView():v==="import"?importView():v==="run"?runView():v==="flash"?flashView():v==="drill"?drillView():v==="start"?startView():v==="cat"?catView():v==="shared"?sharedView():v==="login"||v==="signup"?loginView():v==="me"?meView():v==="mist"?missView():v==="level"?levelView():v==="forgot"?forgotView():v==="reset"?resetView():v==="rules"?`${top(V.r?"Правила":"",V.r?"rules":"home")}</div><div class="shead cath"><h1>${metaOf(urlOf()).h1}</h1></div>${V.r?drillCard(V.r,DB.best["rule:"+V.r]):""}${about(urlOf())}${tabbar()}`:["dev","priv","sup"].includes(v)?`${top("")}</div>${about(PATHS[v])}${tabbar()}`:home();
  if(calm()||["login","signup","import","edit","forgot","reset"].includes(v))app.insertAdjacentHTML("beforeend",footer());
  document.body.classList.toggle("play",["run","drill"].includes(v)&&!!V.q.length||v==="flash"&&!V.end||["cards","learn","write"].includes(v)||v==="match"&&!!V.tiles&&!V.end||v==="level"&&!!V.qs&&!V.end);document.body.classList.toggle("wide",v==="import");document.body.classList.toggle("hasbar",calm());if(!$("#rin,#lin,#win"))kb();fit();pop();
  if(v==="me"&&cloud.me&&shownMe!==cloud.me.id){shownMe=cloud.me.id;acct=null;loadAcct()}else if(v!=="me")shownMe=0;
  const cs=$("#cookset");if(cs)cs.innerHTML=cook()!=="0"?`<button class="btn" data-a="cook" data-v="0">Отключить статистику</button>`:`<button class="btn co" data-a="cook" data-v="1">Включить статистику</button>`;
  if(!cook()&&!document.body.classList.contains("play")){app.insertAdjacentHTML("beforeend",cookBar());cookNew=""}
  if(V.modal)app.insertAdjacentHTML("beforeend",V.modal==="word"?wordModal():shareModal());
  if(noStore&&!document.body.classList.contains("play"))app.firstElementChild.insertAdjacentHTML("afterend",lostBar());
  if(v==="cards")bindSwipe();
  const f=app.querySelector("#lin,#win,#rin");if(f)setTimeout(()=>f.focus(),30)}
const sure=(e,m)=>{if(e.dataset.sure)return true;e.dataset.sure="1";toast(m)};
const file=x=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([x],{type:"application/json"}));a.download="kopiya-slov.json";a.click();toast("Копия сохранена файлом")};
const H={...RH,...DH,...SH,start:()=>goStart(),lvst:e=>goStart(e.dataset.v),allw:()=>{DB.prefs.starred=false;save();H.mode({dataset:{id:V.id,m:V.v}})},dl:()=>file(JSON.stringify(DB)),again:()=>{if(V.v==="edit")return saveEdit();toast(store()?"Сохранено":"Не сохранилось");render()},cook:e=>setCook(e.dataset.v),
 rule:e=>go("rules",{r:e.dataset.v}),chmail:()=>{V.chm=1;$("#mailbox").innerHTML=mailBox()},
 lvgo:()=>{T.event("level_test_start");go("level",{qs:lvAsk("A1"),i:0,res:[],pick:null})},lvp:e=>lvPick(e.dataset.o),
 lvshare:()=>{const got=LV.filter(l=>lvRight(l)>=LOK).length,text=got?`Мой словарный запас немецкого примерно ${LV[got-1]}. Проверь свой:`:"Проверяю свой уровень немецкого. Проверь и ты:",url=SITE+"/level";
  if(navigator.share)return void navigator.share({text,url}).catch(()=>{});(navigator.clipboard?.writeText(text+" "+url)??Promise.reject()).then(()=>toast("Скопировано"),()=>toast("Браузер не дал скопировать"))},
 mute:()=>{DB.prefs.mute=!DB.prefs.mute;T.event("setting_change",{setting:"sound",value:DB.prefs.mute?"off":"on"});save();render();sfx("ok")},theme:e=>{DB.prefs.theme=e.dataset.v;T.event("setting_change",{setting:"theme",value:e.dataset.v});save();const y=scrollY;render();scrollTo(0,y)},goal:e=>{DB.prefs.goal=+e.dataset.v;T.event("setting_change",{setting:"daily_goal",value:DB.prefs.goal});save();const y=scrollY;render();scrollTo(0,y)},
 nav:e=>{clearInterval(timer);NEWS=[];const id=V.id;if(e.dataset.to==="rule")return go("rules",{r:V.r});if(e.dataset.to==="cat")return go("cat",{lvl:V.lvl});e.dataset.to==="set"&&id?go("set",{id}):go(isTab(e.dataset.to)||["rules","level","mist"].includes(e.dataset.to)?e.dataset.to:"home")},tab:(e,ev)=>{if(ev.metaKey||ev.ctrlKey)return;ev.preventDefault();NEWS=[];sfx("tap");go(e.dataset.to)},
 wd:()=>{V.wd=1;const y=scrollY;render();scrollTo(0,y);auto(cardBy(DB.plan.w).t)},
 smart:e=>go("set",{id:"all",f:e.dataset.f}),
 open:e=>go("set",{id:e.dataset.id}),
 mo:()=>{V.mo=!V.mo;const y=scrollY;render();scrollTo(0,y)},
 filt:e=>{V.f=e.dataset.f;V.n=30;const y=scrollY;render();scrollTo(0,y)},more:()=>{V.n=(V.n||30)+30;$("#terms").innerHTML=V.v==="sets"?setsBody():termList(pickList())},
 mode:e=>{const id=e.dataset.id,m=e.dataset.m;if(!setOf(id)?.cards.length)return go("set",{id});if(!VIRT[id])DB.last=id;save();if(m==="cards")startCards(id);else if(m==="learn")startLearn(id);else if(m==="test")go("test",{id});else if(m==="match")go("match",{id,from:e.dataset.from});else startWrite(id);window.scrollTo(0,0)},
 say:e=>{T.audio(e.dataset.s==="1");speak(e.dataset.t,e.dataset.s&&e.dataset.s==="1")},up:()=>scrollTo({top:0,behavior:"smooth"}),
 star:e=>{for(const s of DB.sets){const c=s.cards.find(x=>x.id===e.dataset.c);if(c)c.st=!c.st}save();const y=scrollY;render();scrollTo(0,y)},
 fc:e=>fcAnswer(e.dataset.k==="1"),
 fcUndo:()=>{const h=V.hist.pop();if(!h)return;L.undo(DB,cardBy(h.id),h);(h.know?V.k:V.l).pop();V.i--;V.flip=false;T.answer(V,h.know,-1);save();render()},
 cardsAgain:()=>startCards(V.id,V.l.slice()),
 pref:e=>{const p=e.dataset.p;DB.prefs[p]=!DB.prefs[p];save();startCards(V.id)},
 dir:()=>{DB.prefs.dir=DB.prefs.dir==="td"?"dt":"td";save();if(V.v==="cards")startCards(V.id);else if(V.v==="learn"){V.ans=null;nextLearn()}else{V.ans=null;render()}},
 lmc:e=>learnAnswer(e.dataset.o===V.q.id,{pick:e.dataset.o}),
 lskip:()=>learnAnswer(false,{}),
 lover:()=>{const c=cardBy(V.q.id);V.stage[c.id]=2;L.undo(DB,c,V.ans.m);rep(c,true);c.lv=2;twins(c);const mk=missKey("w",c);V.ms=(V.ms||[]).filter(x=>x!==mk);noteMiss(mk,true);V.ans={ok:true};T.answer(V,false,-1);T.answer(V,true);save();render()},
 lnext:()=>nextLearn(),
 learnReset:()=>{V.ms=[];for(const id of Object.keys(V.stage))V.stage[id]=0;T.begin(V,"learn",V.id,"set",V.ids.length);nextLearn()},
 tn:e=>{V.o.n=+e.dataset.v;render()},tstart:()=>makeTest(),tbad:()=>{startLearn(V.id,V.qs.filter((q,i)=>!grade(q,V.ans[i])).map(q=>q.id));scrollTo(0,0)},tnew:()=>{V.qs=null;render()},
 tans:e=>{V.ans[+e.dataset.i]=e.dataset.v;render()},
 tcheck:()=>{const s=setOf(V.id);V.done=true;const good=V.qs.filter((q,i)=>grade(q,V.ans[i])).length;T.answer(V,true,good);T.answer(V,false,V.qs.length-good);gain(good*4);sfx("up");V.qs.forEach((q,i)=>{if(!grade(q,V.ans[i])){rep(cardBy(q.id),false);noteWord(cardBy(q.id),false)}else if(q.t==="wr"){rep(cardBy(q.id),true);noteWord(cardBy(q.id),true)}});if(!VIRT[s.id])DB.last=s.id;save();T.complete(V);render();window.scrollTo(0,0)},
 mstart:()=>startMatch(),tile:e=>tile(e.dataset.k),
 wskip:()=>{V.ans={ok:false};T.answer(V,false);const c=cardBy(V.order[V.i]);rep(c,false);noteWord(c,false);save();render();setTimeout(()=>$("#wnext")?.focus(),30)},
 wnext:()=>{V.i++;V.ans=null;if(V.i>=V.order.length)T.complete(V);render()},
 new:()=>openEditor(null),import:()=>openImport(),edit:e=>openEditor(e.dataset.id),
 eimp:()=>openImport(V),iback:()=>{if(V.ed){V=V.ed;render()}else go("sets")},
 ipaste:async()=>{try{const t=await navigator.clipboard.readText();if(!t.trim())return toast("Буфер пуст");if(V.v!=="import")return;V.txt=t;impParse();render()}catch(e){toast("Браузер не дал доступ, вставь вручную");$("textarea")?.focus()}},
 idel:e=>{V.rows.splice(+e.dataset.i,1);impFresh()},iswap:()=>{for(const x of V.rows)[x.t,x.d]=[x.d,x.t];impFresh()},
 iadd:()=>{impCheck();const g=V.good.map(x=>({id:uid(),t:x.t.trim(),d:x.d.trim(),...(x.n?{n:x.n}:{})}));if(!g.length)return;
   if(V.ed){V=V.ed;V.rows=V.rows.filter(r=>r.t.trim()||r.d.trim()).concat(g.map(x=>({n:"",...x})));toast("Добавлено, не забудь сохранить");return render()}
   const cs=g.map(x=>({...x,lv:0,st:false}));let s=V.to!=="new"&&setOf(V.to);
   if(s)s.cards.push(...cs);else{s={id:uid(),title:V.title.trim()||"Импорт "+new Date().toLocaleDateString("ru",{day:"numeric",month:"long"}),at:Date.now(),cards:cs};DB.sets.unshift(s)}
   DB.last=s.id;shareRep();save();T.event("import_complete",{words_count:cs.length});toast(`Добавлено: ${cs.length}`);go("set",{id:s.id})},
 erow:()=>{V.rows.push({id:uid(),t:"",d:""});render();const ins=app.querySelectorAll(".erow input");ins[ins.length-2]?.focus()},
 edel:e=>{V.rows.splice(+e.dataset.i,1);render()},
 esave:e=>saveEdit(e.dataset.m),
 edelset:e=>{if(e.dataset.sure!=="1"){e.dataset.sure="1";e.textContent="Нажми ещё раз, чтобы удалить";return}
   DB.sets=DB.sets.filter(s=>s.id!==V.id);save();T.removed(V.id);go("sets")},
 cat:e=>{T.levelPick(e.dataset.v);go("cat",{lvl:e.dataset.v})},lvl:e=>{T.levelPick(e.dataset.v);V.lvl=e.dataset.v;render()},pack:e=>go("cat",{pack:e.dataset.id,lvl:V.lvl}),
 // убрать из изучаемого: набор или слово. Если есть что терять, просим нажать второй раз
 drop:e=>{const id=e.dataset.id;if(setOf(id).cards.some(c=>!isNew(c))||!CATALOG.some(p=>p.id===id))if(!sure(e,"Нажми ещё раз: набор уйдёт вместе с прогрессом"))return;
   DB.sets=DB.sets.filter(s=>s.id!==id);save();T.removed(id);toast("Набор убран");if(V.v==="cat"){const y=scrollY;render();scrollTo(0,y)}else go("sets")},
 wdel:e=>{const c=cardBy(e.dataset.c);if(!sure(e,"Нажми ещё раз, чтобы убрать слово"))return;
   // в наборе убираем только из него, в общих списках отовсюду
   const own=V.v==="set"&&!VIRT[V.id];for(const s of DB.sets)if(!own||s.id===V.id)s.cards=s.cards.filter(x=>!sameWord(x,c));save();toast("Слово убрано");const y=scrollY;render();scrollTo(0,y)},
 take:e=>{const y=scrollY;take(e.dataset.id);T.added(e.dataset.id,setOf(e.dataset.id).cards.length);sfx("ok");toast("Набор добавлен");render();scrollTo(0,y)},
 takes:()=>{const p=V.p,id="sh-"+V.s;if(!p||has(id))return;DB.sets.unshift({id,title:p.title,at:Date.now(),cards:p.cards.map(([t,d,n])=>({id:uid(),t,d,lv:0,st:false,...n?{n}:{}}))});shareRep();save();T.event("shared_set_add",{words_count:p.cards.length});sfx("ok");toast("Набор добавлен");go("set",{id})},
 share:async e=>{if(!cloud.me){go("login",{next:V.id});return toast("Войди, чтобы делиться наборами")}const s=setOf(V.id);if(!s.cards.length)return toast("В наборе пока нет слов");e.disabled=true;
  // сначала набор попадает в аккаунт, потом ссылка: иначе удаление набора её бы не закрыло
  try{await sync();if(!["ok","sync"].includes(cloud.state))throw{status:cloud.me?0:401};if(!setOf(s.id))return;const {id}=await api("share",{method:"POST",body:{set:s.id,title:s.title,cards:s.cards.map(c=>[c.t,c.d,raw(c)])}});T.event("set_share",{words_count:s.cards.length});if(V.id!==s.id)return;V.link=location.origin+"/shared?s="+id;V.modal="share";render()}catch(x){e.disabled=false;toast(x.status===401?"Войди в аккаунт ещё раз":"Не получилось. Проверь интернет")}},
 shcopy:()=>{if(navigator.share)return void navigator.share({title:setOf(V.id).title,url:V.link}).catch(()=>{});(navigator.clipboard?.writeText(V.link)??Promise.reject()).then(()=>toast("Ссылка скопирована"),()=>{$("#shl").select();toast("Выдели и скопируй вручную")})},
 shoff:()=>api("share?set="+encodeURIComponent(V.id),{method:"DELETE"}).then(()=>{V.modal=0;render();toast("Ссылка больше не работает")},()=>toast("Не получилось. Проверь интернет")),
 inst:()=>install().then(()=>{if(phone.app)T.event("pwa_install")}),
 acc:()=>go("me"),authto:e=>go(e.dataset.to,{next:V.next}),
 logout:async e=>{const sure=e.dataset.sure==="1";e.disabled=true;if(!await logout(sure,forget)){e.disabled=false;e.dataset.sure="1";e.textContent="Не сохранено. Всё равно выйти?"}},
 vget:()=>getVoice(),vdrop:()=>dropVoice(),closeb:()=>{V.modal=0;render()},close:(e,ev)=>{if(ev.target===e){V.modal=0;render()}},
 copy:()=>{const x=JSON.stringify(DB);(navigator.clipboard?.writeText(x)??Promise.reject()).then(()=>toast("Скопировано"),()=>file(x))},
 restore:()=>{const was=DB;try{const s=full(JSON.parse($("#rs").value));if(!s)throw 0;T.flush();const an=DB.an;DB=s;seed();setup();if(!save()&&!ls.off){DB=was;store();return toast("Не поместилось в браузер, всё осталось как было")}T.replaced(an);V={v:"home"};toast(noStore&&!cloud.me?"Восстановлено только до закрытия вкладки":"Восстановлено");render()}catch(e){DB=was;store();toast("Это не похоже на копию")}},
 resetp:e=>{if(e.dataset.sure!=="1"){e.dataset.sure="1";e.textContent="Нажми ещё раз для сброса";return}DB.sets.forEach(s=>s.cards.forEach(c=>{c.lv=0;delete c.bx;delete c.due;delete c.er}));DB.best={};DB.log={};DB.xp=0;DB.xpd={};DB.aw={};DB.st=null;DB.plan=null;DB.gs={};DB.miss={};setup();save();V.modal=0;toast("Прогресс сброшен");render()}};
document.addEventListener("click",ev=>{const e=ev.target.closest("[data-a]");if(!e||!app.contains(e))return;const f=H[e.dataset.a];if(f){if(e.tagName==="A"){if(ev.metaKey||ev.ctrlKey||ev.shiftKey)return;ev.preventDefault()}if(e.dataset.a!=="close")ev.stopPropagation();f(e,ev)}});
// ссылка на перевод открывается сама, здесь только считаем нажатие
document.addEventListener("click",ev=>{if(ev.target.closest("[data-pay]"))T.event("support_click")});
document.addEventListener("submit",ev=>{const f=ev.target.closest("[data-a-submit]");if(!f)return;ev.preventDefault();const k=f.dataset.aSubmit;
  if(k==="pass"){const b=f.querySelector(".btn"),say=f.querySelector(".accerr");if(b.disabled)return;b.disabled=true;say.textContent="";
    changePass(f.elements.old.value,f.elements.fresh.value).then(m=>{b.disabled=false;say.textContent=m;if(!m){f.reset();toast("Пароль изменён")}});return}
  // почта, новый пароль и удаление аккаунта: ждём ответ, показываем ошибку под полями
  const act={mail:()=>setMail(f.elements.email.value,f.elements.password.value).then(m=>{if(!m){V.chm=0;toast("Письмо отправлено");loadAcct()}return m}),
    forgot:()=>api("forgot",{method:"POST",body:{login:f.elements.login.value}}).then(r=>{go("forgot",r.off?{off:1}:{sent:1});return""},e=>e.status===429?"Слишком много попыток, попробуй через час":"Нет связи. Попробуй ещё раз"),
    reset:()=>resetPass(linkOf()[2],f.elements.fresh.value).then(m=>{if(!m){go("me");toast("Пароль сохранён")}return m}),
    confirm:()=>confirmMail(linkOf()[2]).then(m=>{if(!m){go(cloud.me?"me":"home");toast("Почта подтверждена")}return m}),
    delacc:()=>dropAccount(f.elements.password.value).then(m=>{if(!m){acct=null;forget();go("home");toast("Аккаунт удалён")}return m})}[k];
  if(act){const b=f.querySelector(".btn"),say=f.querySelector(".accerr");if(b.disabled)return;b.disabled=true;say.textContent="";act().then(m=>{b.disabled=false;say.textContent=m});return}
  if(k==="login"){const b=f.querySelector(".btn"),say=f.querySelector(".accerr"),mail=f.elements.login.value.trim();if(b.disabled)return;b.disabled=true;say.textContent="";
    const next=V.next,reg=V.v==="signup";login(mail,f.elements.password.value,reg).then(m=>{b.disabled=false;say.textContent=m;if(!m)T.event(reg?"signup_complete":"login_complete");if(!m)next&&setOf(next)?go("set",{id:next}):go("me")});return}
  if(k==="lwr"){const v=$("#lin").value;if(!v.trim())return;const c=cardBy(V.q.id);learnAnswer(isRight(v,A(c)),{given:v})}
  if(k==="rtype"){const v=$("#rin").value;if(!v.trim())return;const x=checkType(v,cardBy(V.q[0].id));if(x.alt)return toast("Тоже подходит, но загадано другое слово");answerRun(x.ok,{given:v,msg:x.msg})}
  if(k==="dtype"){const v=$("#rin").value;if(v.trim())answerDrill(v);return}
  if(k==="wgo"){const v=$("#win").value;if(!v.trim())return;const c=cardBy(V.order[V.i]);const ok=isRight(v,A(c));V.ans={ok,given:v};T.answer(V,ok);if(ok){V.ok++;gain(isDue(c)?15:8)}sfx(ok?"ok":"no");rep(c,ok);noteWord(c,ok);
    if(DB.prefs.dir==="dt")auto(c.t);save();render();setTimeout(()=>$("#wnext")?.focus(),30)}});
document.addEventListener("input",ev=>{const e=ev.target,k=e.dataset.aInput;if(!k)return;
  if(k==="er")V.rows[+e.dataset.i][e.dataset.k]=e.value;if(k==="etitle")V.title=e.value;if(k==="srch"){V.qs2=e.value;V.n=30;$("#terms").innerHTML=V.v==="sets"?setsBody():termList(pickList())}if(k==="twr"){V.ans[+e.dataset.i]=e.value;$("#tcnt").textContent=tcnt()}
  if(k==="etxt"){V.txt=e.value;impParse();impFresh()}if(k==="ir"){V.rows[+e.dataset.i][e.dataset.k]=e.value;impFoot()}});
document.addEventListener("change",ev=>{const e=ev.target,k=e.dataset.aChange;if(!k)return;
  if(k==="tt")V.o[e.dataset.k]=e.checked;if(k==="ifile")readFile(e.files[0]);if(k==="isep"){V.sep=e.value;impParse();impFresh()}if(k==="iskip"){V.skip=e.checked;impFresh()}if(k==="ito"){V.to=e.value;render()}if(k==="remind"){const n=+e.value;remindAt(n).then(()=>{if(n>=0&&phone.hour===n&&!phone.err)T.event("reminder_enable")})}});
for(const n of ["dragover","drop"])document.addEventListener(n,ev=>{if(V.v!=="import"||!ev.dataTransfer?.types.includes("Files"))return;ev.preventDefault();if(n==="drop")readFile(ev.dataTransfer.files[0])});
document.addEventListener("keydown",ev=>{
  if(ev.key==="Escape"&&V.modal){V.modal=0;return render()}
  if(V.modal||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target.matches("input,textarea,select"))return;
  if(V.v==="flash"&&!V.end&&!ev.repeat&&/^Arrow(Left|Right)$/.test(ev.key))app.querySelector(`[data-a=ffl][data-o="${ev.key==="ArrowRight"?1:0}"]`)?.click();
  if(!V.ans&&V.q?.[0]&&V.tl&&(V.v==="run"||V.v==="drill")){
    if(ev.key==="Backspace")ev.preventDefault(); // иначе Safari заодно уходит на прошлую страницу
    if(ev.key==="Enter"&&!ev.repeat&&!ev.target.closest("button")&&$("#chk")){ev.preventDefault();return $("#chk").click()}
    if(ev.key==="Backspace"&&(V.q[0].t==="phrase"||V.q[0].k==="order")){V.use.pop();return render()}}
  if(V.v==="run"&&V.q[0]&&!V.ans){
    if(V.q[0].t==="art"&&/^[1-3]$/.test(ev.key))app.querySelectorAll(".arts .opt")[ev.key-1]?.click();
    // «Собери слово»: буквы с клавиатуры, a/o/u/s подходят и для ä/ö/ü/ß
    if(V.q[0].t==="build"){const k=ev.key.toLowerCase();
      if(k==="backspace"){V.buf?V.buf="":V.use.pop();return render()}if(!/^[a-zäöüß]$/.test(k))return;
      // слог набирают по буквам: ждём, пока совпадёт целиком и нет плитки длиннее
      const fold=x=>x.replace(/[äöüß]/g,m=>({ä:"a",ö:"o",ü:"u",ß:"s"})[m]),free=()=>[...app.querySelectorAll(".tl button:not(:disabled)")],
        hit=b=>free().find(x=>x.textContent===b)||free().find(x=>fold(x.textContent)===fold(b)),longer=b=>free().some(x=>x.textContent.length>b.length&&fold(x.textContent).startsWith(fold(b)));
      let b=(V.buf||"")+k;if(!hit(b)&&!longer(b)){hit(V.buf||"")?.click();b=k}
      V.buf=longer(b)?b:"";if(!V.buf)hit(b)?.click()}}
  if(V.v==="cards"&&V.i<V.order.length&&!ev.repeat){if(ev.key===" "||ev.key==="Enter"&&ev.target.id==="fc"){ev.preventDefault();V.flip=!V.flip;$("#fc")?.classList.toggle("flip",V.flip)}if(ev.key==="ArrowRight")fcAnswer(true);if(ev.key==="ArrowLeft")fcAnswer(false)}
  if(V.v==="run"&&V.q[0]&&!V.ans&&/^(mc|hear|cloze|plural)$/.test(V.q[0].t)&&/^[1-4]$/.test(ev.key))app.querySelectorAll(".opts .opt")[+ev.key-1]?.click();
  if(V.v==="drill"&&V.q[0]?.k==="pick"&&!V.ans&&/^[1-4]$/.test(ev.key))app.querySelectorAll("[data-a=dopt]")[+ev.key-1]?.click();
  if(V.v==="level"&&V.qs&&!V.end&&V.pick==null&&/^[1-4]$/.test(ev.key))lvPick(V.qs[V.i].o[+ev.key-1]);
  if(V.v==="learn"&&V.q&&!V.ans&&V.q.type==="mc"&&/^[1-4]$/.test(ev.key)){const o=V.q.opts[+ev.key-1];if(o)learnAnswer(o===V.q.id,{pick:o})}});
// что скачать заранее, чтобы сайт открывался без интернета: картинки и звук слов, которые есть у человека
const want=()=>({app:["/logo.webp","/favicon.png","/icon-192.png","/manifest.webmanifest",...[...Object.keys(GAMES),"match"].map(k=>`/img/games/${k}.webp`),...AW.map(a=>`/img/aw/${a[0]}.webp`),...[...new Set(Object.values(COVER)),"own"].map(x=>`/img/sets/${x}.webp`)],voice:allCards().filter(c=>hasClip(c.t)).map(c=>clipUrl(c.t))});
// сколько занятия пройдено, в процентах: для аналитики брошенных
const passed=v=>({drill:()=>(v.total-new Set(v.q.map(x=>x.i)).size)/v.total,run:()=>(v.total-new Set(v.q.map(x=>x.id)).size)/v.total,flash:()=>1-(v.t1-Date.now())/6e4,cards:()=>v.i/v.order.length,write:()=>v.i/v.order.length,learn:()=>v.ids.reduce((a,i)=>a+Math.min(2,v.stage[i]),0)/v.ids.length/2,test:()=>Object.values(v.ans||{}).filter(x=>x?.trim()).length/v.qs?.length,match:()=>Object.keys(v.gone||{}).length*2/v.tiles?.length}[v.v]?.()||0)*100;
const host={db:()=>DB,view:()=>V,store,day,streak,learned,progress:passed,plan:()=>{if(!allCards().length)return null;const p=dayPlan();return{steps:stepsOf(p),done:p.done}}};
setup();store();T.init(host);boot();startPhone(()=>document.querySelectorAll(".rbox").forEach(x=>{x.outerHTML=phoneBox()}),want);
// облако: что отдать, куда положить и когда можно перерисовать экран
start({get:()=>DB,idle:calm,
  // после выхода слов нет, а выбранная тема остаётся: иначе тёмный экран вдруг станет белым
  set:d=>{T.flush();const an=DB.an,th=DB.prefs.theme;DB=d&&full(d)||fresh();if(!d&&th)DB.prefs.theme=th;seed();setup();store();T.replaced(an);if(calm()){const y=scrollY,m=V.modal;if(V.id&&!setOf(V.id))V={v:"sets",modal:m};render();scrollTo(0,y)}},
  changed:full=>{if(full&&calm()){const y=scrollY;render();scrollTo(0,y)}else document.querySelectorAll(".accs").forEach(x=>{x.outerHTML=accState()})}});

// другая вкладка сохранила прогресс: берём его, чтобы не затереть старым
addEventListener("storage",e=>{if(e.key!==KEY||!e.newValue)return;const an=DB.an;load(e.newValue);setup();T.replaced(an,false);if(calm()&&!V.modal)render();else if(V.id&&!setOf(V.id))go("home");else mend()});
// просим браузер не чистить прогресс при нехватке места
navigator.storage?.persist?.().catch(()=>{});
// слушатели висят на document, поэтому при правке кода перезагружаем страницу целиком
if(import.meta.hot)import.meta.hot.accept(()=>location.reload());
