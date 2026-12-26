import {SEED} from "./words.js";
import {CATALOG} from "./catalog.js";
// Готовая озвучка слов сайта: текст → имя файла в public/voice. Файлы делает design/voice.py, запусти его после правок в words.js и catalog.js.
export const CLIPS=new Map();
const add=(t,f)=>CLIPS.has(t)||CLIPS.set(t,f);
for(const s of [...SEED,...CATALOG])for(const [id,t,,n=""] of s.cards){add(t,id);
  n.split("\n").forEach((l,i)=>{const p=l.match(/^Plural: (die \S+)/)?.[1];if(p)add(p,id+"-p");else if(/[.?!]$/.test(l)&&!/[а-яё]/i.test(l))add(l,id+"-"+i)})}
// голос для своих слов: модель и имя хранилища, куда браузер её кладёт
export const MODEL="https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx",CACHE="wortschatz-voice";
