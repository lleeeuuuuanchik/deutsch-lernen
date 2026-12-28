import {merge,eq} from "./merge.js";
import {ls} from "./ls.js";
// Аккаунт и обмен с сервером (папка server). Без входа ничего никуда не отправляется.
const AUTH="wortschatz-auth",BASE="wortschatz-base",OLD="wortschatz-old",OUT="wortschatz-out";
const read=k=>{try{return JSON.parse(ls.get(k))}catch(e){return null}};
// me: вошедший человек {id,login}; state: "" ещё не сохраняли, "sync" идёт обмен, "ok" сохранено, "wait" в облаке есть чужие изменения, сольём после занятия, "err" нет связи, "big" не помещается
// owner: чьи слова лежат в этой вкладке; вход истёк, а слова всё ещё его
export const cloud={me:read(AUTH),owner:read(BASE)?.uid,state:""};
let app,timer,running=null,again=false;
const tell=s=>{cloud.state=s;app.changed()};
const clone=x=>JSON.parse(JSON.stringify(x));
const base=()=>read(BASE);
// не поместилось: оставляем хотя бы номер хозяина, иначе слова смешаются с чужим аккаунтом
const setBase=b=>{const uid=cloud.me.id;if(!ls.set(BASE,JSON.stringify({uid,...b}))){ls.del(BASE);ls.set(BASE,JSON.stringify({uid}))}};
// выход без связи: сервер о нём не узнал, повторяем, когда связь появится
let leaving=null;
const leave=()=>leaving??=api("logout",{method:"POST"}).then(()=>ls.del(OUT),()=>{}).finally(()=>{leaving=null});

export async function api(path,o={}){const r=await fetch("/api/"+path,{...o,headers:{"content-type":"application/json","x-uid":String(cloud.me?.id??"")},body:o.body&&JSON.stringify(o.body),signal:AbortSignal.timeout(20000)});
  const d=await r.json().catch(()=>null);if(r.ok&&d)return d;throw Object.assign(Error(path+" "+r.status),{status:r.status,code:d?.data?.code})}

export function start(a){app=a;const wake=()=>{if(!cloud.me&&ls.get(OUT))leave();return sync()};document.addEventListener("visibilitychange",wake);addEventListener("online",wake);
  // в другой вкладке вошли или вышли
  addEventListener("storage",e=>{if(e.key===AUTH&&read(AUTH)?.id!==cloud.me?.id)location.reload()});
  if(cloud.me)enter(cloud.me);else wake()}
const calm=()=>{clearTimeout(timer);timer=0};
// timer не пуст: есть изменения, которых нет на сервере, «сохранено» говорить рано
export const touch=()=>{if(!cloud.me)return;calm();timer=setTimeout(sync,4000);if(cloud.state==="ok")tell("sync")};

function enter(u){const b=base();
  // в браузере лежат слова другого аккаунта: откладываем их, а не смешиваем со своими
  if(b&&b.uid!==u.id){ls.del(BASE);ls.set(OLD,JSON.stringify(app.get()));app.set(null)}
  cloud.me=u;cloud.owner=u.id;ls.set(AUTH,JSON.stringify(u));ls.del(OUT);if(b?.uid!==u.id)setBase({});app.changed(true);return sync()}

const ERR={wrong:"Неверный логин или пароль",oldpass:"Нынешний пароль неверный",taken:"Такой логин уже занят",short:"Пароль слишком короткий: нужно хотя бы 8 символов",closed:"Регистрация закрыта",email:"Проверь адрес почты",send:"Письмо не ушло, попробуй позже",nomail:"Почта пока не подключена",old:"Ссылка уже не работает. Запроси новую",bad:"Логин: от 3 символов, буквы, цифры, точка, дефис"};
// вернёт текст ошибки или ""
export const login=(login,password,fresh)=>said(async()=>{await leaving;enter(await api("login",{method:"POST",body:{login,password,fresh}}))});
export const resetPass=(token,fresh)=>said(async()=>{await leaving;enter(await api("reset",{method:"POST",body:{kind:"pass",token,fresh}}))});
export const confirmMail=token=>said(()=>api("reset",{method:"POST",body:{kind:"mail",token}}));
export const setMail=(email,password)=>said(()=>api("mail",{method:"POST",body:{email,password}}));
// аккаунт удалён на сервере: стираем и здесь, иначе слова тут же вернулись бы при новом входе
export const dropAccount=password=>said(async()=>{await api("account",{method:"DELETE",body:{password}});calm();cloud.me=null;cloud.owner=undefined;ls.del(BASE);ls.del(AUTH);app.set(null)});
export const changePass=(old,fresh)=>said(()=>api("password",{method:"POST",body:{old,fresh}}));
async function said(f){try{await f();return""}
  catch(e){console.warn("cloud",e.message);return ERR[e.code]||(e.status===429?"Слишком много попыток, подожди 10 минут":e.status?"Сервер не ответил как надо, попробуй позже":"Нет связи. Проверь интернет")}}
// false: есть несохранённое и связи нет
export async function logout(force,before){await sync();if(cloud.state!=="ok"&&!force)return false;
  calm();cloud.me=null;cloud.owner=undefined;ls.del(BASE);ls.del(AUTH);app.set(null);await before?.();ls.set(OUT,"1");await leave();location.assign("/");return true}

export function sync(){if(!cloud.me)return Promise.resolve();calm();if(running){again=true;return running}
  const one=()=>navigator.locks?navigator.locks.request("wortschatz-sync",round):round();
  return running=(async()=>{tell("sync");try{let w;do{again=false;w=await one()}while(again);if(cloud.me)tell(w||(timer?"sync":"ok"))}catch(e){console.warn("cloud",e?.message||e);
    // вход истёк: слова остаются здесь, после входа сольются
    if(e?.status===401&&cloud.me){cloud.me=null;ls.del(AUTH);cloud.state="";app.changed(true)}else if(cloud.me)tell(e?.status===413?"big":"err")}finally{running=null}})()}

async function round(){
  for(let i=0;i<5&&cloud.me;i++){const uid=cloud.me.id,same=()=>cloud.me?.id===uid;let b=base();
    const g=await api("save?rev="+(b?.rev??0));if(!same())return;
    const rev=g.rev,r=!rev?null:g.data??b.data;
    // прошлая отправка дошла, а ответ потерялся
    if(b?.pend&&r&&eq(b.pend,r))b={...b,data:b.pend};
    const l=clone(app.get()),m=r?merge(b?.data,l,r):l;
    // посреди игры чужие изменения не подставляем: доделаем, когда игра закончится
    if(!eq(m,l)){if(!app.idle()){touch();return"wait"}app.set(m)}
    if(r)setBase({rev,data:r});if(r&&eq(m,r))return;
    if(r)setBase({rev,data:r,pend:m});
    try{const n=await api("save",{method:"PUT",body:{rev,data:m}});if(same())setBase({rev:n.rev,data:m});return}catch(e){if(e.status!==409)throw e}}
  if(cloud.me)throw Error("не удалось согласовать версии")}
