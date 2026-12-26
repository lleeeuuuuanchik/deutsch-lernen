// Страницы для поиска: адреса, заголовки, описания и тексты. Одно и то же видят сервер (app.vue), сам сайт (main.js) и карта сайта.
import {SEED} from "./words.js";
import {CATALOG as PACKS} from "./catalog.js";
export const SITE="https://umlautik.ru";
export const CATALOG=[SEED[0],...PACKS,...SEED.slice(1)];
export const LEVELS={A1:"самое нужное",A2:"уверенная основа",B1:"свободнее"};
export const slugOf=p=>p.id.replace(/^seed-/,"");
export const packBy=slug=>CATALOG.find(p=>slugOf(p)===slug);
export const packUrl=p=>"/catalog/"+slugOf(p);
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=(n,a,b,c)=>{const m=n%10,h=n%100;return n+" "+(m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c)};
const words=n=>num(n,"слово","слова","слов"),of=l=>CATALOG.filter(p=>p.level===l),total=ps=>ps.reduce((n,p)=>n+p.cards.length,0);
const ALL=total(CATALOG);
// наборы без ясной темы открываются, но в поиск не идут
const HIDE=["seed-irma","seed-aufgaben"];
// первые слова темы для описания, пока помещаются
const some=cs=>{let t="";for(const c of cs){const x=`${c[1]} (${c[2].split(/[,;]/)[0]})`;if(t&&(t+x).length>110)break;t+=(t&&", ")+x}return t};
const NAME={"seed-start":"Первые немецкие слова","seed-dativ":"Предлоги с Dativ в немецком","seed-dativ-ex":"Предлоги с Dativ: примеры предложений","seed-familie":"Семья и частые глаголы на немецком","seed-beruf":"Профессия, питомцы и внешность на немецком"};
const nameOf=p=>NAME[p.id]||p.title+" на немецком";

const FAQ=[
 ["Сколько стоит?","Нисколько. Все темы, игры и озвучка бесплатные, рекламы нет."],
 ["Нужна ли регистрация?","Нет, учить можно сразу. Аккаунт нужен, чтобы слова и прогресс были на всех твоих устройствах."],
 ["С какого уровня начать?","С нуля подойдёт A1: еда, дом, семья, город. Если простые фразы уже понимаешь, бери A2 или B1."],
 ["Можно ли учить свои слова?","Да. Создай набор или вставь список из Quizlet, Excel или заметок: немецкое слово и перевод распознаются сами."],
 ["Когда слово считается выученным?","Верный ответ отодвигает повторение на 1, 3, 7, 14, 30 и 60 дней, ошибка возвращает слово сразу. Так ты повторяешь его перед тем, как забыть."],
 ["Работает ли без интернета?","Да. После первого открытия страницы и озвучка твоих слов хранятся в браузере."]];
const GAMES=[["Der, die, das","показывает слово, а ты выбираешь артикль. Для окончаний вроде -ung и -chen есть подсказка с правилом"],["Один и много","выбрать форму множественного числа: der Hund, die Hunde"],["Вставь слово","найти пропущенное слово в живом предложении"],["На слух","услышать слово и выбрать перевод, можно включить медленно"],["Собери слово","сложить слово из букв, а длинное из слогов"],["Собери фразу","поставить слова в правильном порядке"],["Молния","60 секунд: верный перевод или нет"],["Подбор","найти пары слово и перевод на время"]];

