import {SEED} from "./words.js";
import {CATALOG,slug} from "./catalog.js";
import {RULES} from "./pages.js";
import {BANK} from "./drills.js";
// Готовая озвучка слов сайта: текст → имя файла в public/voice. Файлы делает design/voice.py, запусти его после правок в words.js, catalog.js и правилах.
export const CLIPS=new Map();
const add=(t,f)=>CLIPS.has(t)||CLIPS.set(t,f);
for(const s of [...SEED,...CATALOG])for(const [id,t,,n=""] of s.cards){add(t,id);
  n.split("\n").forEach((l,i)=>{const p=l.match(/^Plural: (die \S+)/)?.[1];if(p)add(p,id+"-p");else if(/[.?!]$/.test(l)&&!/[а-яё]/i.test(l))add(l,id+"-"+i)})}
// примеры на страницах правил
for(const r of Object.values(RULES))for(const [,t] of r.html().matchAll(/data-t="([^"]+)"/g))add(t,"rule-"+slug(t).replace(/^-|-$/g,""));
// предложения из упражнений к правилам
for(const q of Object.values(BANK).flat())add(q.say,"rule-"+slug(q.say).replace(/^-|-$/g,""));
// голос для своих слов: модель и имя хранилища, куда браузер её кладёт
export const MODEL="https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/medium/de_DE-thorsten-medium.onnx",CACHE="wortschatz-voice";
