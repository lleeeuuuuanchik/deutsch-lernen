// Страницы для поиска: адреса, заголовки, описания и тексты. Одно и то же видят сервер (app.vue), сам сайт (main.js) и карта сайта.
import {SEED} from "./words.js";
import {CATALOG as PACKS} from "./catalog.js";
import {genOf} from "./genitive.js";
import {esc,de,ws,tile,part,drillCard,GRAMMAR} from "./grammar.js";
export {esc};
export const SITE="https://umlautik.ru";
export const CATALOG=[SEED[0],...PACKS,...SEED.slice(1)];
export const LEVELS={A1:"самое нужное",A2:"уверенная основа",B1:"свободнее"};
export const slugOf=p=>p.id.replace(/^seed-/,"");
export const packBy=slug=>CATALOG.find(p=>slugOf(p)===slug);
export const packUrl=p=>"/catalog/"+slugOf(p);
const num=(n,a,b,c)=>{const m=n%10,h=n%100;return n+" "+(m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c)};
const words=n=>num(n,"слово","слова","слов"),of=l=>CATALOG.filter(p=>p.level===l),total=ps=>new Set(ps.flatMap(p=>p.cards.map(c=>c[1]))).size;
// частые глаголы есть в нескольких темах, считаем их один раз
const ALL=total(CATALOG);
// наборы без ясной темы открываются, но в поиск не идут
const HIDE=["seed-irma","seed-aufgaben"];
// первые слова темы для описания, пока помещаются
const some=cs=>{let t="";for(const c of cs){const x=`${c[1]} (${c[2].split(/[,;]/)[0]})`;if(t&&(t+x).length>110)break;t+=(t&&", ")+x}return t};
const NAME={"seed-start":"Первые немецкие слова","seed-dativ":"Предлоги с Dativ в немецком","seed-dativ-ex":"Предлоги с Dativ: примеры предложений","seed-familie":"Семья на немецком","a1-tiere":"Питомцы и другие животные на немецком","a1-leute":"Знакомство на немецком"};
const nameOf=p=>NAME[p.id]||(/^st-ei|^st-[iea]/.test(p.id)?p.title.replace("Сильные","Сильные немецкие"):/^(st|gov)-/.test(p.id)?p.title.replace(/^Глаголы/,"Немецкие глаголы").replace("Неправильные","Неправильные немецкие"):"")||p.title+" на немецком";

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
 <h2>Что хранится в аккаунте</h2><p>Аккаунт нужен, только чтобы слова были на всех устройствах. На сервере лежат:</p><ul><li>логин и отпечаток пароля. Сам пароль не хранится, узнать его по отпечатку нельзя;</li><li>слова, прогресс и настройки;</li><li>наборы, которыми ты поделился. Их видит каждый, у кого есть ссылка;</li><li>почта, если ты её добавил. Нужна только для восстановления пароля;</li><li>если включить напоминания: адрес для уведомлений, час и часовой пояс.</li></ul><p>При входе и регистрации сервер около часа помнит IP-адрес, чтобы никто не подбирал пароли. Сервер арендован у хостинга HostVDS. Резервные копии базы удаляются примерно через две недели.</p>
 <h2>Куки</h2><ul><li><b>Необходимая.</b> Одна кука помнит, что ты вошёл в аккаунт. Живёт 180 дней или до выхода.</li><li><b>Статистика.</b> Куки Яндекс Метрики. Ставятся при открытии сайта, если ты её не отключил.</li></ul>
 <h2>Яндекс Метрика</h2><p>Показывает, какие страницы полезны, а где люди путаются. Метрика получает адреса открытых страниц, откуда ты пришёл, IP-адрес, примерный город, браузер, размер экрана и запись действий: прокрутку, клики, движения мыши. Ещё сайт сообщает ей, как идёт учёба: какая тема, тренировка или игра начата и закончена, сколько ответов верных, сколько дней подряд и слов выучено. В этих сообщениях нет твоих ответов, своих слов, названий своих наборов, логина и почты. То, что ты вводишь в поля, скрыто и в записи действий. Данные обрабатывает ООО «Яндекс» по своим ${out("https://yandex.ru/legal/confidential/","правилам")}. После отключения счётчик в этом браузере больше не загружается, а его куки удаляются.</p>
 <div class="btns" id="cookset"></div>
 <h2>Кому ещё уходят данные</h2><ul><li>Письма для восстановления пароля доставляет сервис Resend. Он получает твою почту и текст письма, где есть логин.</li><li>Напоминания доставляет служба уведомлений твоего браузера: Google, Apple, Mozilla или Microsoft.</li><li>Если скачать голос для своих слов, файл придёт с сайта Hugging Face, и он увидит твой IP-адрес. Сами слова никуда не отправляются.</li><li>Если решишь <a href="/support" data-a="tab" data-to="sup">поддержать сайт</a>, перевод пройдёт на странице Т-Банка. Данных карты сайт не получает.</li></ul>
 <h2>Как удалить данные</h2><p>Открой <a href="/profile" data-a="tab" data-to="me">профиль</a> и нажми «Удалить аккаунт». Логин, почта, слова и прогресс сотрутся сразу, из резервных копий исчезнут примерно через две недели. Если не получается войти или хочешь узнать, что о тебе хранится, напиши мне.</p>
 <p class="muted small">Обновлено 27 декабря 2026 года</p></article>`;
// сбор в Т-Банке. Другая ссылка: поменяй здесь
const PAY="https://t.tb.ru/pm_short/6n2cpmsomA8";
const support=()=>`<section class="today seth"><div><h1 class="n">Поддержать Umlautik</h1><p class="meta">Сайт бесплатный и без рекламы. Если он тебе помогает, можешь перевести любую сумму</p><a class="btn big" href="${PAY}" target="_blank" rel="noopener" data-pay>Перевести через Т‑Банк</a></div><img src="/img/sets/rocket.webp" alt="" width="480" height="360"></section>
 <div class="card abt"><h2>Куда пойдут деньги</h2><p>На сервер, домен и новые темы.</p><h2>Как это работает</h2><ul><li>Откроется страница Т-Банка, получатель: Леван Л., автор сайта.</li><li>Сбор там называется «Сбор на школьные нужды»: изменить название в банке нельзя. Деньги идут на Umlautik.</li><li>Данные карты вводятся только там. Umlautik их не видит.</li><li>Это добровольная помощь, а не покупка: все возможности сайта открыты и без неё.</li></ul></div>
 <div class="card abt"><h2>Можно помочь и без денег</h2><p>Расскажи о сайте тем, кто учит немецкий. А если нашёл ошибку или не хватает темы, ${out(TG,"напиши мне в Телеграм")}.</p></div>`;
const OWN={"/developer":developer,"/privacy":privacy,"/support":support};

// ===== правила: der, die, das, множественное число, Dativ. Склонение и порядок слов лежат в grammar.js =====
// сколько таких слов в наших темах: считаем, а не выдумываем
const NOUNS=[...new Set(CATALOG.flatMap(p=>p.cards.filter(c=>/^(der|die|das) \S+$/.test(c[1])&&!/Только множественное/.test(c[3]||"")).map(c=>c[1])))];
const share=(end,art)=>{const l=NOUNS.filter(w=>w.endsWith(end));return[l.filter(w=>w.startsWith(art)).length,l.length]};
const [E1,E2]=share("e","die"),[U1,U2]=share("ung","die");
export const RULES={
"der-die-das":{name:"Der, die, das",sub:"как угадать артикль",
 title:"Der, die, das: как определить артикль в немецком | Umlautik",h1:"Der, die, das: как определить артикль",
 desc:"Как определить род немецкого слова по окончанию и смыслу: -ung, -heit и -keit всегда die, -chen всегда das, -ling всегда der. Исключения и упражнения.",
 html:()=>`<div class="card abt"><p>Род немецкого слова не совпадает с русским: <b>das Mädchen</b> (девочка) среднего рода, <b>der Löffel</b> (ложка) мужского. Но часто его выдаёт окончание. Нажми на слово, чтобы его услышать.</p></div>
 ${part("Окончания, которые не подводят")}<div class="rgs">
 ${tile("die","-ung -heit -keit -schaft","Всегда <b>die</b>, если это именно окончание. В наших темах слов на -ung "+U2+", и "+(U1===U2?"все":U1)+" с die.",ws(["die Wohnung","квартира"],["die Freiheit","свобода"],["die Möglichkeit","возможность"],["die Freundschaft","дружба"]))}
 ${tile("die","-tät -ion -ie -ik","Тоже <b>die</b>. Чаще всего это слова, похожие на русские.",ws(["die Universität","университет"],["die Information","информация"],["die Familie","семья"],["die Musik","музыка"]))}
 ${tile("das","-chen -lein","Уменьшительные, всегда <b>das</b>, даже про людей.",ws(["das Mädchen","девочка"],["das Brötchen","булочка"]))}
 ${tile("der","-ling -ismus","Всегда <b>der</b>.",ws(["der Frühling","весна"],["der Tourismus","туризм"]))}</div>
 ${part("Окончания, которые почти не подводят")}<div class="rgs">
 ${tile("die","-e","Обычно <b>die</b>: в наших темах так у "+E1+" слов из "+E2+". Не подходит к мужчинам и ещё к нескольким частым словам.",ws(["die Katze","кошка"],["die Straße","улица"])+`<p class="ex">Исключения:</p>`+ws("der Käse","der Kollege","das Auge","das Ende"))}
 ${tile("das","-um -ment -nis","Обычно <b>das</b>.",ws(["das Museum","музей"],["das Medikament","лекарство"],["das Zeugnis","диплом, свидетельство"])+`<p class="ex">Исключения:</p>`+ws("der Moment","die Erlaubnis"))}
 ${tile("der","-er","Кто-то или что-то, что делает действие, это <b>der</b>. В остальных словах на -er бывает любой род.",ws(["der Lehrer","учитель"],["der Computer","компьютер"])+`<p class="ex">Другой род:</p>`+ws("das Fenster","die Butter"))}</div>
 ${part("Подсказка по смыслу")}<div class="rgs">
 ${tile("der","Tage, Monate, Wetter","Дни недели, месяцы, времена года и почти все осадки: <b>der</b>.",ws(["der Montag","понедельник"],["der Sommer","лето"],["der Regen","дождь"],["der Schnee","снег"]))}
 ${tile("die","-in","Женщины по профессии и национальности: <b>die</b>.",ws(["die Lehrerin","учительница"],["die Ärztin","врач"]))}
 ${tile("das","essen → das Essen","Глагол, ставший существительным, всегда <b>das</b>.",ws(["das Essen","еда"],["das Vertrauen","доверие"]))}</div>
 ${part("Составное слово")}<div class="card abt"><p>Артикль берут у последней части, она главная. <b>Das Haus</b> + <b>die Tür</b> = <b>die Haustür</b>, входная дверь. А <b>die Tür</b> + <b>der Schlüssel</b> = <b>der Türschlüssel</b>, ключ от двери.</p><p>Для остальных слов правила нет, их учат сразу с артиклем. На сайте у каждого рода свой цвет: <b class="g-der">der синий</b>, <b class="g-die">die красный</b>, <b class="g-das">das зелёный</b>. Цвет запоминается сам.</p></div>`},
"plural":{name:"Множественное число",sub:"пять способов и артикль",
 title:"Множественное число в немецком: окончания и примеры | Umlautik",h1:"Множественное число в немецком",
 desc:"Как образовать множественное число в немецком: пять способов с примерами и озвучкой. Окончания -e, -er, -en, -s, умлаут и слова без окончания, артикль die.",
 html:()=>`<div class="card abt"><p>Артикль во множественном числе один на всех: <b class="g-die">die</b>. Der Hund, но <b>die Hunde</b>. Само слово меняется одним из пяти способов, и угадать его часто помогает род.</p></div>
 ${part("Пять способов")}<div class="rgs">
 ${tile("die","-n, -en","Почти все слова с <b>die</b>. После -in буква n удваивается: Lehrerin, Lehrerinnen.",ws(["die Katzen","кошки"],["die Wohnungen","квартиры"],["die Straßen","улицы"]))}
 ${tile("der","-e, часто с умлаутом","Большинство слов с <b>der</b> и многие с <b>das</b>. Буквы a, o, u часто превращаются в ä, ö, ü.",ws(["die Hunde","собаки"],["die Stühle","стулья"],["die Jahre","годы"]))}
 ${tile("das","-er","Короткие слова с <b>das</b> и несколько с <b>der</b>. Если в слове есть a, o или u, появляется умлаут.",ws(["die Kinder","дети"],["die Häuser","дома"],["die Bücher","книги"]))}
 ${tile("der","без окончания","Слова с <b>der</b> и <b>das</b> на -er, -el, -en и все на -chen. Иногда меняется только гласная.",ws(["die Lehrer","учителя"],["die Fenster","окна"],["die Äpfel","яблоки"],["die Gärten","сады"]))}
 ${tile("das","-s","Слова из других языков и слова на -a, -i, -o, -y.",ws(["die Autos","машины"],["die Hobbys","хобби"],["die Hotels","отели"]))}</div>
 ${part("Что запомнить отдельно")}<div class="card abt"><ul><li>Некоторые слова меняют конец: das Museum, <b>die Museen</b>; das Konto, <b>die Konten</b>; die Firma, <b>die Firmen</b>.</li><li>Есть слова только во множественном числе: <b>die Eltern</b> (родители), <b>die Leute</b> (люди).</li><li>А эти обычно стоят в единственном: <b>das Obst</b> (фрукты), <b>die Milch</b> (молоко), <b>das Wetter</b> (погода).</li><li>После предлогов с Dativ добавляется ещё -n: <b>mit den Kindern</b>. Не нужно, если слово уже кончается на -n или -s.</li></ul></div>`},
...GRAMMAR,
"dativ":{name:"Предлоги с Dativ",sub:"aus, bei, mit, nach, seit, von, zu",
 title:"Предлоги с Dativ: aus, bei, mit, nach, seit, von, zu | Umlautik",h1:"Предлоги с Dativ в немецком",
 desc:"Семь немецких предлогов, после которых всегда Dativ: aus, bei, mit, nach, seit, von, zu. Как меняется артикль, слияния beim, vom, zum, zur и примеры с озвучкой.",
 html:()=>`<div class="card abt"><p>После <b>aus, bei, mit, nach, seit, von, zu</b> всегда стоит Dativ, какой бы ни был вопрос. Меняется артикль, а во множественном числе и само слово.</p></div>
 ${part("Как меняется артикль")}<div class="rgs r4">
 ${tile("der","der → dem","ein → einem",ws(["mit dem Bus","на автобусе"]))}
 ${tile("die","die → der","eine → einer",ws(["mit der Katze","с кошкой"]))}
 ${tile("das","das → dem","ein → einem",ws(["mit dem Auto","на машине"]))}
 ${tile("pl","die → den + n","множественное число",ws(["mit den Kindern","с детьми"]))}</div>
 ${part("Семь предлогов")}<div class="rgs">${CATALOG.find(p=>p.id==="seed-dativ").cards.map(c=>{const l=c[3].split("\n"),ex=l.filter(x=>/[.?!]$/.test(x)&&!/[а-яё]/i.test(x));return`<section class="rg"><h3 lang="de">${c[1]}</h3><p>${esc(c[2])}</p>${ws(...ex)}</section>`}).join("")}</div>
 ${part("Слияния")}<div class="card abt"><ul><li>bei + dem = <b>beim</b>: beim Arzt, у врача</li><li>von + dem = <b>vom</b>: vom Bahnhof, с вокзала</li><li>zu + dem = <b>zum</b>, zu + der = <b>zur</b>: zum Arzt, zur Arbeit</li></ul></div>
 ${part("Где чаще всего ошибаются")}<div class="card abt"><ul><li><b>nach</b> или <b>zu</b>? В город или страну без артикля: nach Berlin. К человеку, на работу, в учреждение: zum Arzt, zur Arbeit.</li><li><b>nach Hause</b> значит «домой», а <b>zu Hause</b> значит «дома».</li><li><b>aus</b> или <b>von</b>? Изнутри и откуда родом: aus dem Haus, aus Deutschland. От человека или места: von meiner Mutter, vom Bahnhof.</li><li>Предлоги <b>in, an, auf</b> и ещё шесть требуют Dativ только на вопрос «где?». На вопрос «куда?» после них стоит Akkusativ: <a href="/rules/wechsel" data-a="rule" data-v="wechsel">где или куда</a>.</li></ul></div>
 <p class="tlinks"><a href="/catalog/dativ" data-a="pack" data-id="seed-dativ">Выучить предлоги карточками</a><a href="/catalog/dativ-ex" data-a="pack" data-id="seed-dativ-ex">Примеры предложений</a></p>`}};
// таблицы собираются из тем verbs.js
const packs=k=>CATALOG.filter(p=>p.id.startsWith(k)),forms=c=>c[3].split("\n")[0].match(/^(?:(e[rs] [^,]+), )?([^–]+) – (.+)$/);
const say=t=>`<button class="vsay" data-a="say" data-t="${esc(t)}" lang="de">${esc(t)}</button>`;
const more=k=>`<p class="tlinks">${packs(k).map(p=>`<a href="${packUrl(p)}" data-a="pack" data-id="${p.id}">${esc(p.title)}</a>`).join("")}</p>`;
RULES.verben={name:"Сильные глаголы",sub:"таблица трёх форм",
 title:"Сильные и неправильные глаголы немецкого: таблица | Umlautik",h1:"Сильные и неправильные глаголы: три формы",
 desc:"Таблица сильных и неправильных немецких глаголов: инфинитив, Präteritum, Partizip II с hat или ist. С переводом, озвучкой и тренажёром форм.",
 html:()=>`<div class="card abt"><p>У глагола учат три формы: <b>fahren – fuhr – ist gefahren</b>. Вторая нужна для Präteritum, третья для Perfekt. У слабых глаголов всё по правилу: machen – machte – hat gemacht. У сильных меняется гласная, но не как попало, а по нескольким схемам. Поэтому учить их проще группами.</p><p>Глагол с <b>ist</b> обозначает движение или смену состояния: ist gefahren, ist eingeschlafen. Плюс исключения вроде sein и bleiben: ist gewesen, ist geblieben. Остальные обычно с <b>hat</b>. Нажми на глагол, чтобы его услышать.</p></div>
 ${packs("st-").map(p=>`${part(esc(p.title))}<div class="card vtab"><table><thead><tr><th>Глагол</th><th>er, es</th><th>Präteritum</th><th>Partizip II</th><th>Перевод</th></tr></thead><tbody>${p.cards.map(c=>{const f=forms(c);return`<tr><td>${say(c[1])}</td><td lang="de">${f[1]?esc(f[1].slice(3)):`<i>–</i>`}</td><td lang="de">${esc(f[2])}</td><td lang="de">${esc(f[3])}</td><td>${esc(c[2])}</td></tr>`}).join("")}</tbody></table></div>`).join("")}
 ${part("Учить карточками")}${more("st-")}`};
RULES.rektion={name:"Управление глаголов",sub:"warten auf + Akk, helfen + Dat",
 title:"Управление глаголов в немецком: таблица с предлогами | Umlautik",h1:"Управление глаголов в немецком",
 desc:"Немецкие глаголы с предлогами: warten auf + Akkusativ, sich interessieren für, träumen von + Dativ. Таблица по предлогам с переводом, примерами и озвучкой.",
 html:()=>{const by={};for(const c of packs("gov-").flatMap(p=>p.cards))(by[c[3].split("\n").at(-1)]??=[]).push(c);const keys=Object.keys(by).sort((a,b)=>a.localeCompare(b,"de"));
  return`<div class="card abt"><p>Глагол сам решает, какой предлог и падеж после него. По-русски «ждать автобус», а по-немецки <b>warten auf den Bus</b>. Перевести предлог дословно не выйдет, поэтому учи глагол сразу с ним, как существительное с артиклем.</p><p>Про вещь спрашивают <b>Worauf</b> wartest du? и отвечают <b>darauf</b>. Про человека предлог остаётся отдельно: <b>Auf wen</b> wartest du? <b>Auf ihn</b>.</p></div>
 ${keys.map(k=>`${part(esc(k.replace("Akk","Akkusativ").replace("Dat","Dativ").replace(/^\+ /,"Просто ")))}<div class="card vtab gtab"><table><thead><tr><th>Глагол</th><th>Перевод</th><th>Пример</th></tr></thead><tbody>${by[k].map(c=>`<tr><td>${say(c[1])}</td><td>${esc(c[2])}</td><td lang="de">${esc(c[3].split("\n")[1])}</td></tr>`).join("")}</tbody></table></div>`).join("")}
 ${part("Учить карточками")}${more("gov-")}`}};
// какое правило объясняет тему
const ruleOf=id=>id.startsWith("st-")?"verben":id.startsWith("gov-")?"rektion":{"seed-dativ":"dativ","seed-dativ-ex":"dativ","a1-pronomen":"personal","a1-possessiv":"possessiv","a1-nein":"negation"}[id];
const ruleCards=(skip="")=>`<div class="rlist">${Object.entries(RULES).filter(([k])=>k!==skip).map(([k,r])=>`<a class="rc rc-${k}" href="/rules/${k}" data-a="rule" data-v="${k}"><b>${r.name}</b><span>${r.sub}</span></a>`).join("")}</div>`;

// {title, desc, h1, crumbs, pack, level} или null: такой страницы нет в поиске
export function metaOf(path){const m=(title,desc,h1,o={})=>({title,desc,h1,path,...o});
 if(path==="/")return m("Немецкие слова с переводом и озвучкой: учить онлайн | Umlautik",`Учи немецкие слова бесплатно: ${num(CATALOG.length,"тема","темы","тем")} A1, A2 и B1 с переводом, артиклями, примерами и озвучкой. Игры на der, die, das и повторение по расписанию.`,"Немецкие слова с переводом и озвучкой");
 if(path==="/games")return m("Игры на немецкие слова и артикли der, die, das | Umlautik","Бесплатные игры для изучения немецкого: угадай артикль der, die, das, множественное число, слова на слух, собери слово и фразу, подбор пар на время.","Игры для изучения немецких слов");
 if(path==="/catalog")return m("Немецкие слова по темам с переводом: A1, A2, B1 | Umlautik",`${words(ALL)} по темам: еда, дом, семья, город, работа, путешествия. Перевод на русский, артикль, множественное число, пример и озвучка.`,"Немецкие слова по темам",{crumbs:[["/catalog","Темы"]]});
 if(path==="/level")return m("Тест на уровень немецкого по словам: A1, A2, B1 | Umlautik","Бесплатный тест на словарный запас немецкого: до 18 слов, пара минут. Покажет примерный уровень A1, A2 или B1 и подскажет, какие темы учить дальше.","Тест на уровень немецкого",{crumbs:[[path,"Тест на уровень"]]});
 if(path==="/rules")return m("Правила немецкого простыми словами: артикли, порядок слов | Umlautik","Коротко и с примерами: der, die, das, склонение артиклей, падежи, порядок слов, nicht и kein, предлоги с Dativ и Akkusativ, глаголы. Озвучка и упражнения.","Правила немецкого",{crumbs:[[path,"Правила"]]});
 const r=path.match(/^\/rules\/([a-z-]+)$/)?.[1];if(r)return Object.hasOwn(RULES,r)?m(RULES[r].title,RULES[r].desc,RULES[r].h1,{rule:r,crumbs:[["/rules","Правила"],[path,RULES[r].name]]}):null;
 if(path==="/developer")return m("О разработчике: Леван Лазаров, дизайнер и фулстак | Umlautik","Umlautik сделал Леван Лазаров, дизайнер и фулстак-разработчик из Тбилиси. Чем занимается, другие проекты и контакты: сайт lazarov.ru, Телеграм, почта.","О разработчике",{crumbs:[[path,"О разработчике"]]});
 if(path==="/support")return m("Поддержать Umlautik","Umlautik бесплатный и без рекламы. Помочь сайту можно переводом на любую сумму или рассказом о нём.","Поддержать Umlautik",{crumbs:[[path,"Поддержать"]]});
 if(path==="/privacy")return m("Политика конфиденциальности | Umlautik","Какие данные хранит Umlautik, зачем нужны куки и Яндекс Метрика, как отказаться от статистики и удалить аккаунт.","Политика конфиденциальности",{crumbs:[[path,"Конфиденциальность"]]});
 const s=path.match(/^\/catalog\/([a-z0-9-]+)$/)?.[1];if(!s)return null;
 const l=s.toUpperCase();if(Object.hasOwn(LEVELS,l)){const ps=of(l);return m(`Немецкие слова ${l} по темам с переводом | Umlautik`,`Немецкие слова уровня ${l}: ${num(ps.length,"тема","темы","тем")}, ${words(total(ps))} с переводом, артиклями, примерами предложений и озвучкой. Учи карточками и играми бесплатно.`,`Немецкие слова уровня ${l}`,{level:l,crumbs:[["/catalog","Темы"],[path,l]]})}
 const p=packBy(s);if(!p||HIDE.includes(p.id))return null;const h=nameOf(p);
 return m(`${h}: ${words(p.cards.length)} с переводом (${p.level}) | Umlautik`,`${h}: ${some(p.cards)} и другие. Уровень ${p.level}, с примерами и озвучкой.`,h,{pack:p,level:p.level,crumbs:[["/catalog","Темы"],["/catalog/"+p.level.toLowerCase(),p.level],[path,p.title]]})}
export const INDEX=["/","/games","/catalog",...Object.keys(LEVELS).map(l=>"/catalog/"+l.toLowerCase()),...CATALOG.filter(p=>!HIDE.includes(p.id)).map(packUrl),"/level","/rules",...Object.keys(RULES).map(r=>"/rules/"+r),...Object.keys(OWN)];

const links=ps=>`<p class="tlinks">${ps.map(p=>`<a href="${packUrl(p)}" data-a="pack" data-id="${p.id}">${esc(p.title)}</a>`).join("")}</p>`;
const lvl=(l,t)=>`<a href="/catalog/${l.toLowerCase()}" data-a="cat" data-v="${l}">${t}</a>`;
const why=(q,a)=>`<details class="why"><summary>${q}</summary><p>${a}</p></details>`;
// текст внизу страницы, виден всем
export function about(path){const m=metaOf(path);if(!m)return"";if(OWN[path])return OWN[path]();
 if(m.rule)return RULES[m.rule].html().replace(/([\s>])(-[a-zäöü]+)(?=[\s,.:;<])/g,'$1<span class="nw">$2</span>')+drillCard(m.rule)+part("Другие правила")+ruleCards(m.rule);
 if(path==="/rules")return ruleCards()+`<div class="card abt"><p>Правил в немецком много, поэтому здесь только то, без чего не собрать фразу: артикли, падежи, местоимения, порядок слов, отрицание, предлоги и глаголы. Примеры можно послушать, а к каждому правилу есть упражнения.</p></div>`;
 if(path==="/level")return`<div class="card abt"><p>Тест показывает слово и пять ответов: четыре перевода и «Не знаю». Сначала идут шесть слов уровня A1. Узнал хотя бы четыре, тест перейдёт к A2, потом к B1. Слова каждый раз новые.</p><p>Проверяется только словарный запас. Грамматику, речь и понимание на слух он не измеряет, поэтому уровень примерный. Для официального сертификата нужен экзамен.</p></div>`;
 if(path==="/")return`<div class="sec"><h2>Как это работает</h2></div><div class="how">
  <section class="h-num"><h3>${words(ALL)} по темам</h3><p>У каждого перевод, пример и озвучка, у существительных артикль, множественное число и родительный падеж.</p><div class="hl">${Object.keys(LEVELS).map(l=>lvl(l,"Слова "+l)).join("")}</div></section>
  <section class="h-art"><h3>Артикль видно по цвету</h3><p>Запоминаешь слово сразу с его родом.</p><div class="hc" lang="de"><span class="c-der"><b>der</b>Hund</span><span class="c-die"><b>die</b>Katze</span><span class="c-das"><b>das</b>Haus</span></div><div class="hl"><a href="/rules/der-die-das" data-a="rule" data-v="der-die-das">Как угадать артикль</a></div></section>
  <section class="h-rep"><h3>Повторение в нужный день</h3><p>Ответил верно, слово вернётся позже. Ошибся, вернётся сразу.</p><ol class="hd" aria-label="Через сколько дней вернётся слово">${[1,3,7,14,30,60].map((d,i)=>`<li style="--n:${i}"><b>${d}</b></li>`).join("")}</ol><small>дней до следующего повторения</small></section>
  <section class="h-game"><h3>Восемь игр вместо зубрёжки</h3><p>Артикли, слова на слух, сборка слов и фраз, гонка на 60 секунд.</p><div class="hl"><a href="/games" data-a="tab" data-to="games">Посмотреть игры</a></div><img src="/img/games/flash.webp" alt="" width="720" height="540" loading="lazy"></section></div>
  <div class="sec"><h2>Вопросы и ответы</h2></div><div class="whys faq">${FAQ.map(x=>why(...x)).join("")}</div>`;
 if(path==="/games")return`<div class="sec"><h2>Чему учат игры</h2></div><div class="card abt"><ul>${GAMES.map(([n,t])=>`<li><b>${n}</b>: ${t}.</li>`).join("")}</ul><p>Игры берут слова из твоих наборов. Нет своих? Выбери <a href="/catalog" data-a="cat">готовые темы</a>.</p></div>`;
 if(m.pack){const rest=of(m.level).filter(p=>p!==m.pack&&!HIDE.includes(p.id));const r=ruleOf(m.pack.id);return(r?part("Правило к этой теме")+`<p class="tlinks"><a href="/rules/${r}" data-a="rule" data-v="${r}">${RULES[r].h1}</a></p>`:"")+`<div class="sec"><h2>Другие темы ${m.level}</h2></div>${links(rest)}`}
 return`<div class="card abt"><p>${m.level?`Слова уровня ${m.level}: ${num(of(m.level).length,"тема","темы","тем")}, ${words(total(of(m.level)))}.`:`Всего ${num(CATALOG.length,"тема","темы","тем")} и ${words(ALL)}: ${lvl("A1","A1")} для начинающих, ${lvl("A2","A2")} для тех, кто уже понимает простые фразы, ${lvl("B1","B1")} для разговора на любые темы.`} У каждого слова есть перевод на русский, пример предложения и озвучка, у существительных артикль и множественное число. Добавь тему себе и учи её карточками, тестом или в играх.</p></div>`}

// ===== то, что отдаёт сервер до запуска сайта =====
export function serverHtml(path){const m=metaOf(path);if(!m)return"";
 const list=ps=>`<ul>${ps.map(p=>`<li><a href="${packUrl(p)}">${esc(p.title)}</a>: ${words(p.cards.length)}, ${p.cards.slice(0,3).map(c=>esc(c[1])).join(", ")}</li>`).join("")}</ul>`;
 const body=m.pack?`<p>Уровень ${m.level}, ${words(m.pack.cards.length)} с переводом, примерами и озвучкой.</p><dl>${m.pack.cards.map(c=>`<dt lang="de">${esc(c[1])}</dt><dd>${esc(c[2])}${genOf(c[1])&&`<br>род. п. ${esc(genOf(c[1]))}`}${c[3]?`<br>${esc(c[3].replace(/^Genitiv:.*\n?/m,"")).replace(/^Plural: /m,"мн. ч. ").replace(/\n/g,"<br>")}`:""}</dd>`).join("")}</dl>`
  :path.startsWith("/catalog")?(m.level?[m.level]:Object.keys(LEVELS)).map(l=>`<h2>Уровень ${l}: ${LEVELS[l]}</h2>${list(of(l))}`).join(""):"";
 return`<header><a href="/">Umlautik</a> <nav><a href="/catalog">Темы</a> <a href="/games">Игры</a> <a href="/rules">Правила</a> <a href="/level">Тест на уровень</a></nav></header><main>${OWN[path]?"":`<h1>${esc(m.h1)}</h1>`}${body}${about(path)}</main><footer><a href="/developer">О разработчике</a> <a href="/privacy">Политика конфиденциальности</a></footer>`}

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
