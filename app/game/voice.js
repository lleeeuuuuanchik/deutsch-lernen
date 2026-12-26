import {CLIPS,MODEL,CACHE} from "./clips.js";
// Порядок: готовая запись → голос, скачанный в браузер → системный немецкий голос.
export const VOICE_MB=96; // модель 63 + словарь произношения 18 + сам движок 15
const sys="speechSynthesis" in globalThis;
// state: "" не скачан, "load" качается, "on" готов; known: хранилище уже проверено
export const voice={state:"",pct:0,known:false,can:"caches" in globalThis&&"Worker" in globalThis&&"WebAssembly" in globalThis,err:false};
export const hasClip=t=>CLIPS.has(t.trim());
export const clipUrl=t=>`/voice/${CLIPS.get(t.trim())}.mp3`;
export const canSay=t=>hasClip(t)||voice.state==="on"||sys;

let worker,n=0,onChange=()=>{};const wait=new Map(),made=new Map();
export const onVoice=f=>{onChange=f};
function ask(text){worker??=(()=>{const w=new Worker(new URL("./tts.worker.js",import.meta.url),{type:"module"});
    w.onmessage=({data:d})=>{if(d.got){const p=Math.min(99,Math.round(d.got/VOICE_MB/1e4));if(p!==voice.pct){voice.pct=p;if(voice.state==="load")onChange()}return}
      const p=wait.get(d.id);wait.delete(d.id);d.err?p.no(Error(d.err)):p.ok(d.blob)};
    w.onerror=()=>{for(const p of wait.values())p.no(Error("worker"));wait.clear();worker=null};return w})();
  return new Promise((ok,no)=>{wait.set(++n,{ok,no});worker.postMessage({id:n,text})})}
export async function getVoice(){if(voice.state)return;voice.state="load";voice.pct=0;voice.err=false;onChange();
  try{await ask("");voice.state="on";navigator.storage?.persist?.()}catch(e){console.warn("voice",e);voice.state="";voice.err=true}onChange()}
export async function dropVoice(){worker?.terminate();worker=null;wait.clear();made.clear();await caches.delete(CACHE);voice.state="";onChange()}
if(voice.can)caches.open(CACHE).then(c=>c.match(MODEL)).then(r=>{if(r&&!voice.state)voice.state="on";voice.known=true;onChange()}).catch(()=>{voice.can=false});

// лучший из установленных немецких голосов: сетевые и «улучшенные» звучат живее, а Eddy и компания на Mac совсем роботы
const best=()=>speechSynthesis.getVoices().filter(v=>/^de/i.test(v.lang)).sort((a,b)=>rate(b)-rate(a))[0],
  rate=v=>(/premium|enhanced|natural|neural|siri|google/i.test(v.name)?4:0)+(/^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i.test(v.name)?-4:0)+(/^de.DE/i.test(v.lang)?1:0);
if(sys)try{speechSynthesis.getVoices()}catch(e){} // список грузится заранее
function sysSay(t,slow){if(!sys)return;const u=new SpeechSynthesisUtterance(t),v=best();if(v)u.voice=v;u.lang="de-DE";u.rate=slow?.55:.9;speechSynthesis.speak(u)}

const au=new Audio();let said="",saidAt=0,turn=0;
// slow задают кнопки со своей черепахой; без него второе нажатие за 4 секунды повторяет медленно
export async function speak(t,slow){t=t.trim();if(!t)return;const my=++turn;slow??=said===t&&Date.now()-saidAt<4000;said=slow?"":t;saidAt=Date.now();
  au.pause();if(sys)speechSynthesis.cancel();
  const play=src=>{if(my!==turn)return;au.src=src;au.preservesPitch=true;au.defaultPlaybackRate=au.playbackRate=slow?.65:1;return au.play()};
  // запрет автозвука и прерывание новым словом не повод включать запасной голос
  const fine=e=>e?.name==="NotAllowedError"||e?.name==="AbortError";
  if(CLIPS.has(t))try{return await play(`/voice/${CLIPS.get(t)}.mp3`)}catch(e){if(fine(e))return}
  if(voice.state==="on")try{if(!made.has(t))made.set(t,URL.createObjectURL(await ask(t)));return await play(made.get(t))}catch(e){if(fine(e))return;console.warn("voice",e)}
  if(my===turn)sysSay(t,slow)}