// ===== о разработчике и конфиденциальность: страница целиком, вместе с заголовком =====
const out=(href,t,c="")=>`<a href="${href}"${c&&` class="${c}"`} target="_blank" rel="noopener">${t}</a>`;
export const TG="https://t.me/lleeeuuuuanchik";
const CONTACTS=[["Сайт","lazarov.ru","https://lazarov.ru/"],["Телеграм","@lleeeuuuuanchik",TG],["WhatsApp","+7 963 179-88-77","https://wa.me/79631798877"],["Телефон","+7 963 179-88-77","tel:+79631798877"],["Почта","levanlazarov20@gmail.com","mailto:levanlazarov20@gmail.com"],["Инстаграм*","@levan.lazarov","https://www.instagram.com/levan.lazarov/"],["Гитхаб","lleeeuuuuanchik","https://github.com/lleeeuuuuanchik"]];
const WORKS=[["Agents Place","Нейросети и ИИ-агенты в одном месте","https://agents-place.com/"],["Dzyrd","Расшифровывает и разбирает звонки колл-центра","https://dzyrd.io/"],["Оболочка","Интернет-магазин косметики","https://obolochkastore.ru/"],["Осетинский календарь","Праздники, обычаи и фамилии на двух языках","https://os-calendar.ru/"]];
const developer=()=>`<section class="devh"><div><span class="tag">О разработчике</span><h1>Привет, я&nbsp;Леван</h1><p>Леван Лазаров, дизайнер и фулстак-разработчик из Тбилиси. Umlautik придумал для себя, чтобы учить немецкий, и сделал сам: дизайн, код, сервер и 3D-картинки.</p><div class="hl">${out("https://lazarov.ru/","Мой сайт lazarov.ru")}${out(TG,"Написать в Телеграм")}</div></div><img src="/img/dev.webp" alt="Леван Лазаров" width="680" height="680"></section>
 <div class="devf"><section><h2>Работаю</h2><p>Пятый год фулстак-разработчик в O2: сайты и веб-сервисы, от интерфейса на Nuxt до серверной части на Laravel.</p></section>
 <section><h2>Преподавал</h2><p>Два года в O2 Школе, частной школе программирования, и полтора в колледже электроники во Владикавказе.</p></section>
 <section><h2>Говорю</h2><p>Русский родной. Немецкий, английский и грузинский на уровне B1.</p></section></div>
 <div class="sec"><h2>Другие проекты</h2></div><div class="devl works">${WORKS.map(([n,t,u])=>out(u,`<b>${n}</b><span>${t}</span>`)).join("")}</div>
 <div class="sec"><h2>Контакты</h2></div><div class="devl">${CONTACTS.map(([n,t,u])=>/^http/.test(u)?out(u,`<span>${n}</span><b>${t}</b>`):`<a href="${u}"><span>${n}</span><b>${t}</b></a>`).join("")}</div>
 <p class="muted small devn">* Принадлежит компании Meta, она признана экстремистской и запрещена в России</p>`;
const privacy=()=>`<article class="card abt priv"><h1>Политика конфиденциальности</h1><p class="lead">Коротко: учиться можно без аккаунта, тогда слова остаются в твоём браузере. Рекламы нет, данные не продаются. Посещения считает Яндекс Метрика, её можно отключить кнопкой ниже.</p>
 <h2>Кто отвечает</h2><p>Леван Лазаров, разработчик сайта. Написать можно в ${out(TG,"Телеграм")} или на <a href="mailto:levanlazarov20@gmail.com">levanlazarov20@gmail.com</a>. Остальные контакты на странице <a href="/developer" data-a="tab" data-to="dev">О разработчике</a>.</p>
 <h2>Что хранится в браузере</h2><p>Твои слова, прогресс, очки, настройки и ответ про куки. До закрытия вкладки ещё и место, на котором ты остановился. Страницы и озвучка сохраняются, чтобы сайт работал без интернета. Всё это можно стереть в настройках браузера.</p>
 <h2>Что хранится в аккаунте</h2><p>Аккаунт нужен, только чтобы слова были на всех устройствах. На сервере лежат:</p><ul><li>логин и отпечаток пароля. Сам пароль не хранится, узнать его по отпечатку нельзя;</li><li>слова, прогресс и настройки;</li><li>наборы, которыми ты поделился. Их видит каждый, у кого есть ссылка;</li><li>если включить напоминания: адрес для уведомлений, час и часовой пояс.</li></ul><p>При входе и регистрации сервер около часа помнит IP-адрес, чтобы никто не подбирал пароли. Сервер арендован у хостинга HostVDS. Резервные копии базы удаляются примерно через две недели.</p>
 <h2>Куки</h2><ul><li><b>Необходимая.</b> Одна кука помнит, что ты вошёл в аккаунт. Живёт 180 дней или до выхода.</li><li><b>Статистика.</b> Куки Яндекс Метрики. Ставятся при открытии сайта, если ты её не отключил.</li></ul>
 <h2>Яндекс Метрика</h2><p>Показывает, какие страницы полезны, а где люди путаются. Метрика получает адреса открытых страниц, откуда ты пришёл, IP-адрес, примерный город, браузер, размер экрана и запись действий: прокрутку, клики, движения мыши. Данные обрабатывает ООО «Яндекс» по своим ${out("https://yandex.ru/legal/confidential/","правилам")}. После отключения счётчик в этом браузере больше не загружается, а его куки удаляются.</p>
 <div class="btns" id="cookset"></div>
 <h2>Кому ещё уходят данные</h2><ul><li>Напоминания доставляет служба уведомлений твоего браузера: Google, Apple, Mozilla или Microsoft.</li><li>Если скачать голос для своих слов, файл придёт с сайта Hugging Face, и он увидит твой IP-адрес. Сами слова никуда не отправляются.</li></ul>
 <h2>Как удалить данные</h2><p>Напиши мне с просьбой удалить аккаунт и укажи логин. Удалю его вместе со словами, из резервных копий он исчезнет ещё примерно через две недели. Так же можно узнать, что о тебе хранится.</p>
 <p class="muted small">Обновлено 26 декабря 2026 года</p></article>`;
