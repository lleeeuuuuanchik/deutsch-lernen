import {api,cloud} from "./cloud.js";
// Сайт как приложение: установка, работа без интернета, напоминания.
const nav=globalThis.navigator,KEY="wortschatz-remind";
export const phone={app:matchMedia("(display-mode:standalone)").matches||nav.standalone===true,ios:/iPhone|iPad|iPod/.test(nav.userAgent)||nav.platform==="MacIntel"&&nav.maxTouchPoints>1,ask:null,
  push:"serviceWorker" in nav&&"PushManager" in window&&"Notification" in window,hour:+(localStorage.getItem(KEY)??-1),busy:false,err:""};
let tell=()=>{};
// want: что скачать заранее, {app:[адреса],voice:[адреса]}
export function startPhone(changed,want){tell=changed;
  addEventListener("beforeinstallprompt",e=>{e.preventDefault();phone.ask=e;tell()});addEventListener("appinstalled",()=>{phone.ask=null;phone.app=true;tell()});
  if(!import.meta.dev&&"serviceWorker" in nav)nav.serviceWorker.register("/sw.js").then(()=>setTimeout(()=>keep(want()),3000)).catch(e=>console.warn("sw",e.message));
  else phone.push=false}
export async function keep(w){if(import.meta.dev||!("serviceWorker" in nav))return;const r=await nav.serviceWorker.ready;
  // экономия трафика включена: звук заранее не качаем
  r.active.postMessage({app:[...performance.getEntriesByType("resource").map(x=>new URL(x.name)).filter(u=>u.origin===location.origin&&/^\/(_nuxt|img)\//.test(u.pathname)&&!/\.(wasm|data)$/.test(u.pathname)).map(u=>u.pathname),...w.app],voice:nav.connection?.saveData?[]:w.voice})}
export async function install(){const a=phone.ask;if(!a)return;phone.ask=null;await a.prompt();const {outcome}=await a.userChoice;if(outcome==="accepted")phone.app=true;tell()}

const bin=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt());
// hour -1: выключить
// служба уведомлений бывает недоступна и молчит бесконечно
const within=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no({say:"Служба уведомлений браузера не отвечает, попробуй позже"}),ms))]);
export async function remindAt(hour){if(phone.busy)return;phone.busy=true;phone.err="";tell();
  try{// разрешение спрашиваем первым: браузер требует, чтобы это шло сразу за нажатием
    if(hour>=0&&await Notification.requestPermission()!=="granted")throw{say:"Уведомления запрещены. Разреши их для этого сайта в настройках браузера"};
    const m=(await within(nav.serviceWorker.ready,20000)).pushManager,old=await m.getSubscription();
    if(hour<0){if(old){await api("push",{method:"DELETE",body:{endpoint:old.endpoint}});await old.unsubscribe()}}
    else{const sub=old||await within(m.subscribe({userVisibleOnly:true,applicationServerKey:bin((await api("push")).key)}),20000);
      const r=await api("push",{method:"PUT",body:{sub:sub.toJSON(),hour,tz:Intl.DateTimeFormat().resolvedOptions().timeZone}});if(!r.ok)throw{say:"Служба уведомлений не ответила, попробуй ещё раз"}}
    phone.hour=hour;hour<0?localStorage.removeItem(KEY):localStorage.setItem(KEY,hour)}
  catch(e){console.warn("push",e.say||e.message);phone.err=e.say||"Не получилось включить. Проверь интернет"}
  phone.busy=false;tell()}
// вышел из аккаунта: напоминать больше некому
export async function forget(){localStorage.removeItem(KEY);phone.hour=-1;try{await(await(await nav.serviceWorker?.getRegistration())?.pushManager.getSubscription())?.unsubscribe()}catch(e){}}
