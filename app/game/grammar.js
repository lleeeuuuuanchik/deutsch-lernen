// Правила про склонение и порядок слов. Кубики страниц (tile, part, tab, line) общие со старыми правилами из pages.js.
export const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// слово на кнопке: нажал и услышал
export const de=(t,x="")=>`<button class="rw" data-a="say" data-t="${esc(t)}" lang="de">${t.replace(/^(der|die|das)(?= )/,'<span class="g-$1">$1</span>')}${x?`<small lang="ru">${x}</small>`:""}</button>`;
export const ws=(...l)=>`<div class="rws">${l.map(x=>Array.isArray(x)?de(...x):de(x)).join("")}</div>`;
export const tile=(c,h,t,w)=>`<section class="rg r-${c}"><h3 lang="de">${h}</h3><p>${t}</p>${w}</section>`;
export const part=(h,p="")=>`<div class="sec"><h2>${h}</h2>${p&&`<p>${p}</p>`}</div>`;
// вверху и внизу каждого правила. best: лучший результат, если уже занимался
export const drillCard=(r,best)=>`<div class="rplay card cont"><div><small>${best?`Лучший результат: ${best} из 10`:"Проверь себя"}</small><b>10 заданий на это правило</b></div><button class="btn co" data-a="drill" data-r="${r}">Потренировать</button></div>`;
// *звёздочки* выделяют то, на что смотреть: окончание или место глагола
const hi=t=>t.replace(/(\p{L}?)\*([^*]+)\*/gu,(_,l,x)=>l+(l?'<b class="e">':"<b>")+x+"</b>");
const line=(t,x)=>`<button class="rw" data-a="say" data-t="${esc(t.replace(/\*/g,""))}" lang="de"><span class="rh">${hi(t)}</span><small lang="ru">${x}</small></button>`;
const lines=(...l)=>`<div class="rws">${l.map(x=>line(...x)).join("")}</div>`;
// таблица остаётся таблицей и на телефоне. Первый столбец подписи, остальное немецкий
const lang=x=>/[а-яё]/i.test(x)?"":' lang="de"';
const tab=(head,...rows)=>`<div class="card dtab"><table><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(([h,...r])=>`<tr><th scope="row"${lang(h)}>${h}</th>${r.map(c=>`<td${lang(c)}>${hi(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
// предложение по местам: глагол всегда в своём столбце
const order=(head,...rows)=>`<div class="card dtab otab"><table><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td lang="de">${hi(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const text=(...p)=>`<div class="card abt">${p.map(x=>x.startsWith("<ul")?x:`<p>${x}</p>`).join("")}</div>`,list=(...l)=>`<ul>${l.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const pack=(id,t)=>`<p class="tlinks"><a href="/catalog/${id}" data-a="pack" data-id="${id}">${t}</a></p>`;
const rule=(r,t)=>`<a href="/rules/${r}" data-a="rule" data-v="${r}">${t}</a>`;
const GEN=["Падеж","<span class='g-der'>der</span>","<span class='g-die'>die</span>","<span class='g-das'>das</span>","мн. ч."];
const C=["Nom.","Akk.","Dat.","Gen."],cases=(...cols)=>C.map((c,i)=>[c,...cols[i].split(" ")]);

export const GRAMMAR={
kasus:{name:"Падежи",sub:"вопросы, окончания, таблица",
 title:"Падежи в немецком языке: таблица с вопросами и окончаниями | Umlautik",h1:"Падежи в немецком языке",
 desc:"Четыре падежа немецкого языка в таблице: вопросы wer, wen, wem, wessen, артикли и окончания. Как выбрать падеж по глаголу и предлогу, примеры и упражнения.",
 html:()=>`${text("В немецком четыре падежа: <b>Nominativ, Akkusativ, Dativ, Genitiv</b>. Падеж показывает роль слова: кто действует, на кого направлено действие, кому и чей.")}
 ${part("Вопросы падежей")}${tab(["Падеж","Про людей","Про вещи","По-русски"],["Nom.","wer?","was?","кто? что?"],["Akk.","wen?","was?, wohin?","кого? что? куда?"],["Dat.","wem?","wo?, wann?","кому? где? когда?"],["Gen.","wessen?","wessen?","чей?"])}
 ${text("Вопросы wo, wohin и wann помогают с предлогами вроде "+rule("wechsel","in, an и auf")+". После остальных предлогов падеж всегда один и тот же.")}
 ${part("Артикли и окончания")}${tab(GEN,["Nom.","der Mann","die Frau","das Kind","die Kinder"],["Akk.","*den* Mann","die Frau","das Kind","die Kinder"],["Dat.","*dem* Mann","*der* Frau","*dem* Kind","*den* Kinder*n*"],["Gen.","*des* Mann*es*","*der* Frau","*des* Kind*es*","*der* Kinder"])}
 ${text("Само слово получает окончание только в двух местах: <b>-s</b> или <b>-es</b> в Genitiv у слов с der и das и <b>-n</b> в Dativ множественного числа. Таблица для ein и kein есть в "+rule("artikel","склонении артиклей")+", для ich и du в "+rule("personal","личных местоимениях")+".")}
 ${part("Одно предложение, все падежи")}${tab(["Слово","Падеж","Почему"],["Der Vater","Nominativ","кто даёт?"],["gibt","","глагол"],["dem Sohn","Dativ","кому даёт?"],["den Schlüssel","Akkusativ","что даёт?"],["des Autos","Genitiv","ключ от чего?"])}
 ${lines(["*Der* Vater gibt *dem* Sohn *den* Schlüssel *des* Autos.","Отец даёт сыну ключ от машины."])}
 ${part("Как выбрать падеж","Сначала смотри на предлог, потом на глагол")}<div class="rgs">
 ${tile("pl","Nominativ","Тот, кто действует. И после <b>sein, werden, heißen</b>.",lines(["*Der* Kaffee ist heiß.","Кофе горячий."],["Er ist *ein* guter Arzt.","Он хороший врач."]))}
 ${tile("der","Akkusativ","После большинства глаголов и предлогов <b>für, durch, gegen, ohne, um</b>.",lines(["Ich brauche *einen* Arzt.","Мне нужен врач."],["Das ist für *den* Lehrer.","Это для учителя."]))}
 ${tile("das","Dativ","После <b>helfen, danken, gefallen, gehören</b> и предлогов <b>aus, bei, mit, nach, seit, von, zu</b>.",lines(["Ich danke *dem* Arzt.","Я благодарю врача."],["Sie kommt mit *dem* Zug.","Она приедет на поезде."]))}
 ${tile("die","Genitiv","Чей. И после <b>wegen, während, trotz</b>.",lines(["Das ist die Tür *des* Hauses.","Это дверь дома."],["Wegen *des* Regens bleiben wir zu Hause.","Из-за дождя мы остаёмся дома."]))}</div>
 ${part("Где чаще всего ошибаются")}${text(list("Русский падеж не всегда совпадает с немецким. «Помогать кому» и <b>helfen + Dativ</b> совпали, а «звонить кому» по-немецки <b>anrufen + Akkusativ</b>: Ich rufe <b>den</b> Arzt an.","После <b>es gibt</b> всегда Akkusativ: Es gibt hier <b>einen</b> Park.","«У меня есть» это <b>ich habe</b> + Akkusativ: Ich habe <b>einen</b> Bruder."))}
 <p class="tlinks">${rule("akkusativ","Подробно про Akkusativ")}${rule("dativ","Предлоги с Dativ")}${rule("wechsel","Где или куда: Dativ или Akkusativ")}</p>`},
artikel:{name:"Склонение артиклей",sub:"der, den, dem, des",
 title:"Артикли в немецком: таблица по падежам и родам | Umlautik",h1:"Склонение артиклей в немецком",
 desc:"Таблицы склонения der, die, das, ein, eine и kein по падежам: Nominativ, Akkusativ, Dativ, Genitiv. На какой вопрос отвечает падеж, примеры с озвучкой.",
 html:()=>`${text("В русском по падежам меняется конец слова: собака, собаку, собаке. В немецком само слово почти не меняется, а меняется артикль: <b>der Hund, den Hund, dem Hund</b>.","Выделено то, что отличается от Nominativ.")}
 ${part("Определённый артикль: der, die, das")}${tab(GEN,...cases("der die das die","*den* die das die","*dem* *der* *dem* *den*+n","*des*+s *der* *des*+s *der*"))}
 ${part("Неопределённый артикль: ein, eine")}${tab(GEN,...cases("ein eine ein –","*einen* eine ein –","*einem* *einer* *einem* –","*eines*+s *einer* *eines*+s –"))}
 ${text("Во множественном числе у ein формы нет: ein Hund, но просто <b>Hunde</b>. А у <b>kein</b> есть: keine, keine, keinen, keiner. В единственном числе kein меняется точно как ein.")}
 ${part("Какой падеж когда")}<div class="rgs">
 ${tile("pl","Nominativ","Кто? Что? Тот, кто действует.",lines(["*Der* Hund schläft.","Собака спит."],["Das ist *ein* Tisch.","Это стол."]))}
 ${tile("der","Akkusativ","Кого? Что? Куда? Меняется только <b>der</b>.",lines(["Ich sehe *den* Hund.","Я вижу собаку."],["Ich kaufe *einen* Tisch.","Я покупаю стол."]))}
 ${tile("das","Dativ","Кому? Где? И после предлогов вроде mit и bei.",lines(["Ich helfe *dem* Kind.","Я помогаю ребёнку."],["Ich spreche mit *der* Frau.","Я говорю с женщиной."]))}
 ${tile("die","Genitiv","Чей? В разговоре его часто заменяет von + Dativ.",lines(["Das Auto *des* Lehrers ist neu.","Машина учителя новая."],["Die Tasche *der* Frau ist rot.","Сумка женщины красная."]))}</div>
 ${part("Что запомнить")}${text(list("В Akkusativ меняется только мужской род: <b>der → den</b>, ein → einen. Остальное как в Nominativ.","В Dativ у <b>der</b> и <b>das</b> одинаково: dem, einem.","В Dativ множественного числа слово получает ещё <b>-n</b>: mit den Kindern. Не нужно, если оно уже кончается на -n или -s.","В Genitiv слова с der и das получают <b>-s</b> или <b>-es</b>: des Lehrers, des Mannes.","Несколько слов мужского рода меняются сами: der Kollege, <b>den Kollegen</b>; der Herr, <b>den Herrn</b>.","Как der, die, das меняются <b>dieser, jeder, welcher</b>. Как ein меняются kein и "+rule("possessiv","mein, dein, sein")+"."))}<p class="tlinks">${rule("kasus","Как выбрать падеж")}${rule("der-die-das","Как определить род")}</p>`},
personal:{name:"Личные местоимения",sub:"ich, mich, mir",
 title:"Личные местоимения в немецком: склонение, таблица | Umlautik",h1:"Личные местоимения в немецком",
 desc:"Таблица склонения личных местоимений: ich, mich, mir, du, dich, dir, er, ihn, ihm. Перевод на русский, когда нужен Akkusativ и Dativ, примеры с озвучкой.",
 html:()=>`${text("Местоимение заменяет имя или предмет: <b>Anna</b> → <b>sie</b>, <b>der Tisch</b> → <b>er</b>. Как и в русском, оно меняется по падежам: я, меня, мне.")}
 ${part("Таблица")}${tab(["","Nominativ","Akkusativ","Dativ"],["я","ich","mich","mir"],["ты","du","dich","dir"],["он","er","ihn","ihm"],["она","sie","sie","ihr"],["оно","es","es","ihm"],["мы","wir","uns","uns"],["вы, друзья","ihr","euch","euch"],["они","sie","sie","ihnen"],["Вы, вежливо","Sie","Sie","Ihnen"])}
 ${part("Какой падеж когда")}<div class="rgs">
 ${tile("der","Akkusativ","Кого? Что? После sehen, kennen, lieben, anrufen и предлогов für, ohne, gegen, durch, um.",lines(["Ich liebe *dich*.","Я люблю тебя."],["Kennst du *ihn*?","Ты его знаешь?"],["Das ist für *Sie*.","Это для Вас."]))}
 ${tile("das","Dativ","Кому? После helfen, danken, gefallen, gehören и предлогов mit, bei, von, zu, aus, nach, seit.",lines(["Kannst du *mir* helfen?","Можешь мне помочь?"],["Das Buch gehört *ihr*.","Книга принадлежит ей."],["Kommst du mit *uns*?","Ты идёшь с нами?"]))}</div>
 ${part("Где чаще всего ошибаются")}${text(list("Предмет получает местоимение по своему роду, а не всегда es: der Tisch → <b>er</b>, die Lampe → <b>sie</b>, das Buch → <b>es</b>.","<b>sie</b> значит и «она», и «они». Подсказывает глагол: sie <b>kommt</b> это она, sie <b>kommen</b> это они.","Вежливое <b>Sie, Ihnen</b> всегда с большой буквы, глагол как у «они»: Kommen Sie?","<b>ihr</b> это и «вы» друзьям, и «ей»: Ihr seid nett. Ich helfe ihr.","По-русски «мне холодно», по-немецки тоже Dativ: <b>Mir ist kalt</b>. А «ich bin kalt» значит, что ты холодный человек."))}
 ${part("Если местоимений два")}${text("Сначала Akkusativ, потом Dativ: <b>Ich gebe es dir</b>, я даю это тебе. С существительными наоборот: <b>Ich gebe dem Kind das Buch</b>.")}${pack("a1-pronomen","Выучить личные местоимения карточками")}`},
possessiv:{name:"Притяжательные местоимения",sub:"mein, dein, sein, ihr",
 title:"Притяжательные местоимения в немецком: склонение | Umlautik",h1:"Притяжательные местоимения в немецком",
 desc:"Mein, dein, sein, ihr, unser, euer, Ihr: таблица притяжательных местоимений и их склонение по падежам и родам. Разница sein и ihr, примеры с озвучкой.",
 html:()=>`${text("Нужно ответить на два вопроса. <b>Чей?</b> Владелец выбирает слово: mein, dein, sein. <b>Что именно?</b> Предмет выбирает окончание: mein Hund, mein<b>e</b> Katze.")}
 ${part("Чей: выбираем слово")}${tab(["Кто","Чей","Пример"],["я","mein","mein Bruder"],["ты","dein","dein Auto"],["он, оно","sein","sein Chef"],["она","ihr","ihr Mann"],["мы","unser","unser Haus"],["вы, друзья","euer","euer Hund"],["они","ihr","ihr Garten"],["Вы, вежливо","Ihr","Ihr Name"])}
 ${part("Что: выбираем окончание")}${tab(GEN,...cases("mein mein*e* mein mein*e*","mein*en* mein*e* mein mein*e*","mein*em* mein*er* mein*em* mein*en*","mein*es* mein*er* mein*es* mein*er*"))}
 ${text("Окончания те же, что у "+rule("artikel","ein и kein")+". Так меняются все: dein, sein, ihr, unser, euer, Ihr. Само слово тоже получает хвостик: mit meinen Kinder<b>n</b>, das Auto meines Vater<b>s</b>.","У <b>euer</b> с окончанием выпадает e: euer Hund, но <b>eure Katze, euren Hund</b>.")}
 ${part("На примерах")}<div class="rgs">
 ${tile("pl","Nominativ","Кто? Что?",lines(["*Mein* Bruder wohnt in Köln.","Мой брат живёт в Кёльне."],["*Unsere* Stadt ist klein.","Наш город маленький."]))}
 ${tile("der","Akkusativ","Кого? Что?",lines(["Ich suche *meinen* Schlüssel.","Я ищу свой ключ."],["Er liebt *seine* Frau.","Он любит свою жену."]))}
 ${tile("das","Dativ","Кому? С кем? Где?",lines(["Ich fahre mit *meinem* Freund.","Я еду со своим другом."],["Sie hilft *ihrer* Mutter.","Она помогает своей маме."]))}
 ${tile("die","Genitiv","Чей?",lines(["Das ist das Auto *meines* Vaters.","Это машина моего папы."],["Das ist der Name *meiner* Lehrerin.","Это имя моей учительницы."]))}</div>
 ${part("Где чаще всего ошибаются")}${text(list("Отдельного слова «свой» нет. Я люблю свою работу: Ich liebe <b>meine</b> Arbeit. Она любит свою работу: Sie liebt <b>ihre</b> Arbeit.","<b>sein</b> или <b>ihr</b>? Смотри на владельца, а не на предмет. Мама Пауля: <b>seine Mutter</b>. Папа Анны: <b>ihr Vater</b>.","<b>ihr</b> это и «её», и «их». А <b>Ihr</b> с большой буквы внутри предложения это вежливое «Ваш».","В unser буквы -er это часть слова, а не окончание: unser Auto, unser<b>e</b> Autos."))}${pack("a1-possessiv","Выучить притяжательные местоимения карточками")}`},
satz:{name:"Порядок слов в предложении",sub:"прямой и обратный",
 title:"Порядок слов в немецком предложении: прямой и обратный | Umlautik",h1:"Порядок слов в немецком предложении",
 desc:"Прямой и обратный порядок слов в немецком: глагол всегда на втором месте. Где стоит вторая часть глагола, что меняют weil и deshalb, примеры с озвучкой.",
 html:()=>`${text("Главное правило: в обычном предложении глагол стоит <b>на втором месте</b>. Остальное вокруг него можно переставлять, а глагол нет.")}
 ${part("Прямой порядок","Сначала тот, кто действует, потом глагол")}${order(["1. Кто","2. Глагол","Остальное"],["Ich","*lerne*","heute Deutsch."],["Mein Bruder","*wohnt*","in Berlin."],["Wir","*gehen*","am Abend ins Kino."])}
 ${part("Обратный порядок","Начинаем с другого слова, а тот, кто действует, уходит за глагол")}${order(["1. Что угодно","2. Глагол","3. Кто","Остальное"],["Heute","*lerne*","ich","Deutsch."],["Am Abend","*gehen*","wir","ins Kino."],["Diesen Film","*kenne*","ich","schon."])}
 ${text("Смысл тот же, меняется акцент: первым идёт то, о чём речь. Второе место не значит второе слово: <b>Am Abend</b> это два слова, но одно место.","По-русски можно сказать «сегодня я учу». По-немецки «heute ich lerne» нельзя: глагол оказался бы третьим.")}
 ${part("Послушай пары")}<div class="rgs">
 ${tile("der","Прямой","Кто, потом глагол.",lines(["Ich *lerne* heute Deutsch.","Я учу сегодня немецкий."],["Wir *gehen* am Abend ins Kino.","Мы идём вечером в кино."]))}
 ${tile("die","Обратный","Глагол, потом кто.",lines(["Heute *lerne* ich Deutsch.","Сегодня я учу немецкий."],["Am Abend *gehen* wir ins Kino.","Вечером мы идём в кино."]))}</div>
 ${part("Если глагол из двух частей","Первая часть на втором месте, вторая в самом конце")}${order(["1. Место","2. Глагол","Середина","Конец"],["Ich","*möchte*","heute Brot","*kaufen*."],["Wir","*haben*","gestern einen Film","*gesehen*."],["Der Zug","*kommt*","um acht","*an*."])}
 ${part("Слова, которые двигают глагол")}<div class="rgs">
 ${tile("das","und, aber, oder, denn","Не занимают места. После них порядок обычный.",lines(["Ich bin müde, aber ich *lerne* weiter.","Я устал, но учусь дальше."]))}
 ${tile("pl","deshalb, dann, trotzdem","Занимают первое место, сразу за ними глагол.",lines(["Ich bin müde, deshalb *gehe* ich nach Hause.","Я устал, поэтому иду домой."]))}
 ${tile("die","weil, dass, wenn, ob","Отправляют глагол в самый конец.",lines(["Ich lerne Deutsch, weil ich in Berlin *arbeite*.","Я учу немецкий, потому что работаю в Берлине."],["Wenn ich Zeit *habe*, *komme* ich.","Если у меня будет время, я приду."]))}</div>
 ${part("Что в середине")}${text("Обычно так: <b>когда, почему, как, где</b>. Ich fahre <b>morgen</b> (когда) <b>mit dem Bus</b> (как) <b>zur Arbeit</b> (куда). Время раньше места, и этого почти всегда хватает.","Как устроены вопросы, смотри в "+rule("fragen","порядке слов в вопросе")+", а куда ставить nicht, в "+rule("negation","отрицании")+".")}`},
fragen:{name:"Порядок слов в вопросе",sub:"с вопросительным словом и без",
 title:"Порядок слов в немецком вопросе: Kommst du? Wo wohnst du? | Umlautik",h1:"Порядок слов в немецком вопросе",
 desc:"Как задать вопрос на немецком: без вопросительного слова глагол первый, с wer, was, wo, wann, warum второй. Таблица вопросительных слов, примеры с озвучкой.",
 html:()=>`${text("Вопросов два вида. На один отвечают «да» или «нет», в другом есть вопросительное слово. Разница в том, где стоит глагол.")}
 ${part("Без вопросительного слова","Глагол на первом месте, за ним тот, кто действует")}${order(["1. Глагол","2. Кто","Остальное","Конец"],["*Kommst*","du","heute?",""],["*Hast*","du","das Buch","*gelesen*?"],["*Können*","Sie","mir","*helfen*?"],["*Rufst*","du","mich morgen","*an*?"])}
 ${lines(["*Kommst* du heute?","Ты сегодня придёшь?"],["*Hast* du das Buch *gelesen*?","Ты прочитал книгу?"],["*Können* Sie mir *helfen*?","Вы можете мне помочь?"])}
 ${text("По-русски вопрос слышно только по голосу: «Ты придёшь?». По-немецки его делает порядок слов: Du kommst. → <b>Kommst du?</b>","Отвечают <b>ja</b> или <b>nein</b>. А если в вопросе было отрицание, «да» превращается в <b>doch</b>: Kommst du nicht? <b>Doch!</b>")}
 ${part("С вопросительным словом","Вопросительное слово первое, глагол снова второй")}${order(["1. Вопрос","2. Глагол","3. Кто","Остальное"],["Wo","*wohnst*","du?",""],["Wann","*kommt*","der Zug","*an*?"],["Warum","*hast*","du","nicht&nbsp; *angerufen*?"],["Was","*möchten*","Sie","*trinken*?"])}
 ${lines(["Wo *wohnst* du?","Где ты живёшь?"],["Wann *kommt* der Zug *an*?","Когда прибывает поезд?"],["Warum *hast* du nicht *angerufen*?","Почему ты не позвонил?"])}
 ${part("Вопросительные слова")}<div class="rgs">
 ${tile("der","wer, wen, wem","Про людей. Меняется, как der, den, dem.",lines(["*Wer* kommt heute?","Кто сегодня придёт?"],["*Wen* suchst du?","Кого ты ищешь?"],["*Wem* hilfst du?","Кому ты помогаешь?"]))}
 ${tile("das","wo, wohin, woher","Где, куда, откуда.",lines(["*Wo* bist du?","Где ты?"],["*Wohin* gehst du?","Куда ты идёшь?"],["*Woher* kommen Sie?","Откуда Вы?"]))}
 ${tile("pl","wann, wie lange, wie oft","Когда, как долго, как часто.",lines(["*Wann* beginnt der Film?","Когда начинается фильм?"],["*Wie lange* bleibst du?","Ты надолго?"]))}
 ${tile("die","was, wie, warum","Что, как, почему.",lines(["*Was* machst du?","Что ты делаешь?"],["*Wie* geht es dir?","Как дела?"],["*Warum* lernst du Deutsch?","Почему ты учишь немецкий?"]))}
 ${tile("das","wie viel, wie viele","Сколько. Viel, если не посчитать, viele, если можно.",lines(["*Wie viel* kostet das?","Сколько это стоит?"],["*Wie viele* Kinder haben Sie?","Сколько у Вас детей?"]))}
 ${tile("der","welcher, welche, welches","Какой из нескольких. Окончание как у артикля.",lines(["*Welcher* Bus fährt zum Bahnhof?","Какой автобус идёт до вокзала?"],["*Welche* Farbe magst du?","Какой цвет тебе нравится?"]))}</div>
 ${part("Что запомнить")}${text(list("Предлог стоит перед вопросительным словом: <b>Mit wem</b> sprichst du? С кем ты говоришь? Про вещи он сливается с wo: <b>Womit</b>, <b>Worauf</b>.","После <b>wer</b> глагол в форме «он», даже если придут многие: Wer kommt?","<b>wo</b> и <b>wer</b> легко спутать с английским: wo значит «где», wer значит «кто».","Вопрос внутри другого предложения ставит глагол в конец: Können Sie mir sagen, wo der Bahnhof <b>ist</b>? Если вопросительного слова нет, появляется <b>ob</b>: Ich weiß nicht, <b>ob</b> er <b>kommt</b>."))}`},
negation:{name:"Отрицание",sub:"nicht, kein, nein, doch",
 title:"Отрицание в немецком: nicht или kein, место nicht | Umlautik",h1:"Отрицание в немецком: nicht и kein",
 desc:"Когда nicht, а когда kein, где в предложении стоит nicht, как отвечать nein и doch. Склонение kein, слова nichts, niemand, nie. Примеры с переводом и озвучкой.",
 html:()=>`${text("Русскому «не» соответствуют два слова. <b>Kein</b> отрицает существительное, у которого был бы ein или никакого артикля. <b>Nicht</b> отрицает всё остальное.")}
 ${part("Kein или nicht")}<div class="rgs">
 ${tile("die","kein","Было <b>ein</b> или пусто, стало <b>kein</b>.",lines(["Ich habe *kein* Auto.","У меня нет машины."],["Ich trinke *keinen* Kaffee.","Я не пью кофе."],["Wir haben *keine* Zeit.","У нас нет времени."]))}
 ${tile("der","nicht","Глагол, прилагательное, имя, место или слово с der, die, das, mein.",lines(["Ich verstehe das *nicht*.","Я этого не понимаю."],["Das Hotel ist *nicht* teuer.","Отель недорогой."],["Das ist *nicht* mein Koffer.","Это не мой чемодан."]))}</div>
 ${part("Как меняется kein")}${tab(GEN,...cases("kein kein*e* kein kein*e*","kein*en* kein*e* kein kein*e*","kein*em* kein*er* kein*em* kein*en*","kein*es* kein*er* kein*es* kein*er*"))}
 ${part("Где стоит nicht")}<div class="rgs">
 ${tile("pl","в конце","Если отрицается всё действие.",lines(["Ich kenne den Mann *nicht*.","Я не знаю этого мужчину."],["Er kommt heute *nicht*.","Он сегодня не придёт."]))}
 ${tile("das","перед второй частью глагола","Она всегда последняя, nicht прямо перед ней.",lines(["Ich kann *nicht* schwimmen.","Я не умею плавать."],["Ich habe *nicht* geschlafen.","Я не спал."],["Er ruft *nicht* an.","Он не звонит."]))}
 ${tile("der","перед качеством, местом и предлогом","Das ist nicht gut, nicht hier, nicht in Berlin.",lines(["Ich wohne *nicht* in Berlin.","Я живу не в Берлине."],["Das ist *nicht* gut.","Это нехорошо."]))}
 ${tile("die","перед тем, что уточняем","Не это, а другое: nicht …, sondern …",lines(["Ich komme *nicht* heute, sondern morgen.","Я приду не сегодня, а завтра."]))}</div>
 ${part("Nein и doch")}${text("<b>Nein</b> это «нет» в ответ: Kommst du? Nein. А если спросили с отрицанием и ты не согласен, отвечай <b>doch</b>: Hast du keinen Hunger? <b>Doch!</b> Ты не голоден? Голоден!")}
 ${part("Другие отрицательные слова")}${tab(["Было","Стало","Перевод"],["etwas","nichts","ничего"],["jemand","niemand","никто"],["immer","nie","никогда"],["überall","nirgends","нигде"],["schon","noch nicht","ещё не"],["noch","nicht mehr","больше не"])}
 ${lines(["Ich bin *noch nicht* fertig.","Я ещё не готов."],["Er wohnt *nicht mehr* hier.","Он здесь больше не живёт."],["Ich trinke *weder* Tee *noch* Kaffee.","Я не пью ни чай, ни кофе."])}
 ${part("Где чаще всего ошибаются")}${text(list("Отрицание в предложении одно. Я ничего не знаю: <b>Ich weiß nichts</b>, без nicht. Никто не пришёл: <b>Niemand ist gekommen</b>.","«У меня нет» это <b>ich habe kein</b>, а не «ich habe nicht»: Ich habe kein Geld.","«Нет» и «не» разные слова: <b>Nein, ich komme nicht.</b>"))}${pack("a1-nein","Выучить слова отрицания карточками")}`},
akkusativ:{name:"Akkusativ",sub:"den, einen и предлоги",
 title:"Аккузатив в немецком языке: артикли, предлоги, примеры | Umlautik",h1:"Akkusativ: винительный падеж в немецком",
 desc:"Аккузатив в немецком: на какие вопросы отвечает, как меняются артикли, предлоги für, durch, gegen, ohne, um, отличие от Dativ. Таблица, озвучка и упражнения.",
 html:()=>`${text("Akkusativ отвечает на вопросы <b>wen?</b> (кого?) и <b>was?</b> (что?). В нём стоит то, на что направлено действие: Ich sehe <b>den Hund</b>.","Хорошая новость: меняется только мужской род. Женский, средний и множественное число выглядят как в Nominativ.")}
 ${part("Таблица артиклей")}${tab(GEN,["Nom.","der","die","das","die"],["Akk.","*den*","die","das","die"],["Nom.","ein","eine","ein","–"],["Akk.","*einen*","eine","ein","–"],["Nom.","kein","keine","kein","keine"],["Akk.","*keinen*","keine","kein","keine"])}
 ${part("Местоимения")}${tab(["Nominativ","Akkusativ","Перевод"],["ich","mich","меня"],["du","dich","тебя"],["er","ihn","его"],["sie","sie","её, их"],["es","es","его"],["wir","uns","нас"],["ihr","euch","вас"],["Sie","Sie","Вас"])}
 ${part("Когда нужен Akkusativ")}<div class="rgs">
 ${tile("der","haben, brauchen, es gibt","После них всегда Akkusativ, даже если по-русски «у меня есть» или «мне нужен».",lines(["Ich habe *einen* Bruder.","У меня есть брат."],["Es gibt hier *einen* Park.","Здесь есть парк."]))}
 ${tile("das","sehen, kaufen, essen, lesen","Большинство глаголов, у которых можно спросить «кого?» или «что?».",lines(["Sie kauft *einen* Mantel.","Она покупает пальто."],["Wir essen *den* Kuchen.","Мы едим пирог."]))}
 ${tile("die","anrufen, fragen","По-русски «звонить кому», а по-немецки Akkusativ.",lines(["Ich rufe *den* Chef an.","Я звоню начальнику."],["Frag *den* Lehrer!","Спроси учителя!"]))}
 ${tile("pl","jeden Tag, letzten Monat","Время без предлога тоже стоит в Akkusativ.",lines(["Ich lerne *jeden* Tag.","Я учусь каждый день."],["*Letzten* Monat war ich in Wien.","В прошлом месяце я был в Вене."]))}</div>
 ${part("Предлоги с Akkusativ","После этих пяти всегда Akkusativ")}<div class="rgs">
 ${tile("der","für","Для, за.",lines(["Das Geschenk ist für *den* Vater.","Подарок для папы."]))}
 ${tile("die","ohne","Без.",lines(["Ohne *den* Schlüssel komme ich nicht rein.","Без ключа я не войду."]))}
 ${tile("das","durch","Через, сквозь, по.",lines(["Wir gehen durch *den* Park.","Мы идём через парк."]))}
 ${tile("pl","gegen","Против, обо что-то. Со временем «около».",lines(["Das Auto fährt gegen *einen* Baum.","Машина врезается в дерево."]))}
 ${tile("der","um","Вокруг. Со временем «в»: um acht Uhr.",lines(["Wir sitzen um *den* Tisch.","Мы сидим вокруг стола."]))}</div>
 ${text("Ещё так работает <b>bis</b>, но артикль после него почти не встречается: bis Montag, bis Berlin. В разговоре предлоги сливаются с das: <b>fürs, durchs, ums</b>.")}
 ${part("Akkusativ или Dativ")}${tab(["","Akkusativ","Dativ"],["вопрос","wen? was? wohin?","wem? wo?"],["артикли","den, die, das, die","dem, der, dem, den"],["предлоги","für, durch, gegen, ohne, um","aus, bei, mit, nach, seit, von, zu"],["глаголы","sehen, haben, kaufen, fragen","helfen, danken, gefallen, gehören"])}
 ${text("Если в предложении есть и «кому», и «что», человек стоит в Dativ, а вещь в Akkusativ: Ich gebe <b>dem Kind den Ball</b>. После in, an, auf и ещё шести предлогов бывает и то и другое, об этом "+rule("wechsel","отдельное правило")+".")}
 ${part("Где чаще всего ошибаются")}${text(list("После <b>sein</b> Akkusativ не ставят: Das ist <b>ein</b> Hund, а не «einen Hund».","Живое и неживое меняется одинаково. По-русски «вижу стол», но «вижу брата», по-немецки <b>den Tisch</b> и <b>den Bruder</b>.","Несколько слов мужского рода получают ещё <b>-n</b> или <b>-en</b>: den Kollege<b>n</b>, den Student<b>en</b>, den Herr<b>n</b>."))}`},
wechsel:{name:"Где или куда",sub:"in, an, auf: Dativ или Akkusativ",
 title:"Предлоги с Dativ и Akkusativ в немецком: wo или wohin | Umlautik",h1:"Предлоги с Dativ и Akkusativ: wo или wohin",
 desc:"Девять предлогов с Dativ и Akkusativ: in, an, auf, über, unter, vor, hinter, neben, zwischen. Wo или wohin, таблица, stehen и stellen, примеры и упражнения.",
 html:()=>`${text("После девяти предлогов падеж зависит от смысла. <b>Wo?</b> Где? Предмет на месте, ставим <b>Dativ</b>. <b>Wohin?</b> Куда? Предмет попадает на новое место, ставим <b>Akkusativ</b>.")}
 ${part("Сравни")}<div class="rgs">
 ${tile("das","Wo? Dativ","Где уже находится.",lines(["Das Buch liegt auf *dem* Tisch.","Книга лежит на столе."],["Ich bin in *der* Küche.","Я на кухне."],["Das Bild hängt an *der* Wand.","Картина висит на стене."]))}
 ${tile("der","Wohin? Akkusativ","Куда перемещается.",lines(["Ich lege das Buch auf *den* Tisch.","Я кладу книгу на стол."],["Ich gehe in *die* Küche.","Я иду на кухню."],["Ich hänge das Bild an *die* Wand.","Я вешаю картину на стену."]))}</div>
 ${part("Как меняется артикль")}${tab(GEN,["Wo?","*dem*","*der*","*dem*","*den*+n"],["Wohin?","*den*","die","das","die"])}
 ${part("Девять предлогов")}${tab(["Предлог","Перевод","Wo? Dativ","Wohin? Akkusativ"],["in","в","im Schrank","in den Schrank"],["an","у, на (стене)","an der Wand","an die Wand"],["auf","на","auf dem Tisch","auf den Tisch"],["über","над, через","über dem Sofa","über das Sofa"],["unter","под","unter dem Bett","unter das Bett"],["vor","перед","vor der Tür","vor die Tür"],["hinter","за","hinter dem Haus","hinter das Haus"],["neben","рядом с","neben der Lampe","neben die Lampe"],["zwischen","между","zwischen den Stühlen","zwischen die Stühle"])}
 ${text("Короткие формы: in + dem = <b>im</b>, in + das = <b>ins</b>, an + dem = <b>am</b>, an + das = <b>ans</b>.")}
 ${part("Глаголы-пары","Одни говорят, где вещь, другие, куда её положили")}${tab(["Wo?","Wohin?","Перевод"],["liegen","legen","лежать, класть"],["stehen","stellen","стоять, ставить"],["sitzen","setzen","сидеть, сажать"],["hängen","hängen","висеть, вешать"])}
 ${lines(["Die Flasche steht auf *dem* Tisch.","Бутылка стоит на столе."],["Ich stelle die Flasche auf *den* Tisch.","Я ставлю бутылку на стол."],["Die Katze sitzt unter *dem* Stuhl.","Кошка сидит под стулом."])}
 ${part("Где чаще всего ошибаются")}${text(list("Движение само по себе ещё не Akkusativ. Важно, меняется ли место: Ich laufe <b>im Park</b> (бегаю по парку, где?), но Ich laufe <b>in den Park</b> (бегу в парк, куда?).","Про время in, an и vor требуют Dativ: <b>im Sommer, am Montag, vor einem Jahr</b>.","В страну с артиклем едут с <b>in</b> + Akkusativ: in die Schweiz, in die Türkei. Без артикля берут <b>nach</b>: nach Deutschland.","В устойчивых сочетаниях с глаголом вопрос «куда» не помогает: warten <b>auf den</b> Bus. Их список в "+rule("rektion","управлении глаголов")+"."))}
 <p class="tlinks">${rule("dativ","Предлоги, где всегда Dativ")}${rule("akkusativ","Предлоги, где всегда Akkusativ")}</p>`}};