const OWN={"/developer":developer,"/privacy":privacy};

// {title, desc, h1, crumbs, pack, level} или null: такой страницы нет в поиске
export function metaOf(path){const m=(title,desc,h1,o={})=>({title,desc,h1,path,...o});
 if(path==="/")return m("Немецкие слова с переводом и озвучкой: учить онлайн | Umlautik",`Учи немецкие слова бесплатно: ${num(CATALOG.length,"тема","темы","тем")} A1, A2 и B1 с переводом, артиклями, примерами и озвучкой. Игры на der, die, das и повторение по расписанию.`,"Немецкие слова с переводом и озвучкой");
 if(path==="/games")return m("Игры на немецкие слова и артикли der, die, das | Umlautik","Бесплатные игры для изучения немецкого: угадай артикль der, die, das, множественное число, слова на слух, собери слово и фразу, подбор пар на время.","Игры для изучения немецких слов");
 if(path==="/catalog")return m("Немецкие слова по темам с переводом: A1, A2, B1 | Umlautik",`${words(ALL)} по темам: еда, дом, семья, город, работа, путешествия. Перевод на русский, артикль, множественное число, пример и озвучка.`,"Немецкие слова по темам",{crumbs:[["/catalog","Темы"]]});
 if(path==="/developer")return m("О разработчике: Леван Лазаров, дизайнер и фулстак | Umlautik","Umlautik сделал Леван Лазаров, дизайнер и фулстак-разработчик из Тбилиси. Чем занимается, другие проекты и контакты: сайт lazarov.ru, Телеграм, почта.","О разработчике",{crumbs:[[path,"О разработчике"]]});
 if(path==="/privacy")return m("Политика конфиденциальности | Umlautik","Какие данные хранит Umlautik, зачем нужны куки и Яндекс Метрика, как отказаться от статистики и удалить аккаунт.","Политика конфиденциальности",{crumbs:[[path,"Конфиденциальность"]]});
 const s=path.match(/^\/catalog\/([a-z0-9-]+)$/)?.[1];if(!s)return null;
 const l=s.toUpperCase();if(Object.hasOwn(LEVELS,l)){const ps=of(l);return m(`Немецкие слова ${l} по темам с переводом | Umlautik`,`Немецкие слова уровня ${l}: ${num(ps.length,"тема","темы","тем")}, ${words(total(ps))} с переводом, артиклями, примерами предложений и озвучкой. Учи карточками и играми бесплатно.`,`Немецкие слова уровня ${l}`,{level:l,crumbs:[["/catalog","Темы"],[path,l]]})}
 const p=packBy(s);if(!p||HIDE.includes(p.id))return null;const h=nameOf(p);
 return m(`${h}: ${words(p.cards.length)} с переводом (${p.level}) | Umlautik`,`${h}: ${some(p.cards)} и другие. Уровень ${p.level}, с примерами и озвучкой.`,h,{pack:p,level:p.level,crumbs:[["/catalog","Темы"],["/catalog/"+p.level.toLowerCase(),p.level],[path,p.title]]})}
