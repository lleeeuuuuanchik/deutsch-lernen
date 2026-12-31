// Слоги для «Собери слово»: ge·schwin·dig·keit. Приставка и суффикс отдельно, в остальном к следующему слогу уходит одна согласная.
// ponytail: чужое составное слово может разрезаться не по стыку корней; полный словарь переносов весит десятки килобайт
// составные и заимствованные слова каталога, где правило ошибается: сверены со словарём переносов TeX
const KNOWN=new Map("früh·stück rat·haus mit·tag·es·sen abend·es·sen kühl·schrank uni·ver·si·tät bi·blio·thek re·stau·rant zen·trum geld·au·to·mat pro·gram·mie·rer schau·spie·ler schild·krö·te hal·te·stel·le ge·ra·de·aus fo·to·gra·fie·ren mut·ter·spra·che wo·chen·en·de ges·tern pull·over haus·auf·ga·be blei·stift ku·gel·schrei·ber um·welt·freund·lich stu·di·um selbst·stän·dig un·ter·bre·chen ener·gie be·geg·nen wi·der·spre·chen".split(" ").map(x=>[x.replace(/·/g,""),x.split("·")]));
// sch, ch, ck, ph, th, qu звучат как одна согласная: на время разбора это один служебный знак
const DI=["sch","ch","ck","ph","th","qu"],pack=w=>DI.reduce((s,d,i)=>s.replaceAll(d,String.fromCharCode(0xE000+i)),w),open=w=>w.replace(/[\uE000-\uE005]/g,x=>DI[x.charCodeAt()-0xE000]);
const V="[aeiouäöüy]",C="[^aeiouäöüy]";
// после другой согласной эти пары начинают слог вместе: kran·ken·schwes·ter, ar·beits·platz
const ON="(?:\\uE000[rlwmn]|sp[rl]?|[bfkp][rl]|(?<!n)g[rl]|[dt]r)";
const SYL=new RegExp(`${C}*(?:(?:au|äu|eu|ei)(?=e)|${V}+)(?:(?=${C}?${V})|${C}+$|${C}+(?=${ON}${V})|${C}+?(?=${C}${V}))?`,"g");
const PRE=/^(über|unter|wieder|wider|zusammen|zurück|statt|teil|na\uE001|auf|aus|ein|mit|vor|ver|zer|ent|emp|miss|her|hin|be|ge|er|an|ab|um|un|zu)/;
const SUF=/(\uE000aft|heit|keit|li\uE001|los|sam|bar|haft|ling|\uE001en|nis|zimmer|haus)$/;
const has=w=>/[aeiouäöüy]/.test(w);
const plain=w=>{const p=w.match(SYL);return p?.join("")===w?p:[w]};
function cut(w){const s=w.match(SUF);if(s&&s.index>1&&has(w.slice(0,s.index)))return[...cut(w.slice(0,s.index)),...plain(s[0])];
  // после приставки должно остаться слово: gehen, erste, anders не режем
  const p=w.match(PRE)?.[0],r=p&&w.slice(p.length);
  return r?.length>3&&has(r)&&!/^(?:ng|nn|ss|mm|nd|nt|r[^aeiouäöüy]|t[^aeiouäöüyr])/.test(r)?[...plain(p),...cut(r)]:plain(w)}
export function syllables(word){const w=word.toLowerCase();if(KNOWN.has(w))return KNOWN.get(w).slice();
  const p=cut(pack(w)).map(open);
  // одна гласная в начале отдельным слогом не стоит: über, а не ü·ber
  if(p.length>1&&p[0].length===1)p.splice(0,2,p[0]+p[1]);return p}
// из чего собирать: короткое слово и слово в один слог из букв, остальные из слогов
export const pieces=w=>{if(w.length<7)return[...w];const p=syllables(w);return p.length>1?p:[...w]};
