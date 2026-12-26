// Озвучка своих слов прямо в браузере: движок Piper, голос Thorsten.
// piper_phonemize переводит текст в звуки речи, onnxruntime делает из них запись.
import * as ort from "onnxruntime-web/wasm";
import createPhonemize from "@diffusionstudio/piper-wasm/build/piper_phonemize.js";
import {CACHE} from "./clips.js";
import {FILES} from "./voicefiles.js";

ort.env.wasm.numThreads=1;
// один раз из сети, дальше из хранилища браузера; недокачанное не сохраняется
async function load(url,onPart){const box=await caches.open(CACHE),hit=await box.match(url);if(hit)return hit.arrayBuffer();
  const r=await fetch(url);if(!r.ok)throw Error(url+" "+r.status);
  const all=+r.headers.get("content-length")||0,parts=[];let got=0;
  for(const rd=r.body.getReader();;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onPart?.(got)}
  if(all&&!r.headers.get("content-encoding")&&got<all)throw Error("обрыв "+url);
  const b=new Blob(parts);await box.put(url,new Response(b));return b.arrayBuffer()}

let ready;
const init=()=>ready??=(async()=>{const g=[0,0,0],part=i=>n=>{g[i]=n;postMessage({got:g[0]+g[1]+g[2]})};
  const [cfg,model,wasm,data,rt]=await Promise.all(FILES.map((f,i)=>load(f,{1:part(0),3:part(1),4:part(2)}[i])));
  ort.env.wasm.wasmBinary=rt;
  const session=await ort.InferenceSession.create(model,{executionProviders:["wasm"]});
  return{cfg:JSON.parse(new TextDecoder().decode(cfg)),session,wasm:URL.createObjectURL(new Blob([wasm],{type:"application/wasm"})),data:URL.createObjectURL(new Blob([data]))}})().catch(e=>{ready=null;throw e});

const phonemes=(e,text)=>new Promise((ok,no)=>createPhonemize({print:s=>ok(JSON.parse(s).phoneme_ids),printErr:s=>no(Error(s)),locateFile:f=>f.endsWith(".wasm")?e.wasm:f.endsWith(".data")?e.data:f})
  .then(m=>m.callMain(["-l",e.cfg.espeak.voice,"--input",JSON.stringify([{text}]),"--espeak_data","/espeak-ng-data"])).catch(no));

function wav(pcm,rate){const v=new DataView(new ArrayBuffer(44+pcm.length*2)),s=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt()));
  s(0,"RIFF");v.setUint32(4,36+pcm.length*2,true);s(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,"data");v.setUint32(40,pcm.length*2,true);
  let max=.01;for(const x of pcm)max=Math.max(max,Math.abs(x));
  pcm.forEach((x,i)=>v.setInt16(44+i*2,x/max*26000,true));return new Blob([v],{type:"audio/wav"})}

// 0.4, 1.2, 0.4: ровнее и чуть медленнее, чем по умолчанию, короткие слова так разборчивее
async function say(text){const e=await init(),ids=await phonemes(e,/[.?!]$/.test(text)?text:text+".");
  const out=await e.session.run({input:new ort.Tensor("int64",BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor("int64",BigInt64Array.of(BigInt(ids.length)),[1]),scales:new ort.Tensor("float32",Float32Array.of(.4,1.2,.4),[3])});
  return wav(out.output.data,e.cfg.audio.sample_rate)}

// по одному: сессия не умеет два запуска сразу
let line=Promise.resolve();
onmessage=({data:{id,text}})=>{line=line.then(async()=>{try{postMessage({id,blob:text?await say(text):(await init(),null)})}catch(e){postMessage({id,err:String(e?.message||e)})}})};