export const INDEX=["/","/games","/catalog",...Object.keys(LEVELS).map(l=>"/catalog/"+l.toLowerCase()),...CATALOG.filter(p=>!HIDE.includes(p.id)).map(packUrl),...Object.keys(OWN)];

const links=ps=>`<p class="tlinks">${ps.map(p=>`<a href="${packUrl(p)}" data-a="pack" data-id="${p.id}">${esc(p.title)}</a>`).join("")}</p>`;
const lvl=(l,t)=>`<a href="/catalog/${l.toLowerCase()}" data-a="cat" data-v="${l}">${t}</a>`;
const why=(q,a)=>`<details class="why"><summary>${q}</summary><p>${a}</p></details>`;
// текст внизу страницы, виден всем
export function about(path){const m=metaOf(path);if(!m)return"";if(OWN[path])return OWN[path]();
 if(path==="/")return`<div class="sec"><h2>Как это работает</h2></div><div class="how">
  <section class="h-num"><h3>${words(ALL)} по темам</h3><p>У каждого перевод, пример и озвучка, у существительных артикль и множественное число.</p><div class="hl">${Object.keys(LEVELS).map(l=>lvl(l,"Слова "+l)).join("")}</div></section>
  <section class="h-art"><h3>Артикль видно по цвету</h3><p>Запоминаешь слово сразу с его родом.</p><div class="hc" lang="de"><span class="c-der"><b>der</b>Hund</span><span class="c-die"><b>die</b>Katze</span><span class="c-das"><b>das</b>Haus</span></div></section>
  <section class="h-rep"><h3>Повторение в нужный день</h3><p>Ответил верно, слово вернётся позже. Ошибся, вернётся сразу.</p><ol class="hd" aria-label="Через сколько дней вернётся слово">${[1,3,7,14,30,60].map((d,i)=>`<li style="--n:${i}"><b>${d}</b></li>`).join("")}</ol><small>дней до следующего повторения</small></section>
  <section class="h-game"><h3>Восемь игр вместо зубрёжки</h3><p>Артикли, слова на слух, сборка слов и фраз, гонка на 60 секунд.</p><div class="hl"><a href="/games" data-a="tab" data-to="games">Посмотреть игры</a></div><img src="/img/games/flash.webp" alt="" width="720" height="540" loading="lazy"></section></div>
  <div class="sec"><h2>Вопросы и ответы</h2></div><div class="whys faq">${FAQ.map(x=>why(...x)).join("")}</div>`;
 if(path==="/games")return`<div class="sec"><h2>Чему учат игры</h2></div><div class="card abt"><ul>${GAMES.map(([n,t])=>`<li><b>${n}</b>: ${t}.</li>`).join("")}</ul><p>Игры берут слова из твоих наборов. Нет своих? Выбери <a href="/catalog" data-a="cat">готовые темы</a>.</p></div>`;
 if(m.pack){const rest=of(m.level).filter(p=>p!==m.pack&&!HIDE.includes(p.id));return`<div class="sec"><h2>Другие темы ${m.level}</h2></div>${links(rest)}`}
 return`<div class="card abt"><p>${m.level?`Слова уровня ${m.level}: ${num(of(m.level).length,"тема","темы","тем")}, ${words(total(of(m.level)))}.`:`Всего ${num(CATALOG.length,"тема","темы","тем")} и ${words(ALL)}: ${lvl("A1","A1")} для начинающих, ${lvl("A2","A2")} для тех, кто уже понимает простые фразы, ${lvl("B1","B1")} для разговора на любые темы.`} У каждого слова есть перевод на русский, пример предложения и озвучка, у существительных артикль и множественное число. Добавь тему себе и учи её карточками, тестом или в играх.</p></div>`}

// ===== то, что отдаёт сервер до запуска сайта =====
export function serverHtml(path){const m=metaOf(path);if(!m)return"";
 const list=ps=>`<ul>${ps.map(p=>`<li><a href="${packUrl(p)}">${esc(p.title)}</a>: ${words(p.cards.length)}, ${p.cards.slice(0,3).map(c=>esc(c[1])).join(", ")}</li>`).join("")}</ul>`;
 const body=m.pack?`<p>Уровень ${m.level}, ${words(m.pack.cards.length)} с переводом, примерами и озвучкой.</p><dl>${m.pack.cards.map(c=>`<dt lang="de">${esc(c[1])}</dt><dd>${esc(c[2])}${c[3]?`<br>${esc(c[3]).replace(/^Plural: /m,"мн. ч. ").replace(/\n/g,"<br>")}`:""}</dd>`).join("")}</dl>`
  :path.startsWith("/catalog")?(m.level?[m.level]:Object.keys(LEVELS)).map(l=>`<h2>Уровень ${l}: ${LEVELS[l]}</h2>${list(of(l))}`).join(""):"";
 return`<header><a href="/">Umlautik</a> <nav><a href="/catalog">Темы</a> <a href="/games">Игры</a></nav></header><main>${OWN[path]?"":`<h1>${esc(m.h1)}</h1>`}${body}${about(path)}</main><footer><a href="/developer">О разработчике</a> <a href="/privacy">Политика конфиденциальности</a></footer>`}

export function ldOf(path){const m=metaOf(path);if(!m)return null;const u=SITE+path,org={"@id":SITE+"/#author"};
 const who={"@type":"Person",...org,name:"Леван Лазаров",url:"https://lazarov.ru/"},g=[{"@type":path==="/developer"?"ProfilePage":"WebPage","@id":u+"#page",url:u,name:m.h1,description:m.desc,inLanguage:"ru",isPartOf:{"@id":SITE+"/#website"}}];
 if(path==="/")g.push({"@type":"WebSite","@id":SITE+"/#website",url:SITE+"/",name:"Umlautik",inLanguage:"ru",publisher:org},who,
  {"@type":"WebApplication","@id":SITE+"/#app",name:"Umlautik",url:SITE+"/",description:m.desc,applicationCategory:"EducationalApplication",operatingSystem:"Любая, в браузере",image:SITE+"/og.png",inLanguage:"ru",author:org,isAccessibleForFree:true,offers:{"@type":"Offer",price:0,priceCurrency:"RUB"}},
  {"@type":"FAQPage","@id":SITE+"/#faq",mainEntity:FAQ.map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))});
 if(path==="/developer"){g[0].mainEntity=org;g.push({...who,alternateName:"Levan Lazarov",jobTitle:"Дизайнер и фулстак-разработчик",image:SITE+"/img/dev.webp",knowsLanguage:["ru","de","en","ka"],sameAs:[TG,"https://github.com/lleeeuuuuanchik","https://www.instagram.com/levan.lazarov/"]})}
 if(m.crumbs)g.push({"@type":"BreadcrumbList",itemListElement:[["/","Umlautik"],...m.crumbs].map(([p,n],i)=>({"@type":"ListItem",position:i+1,name:n,item:SITE+p}))});
 if(m.pack)g.push({"@type":"LearningResource",name:m.h1,url:u,description:m.desc,learningResourceType:"Список слов",educationalLevel:m.level,teaches:"Немецкий язык",inLanguage:["de","ru"],isAccessibleForFree:true,author:org});
 else if(path.startsWith("/catalog"))g.push({"@type":"ItemList",itemListElement:CATALOG.filter(p=>!HIDE.includes(p.id)&&(!m.level||p.level===m.level)).map((p,i)=>({"@type":"ListItem",position:i+1,name:p.title,url:SITE+packUrl(p)}))});
 return{"@context":"https://schema.org","@graph":g}}
