// Упражнения к правилам, без экрана: какие бывают задания и как собрать из них занятие. Показывает main.js, проверяет tests/drills.test.mjs
// Строка: предложение | перевод | почему. [верно/нет/нет] даёт выбор, без скобок предложение собирают по словам, после ~ другой верный порядок.
import {CATALOG} from "./catalog.js";
import {umlaut} from "./import.js";
const TEXT={
kasus:`
[Der/Den/Dem] Kaffee ist heiß.|Кофе горячий.|Что горячее? Это Nominativ: der.
Ich brauche [einen/ein/einem] Arzt.|Мне нужен врач.|После brauchen стоит Akkusativ: ein → einen.
Ich danke [dem/den/der] Arzt.|Я благодарю врача.|После danken всегда Dativ: der → dem.
Das ist die Tür [des/dem/das] Hauses.|Это дверь дома.|Дверь чего? Это Genitiv: das → des, а слово получает -es.
[Wem/Wen/Wer] gehört das Auto?|Кому принадлежит машина?|Кому? Это Dativ: wem.
[Wen/Wem/Wer] hast du gesehen?|Кого ты видел?|Кого? Это Akkusativ: wen.
[Wer/Wen/Wem] hat angerufen?|Кто звонил?|Кто? Это Nominativ: wer.
[Wessen/Wem/Wen] Tasche ist das?|Чья это сумка?|Чья? Это Genitiv: wessen.
Wegen [des/dem/den] Regens bleiben wir zu Hause.|Из-за дождя мы остаёмся дома.|После wegen стоит Genitiv, это видно по -s в Regens: der → des.
Der Film gefällt [den/die/der] Kindern.|Фильм нравится детям.|После gefallen стоит Dativ. Во множественном числе die → den.
Er ist [ein/einen/einem] guter Arzt.|Он хороший врач.|После sein стоит Nominativ: ein.
Ich rufe [den/dem/der] Arzt an.|Я звоню врачу.|После anrufen стоит Akkusativ, хотя по-русски «кому»: der → den.
Ich zeige [der/die/das] Frau den Weg.|Я показываю женщине дорогу.|Показываю кому? Это Dativ: die → der.
Der Vater gibt dem Sohn [den/der/dem] Schlüssel.|Отец даёт сыну ключ.|Даёт что? Это Akkusativ: der → den.
Das Fahrrad gehört [dem/das/den] Mädchen.|Велосипед принадлежит девочке.|После gehören всегда Dativ: das → dem.
Das Ende [der/die/den] Geschichte ist traurig.|Конец истории грустный.|Конец чего? Это Genitiv: die → der.`,
akkusativ:`
Ich habe [einen/ein/einem] Bruder.|У меня есть брат.|После haben стоит Akkusativ: ein → einen.
Es gibt hier [einen/ein/einem] Park.|Здесь есть парк.|После es gibt всегда Akkusativ: ein → einen.
Wir essen [den/der/dem] Kuchen.|Мы едим пирог.|Едим что? Это Akkusativ: der → den.
Sie kauft [einen/ein/einem] Mantel.|Она покупает пальто.|Покупает что? Mantel мужского рода: ein → einen.
Ich rufe [den/dem/der] Chef an.|Я звоню начальнику.|После anrufen стоит Akkusativ: der → den.
Frag [den/dem/der] Lehrer!|Спроси учителя!|После fragen стоит Akkusativ: der → den.
Ich lerne [jeden/jeder/jedem] Tag.|Я учусь каждый день.|Время без предлога стоит в Akkusativ: jeder → jeden.
Das Geschenk ist für [den/dem/der] Vater.|Подарок для папы.|После für всегда Akkusativ: der → den.
Wir gehen durch [den/dem/der] Park.|Мы идём через парк.|После durch всегда Akkusativ: der → den.
Wir sitzen um [den/dem/der] Tisch.|Мы сидим вокруг стола.|После um всегда Akkusativ: der → den.
Das Auto fährt gegen [einen/einem/ein] Baum.|Машина врезается в дерево.|После gegen всегда Akkusativ: ein → einen.
Ohne [dich/dir/du] gehe ich nicht.|Без тебя я не пойду.|После ohne всегда Akkusativ: du → dich.
Ich habe [keinen/kein/keinem] Hunger.|Я не голоден.|После haben стоит Akkusativ, а Hunger мужского рода: kein → keinen.
Er liest [eine/einer/einen] Zeitung.|Он читает газету.|Akkusativ, но у женского рода в нём ничего не меняется.
Das ist [ein/einen/einem] Hund.|Это собака.|После sein стоит Nominativ, а не Akkusativ: ein.
Ich gebe dem Kind [den/der/dem] Ball.|Я даю ребёнку мяч.|Даю что? Это Akkusativ: der → den.`,
wechsel:`
Das Buch liegt auf [dem/den/der] Tisch.|Книга лежит на столе.|Лежит где? Это Dativ: der → dem.
Ich lege das Buch auf [den/dem/der] Tisch.|Я кладу книгу на стол.|Кладу куда? Это Akkusativ: der → den.
Ich bin in [der/die/das] Küche.|Я на кухне.|Где? Это Dativ: die → der.
Ich gehe in [die/der/dem] Küche.|Я иду на кухню.|Куда? Это Akkusativ: die не меняется.
Das Bild hängt an [der/die/das] Wand.|Картина висит на стене.|Висит где? Это Dativ: die → der.
Ich hänge das Bild an [die/der/dem] Wand.|Я вешаю картину на стену.|Вешаю куда? Это Akkusativ: die не меняется.
Die Katze sitzt unter [dem/den/der] Stuhl.|Кошка сидит под стулом.|Сидит где? Это Dativ: der → dem.
Ich stelle die Flasche auf [den/dem/der] Tisch.|Я ставлю бутылку на стол.|Ставлю куда? Это Akkusativ: der → den.
Wir gehen heute [ins/im/am] Kino.|Мы идём сегодня в кино.|Идём куда? in + das = ins.
Wir sind heute [im/ins/ans] Kino.|Мы сегодня в кино.|Мы где? in + dem = im.
Die Flasche [steht/stellt/legt] auf dem Tisch.|Бутылка стоит на столе.|Где? Вещь уже на месте: stehen. А stellen значит «ставить».
Er [legt/liegt/sitzt] das Handy neben die Lampe.|Он кладёт телефон рядом с лампой.|Куда? Кладёт: legen. А liegen значит «лежать».
Das Auto steht vor [dem/das/den] Haus.|Машина стоит перед домом.|Стоит где? Это Dativ: das → dem.
Im Sommer fahren wir in [die/der/dem] Schweiz.|Летом мы едем в Швейцарию.|Едем куда? Это Akkusativ: die не меняется.
Die Lampe hängt über [dem/den/das] Sofa.|Лампа висит над диваном.|Висит где? Это Dativ: das → dem.
Ich stelle das Fahrrad hinter [das/dem/der] Haus.|Я ставлю велосипед за дом.|Ставлю куда? Это Akkusativ: das не меняется.`,
artikel:`
Ich sehe [den/der/dem] Hund.|Я вижу собаку.|Вижу кого? Это Akkusativ: der → den.
[Der/Den/Dem] Hund schläft.|Собака спит.|Кто спит? Это Nominativ: der.
Ich helfe [dem/das/den] Kind.|Я помогаю ребёнку.|После helfen всегда Dativ: das → dem.
Ich kaufe [einen/ein/einem] Tisch.|Я покупаю стол.|Покупаю что? Это Akkusativ, а Tisch мужского рода: ein → einen.
Ich spreche mit [der/die/den] Frau.|Я говорю с женщиной.|После mit всегда Dativ: die → der.
Das ist [ein/einen/einem] Tisch.|Это стол.|После sein стоит Nominativ, артикль не меняется.
Das Auto [des/der/dem] Lehrers ist neu.|Машина учителя новая.|Чья машина? Это Genitiv: der → des, а слово получает -s.
Die Tasche [der/die/den] Frau ist rot.|Сумка женщины красная.|Чья сумка? Это Genitiv: die → der.
Er liest [das/dem/der] Buch.|Он читает книгу.|Akkusativ, но у das в нём ничего не меняется.
Wir spielen mit [den/die/dem] Kindern.|Мы играем с детьми.|Dativ множественного числа: die → den, а слово получает -n.
Sie hat [eine/einen/einer] Katze.|У неё есть кошка.|После haben стоит Akkusativ, но у die в нём ничего не меняется.
Er wohnt in [einem/einen/ein] Haus.|Он живёт в доме.|Живёт где? Это Dativ: ein → einem.
Ich gebe [dem/den/der] Mann das Buch.|Я даю мужчине книгу.|Даю кому? Это Dativ: der → dem.
Kennst du [den/der/dem] Mann?|Ты знаешь этого мужчину?|Знаешь кого? Это Akkusativ: der → den.
[Die/Der/Den] Frau kauft Brot.|Женщина покупает хлеб.|Кто покупает? Это Nominativ: die.
Ich suche [den/der/dem] Schlüssel.|Я ищу ключ.|Ищу что? Это Akkusativ: der → den.`,
personal:`
Ich liebe [dich/dir/du].|Я люблю тебя.|Люблю кого? Это Akkusativ: du → dich.
Kannst du [mir/mich/ich] helfen?|Можешь мне помочь?|После helfen всегда Dativ: ich → mir.
Kennst du [ihn/ihm/er]?|Ты его знаешь?|Знаешь кого? Это Akkusativ: er → ihn.
Das Buch gehört [ihr/sie/er].|Книга принадлежит ей.|Принадлежит кому? Это Dativ: sie → ihr.
Kommst du mit [uns/wir/unser]?|Ты идёшь с нами?|После mit всегда Dativ: wir → uns.
Das ist für [Sie/Ihnen/Ihr].|Это для Вас.|После für всегда Akkusativ, а Sie в нём не меняется.
Wie geht es [dir/dich/du]?|Как у тебя дела?|В этой фразе всегда Dativ: du → dir.
Ich rufe [dich/dir/du] morgen an.|Я позвоню тебе завтра.|По-русски «тебе», но anrufen требует Akkusativ: dich.
Wo ist der Tisch? [Er/Es/Sie] ist in der Küche.|Где стол? Он на кухне.|der Tisch мужского рода, поэтому er.
Die Lampe ist neu. [Sie/Es/Er] ist schön.|Лампа новая. Она красивая.|die Lampe женского рода, поэтому sie.
Ich danke [Ihnen/Sie/Ihr].|Я благодарю Вас.|По-русски «Вас», но danken требует Dativ: Ihnen.
[Mir/Mich/Ich] ist kalt.|Мне холодно.|Холодно кому? Это Dativ, как и в русском.
Er wartet auf [sie/ihr/ihnen].|Он ждёт её.|warten auf требует Akkusativ, а sie в нём не меняется.
Ich fahre mit [ihm/ihn/er].|Я еду с ним.|После mit всегда Dativ: er → ihm.
Wir besuchen [euch/ihr/eure].|Мы навещаем вас.|Навещаем кого? Это Akkusativ: ihr → euch.
Gefällt [dir/dich/du] der Film?|Тебе нравится фильм?|Нравится кому? Это Dativ: du → dir.`,
possessiv:`
Ich suche [meinen/mein/meinem] Schlüssel.|Я ищу свой ключ.|Ищу что? Это Akkusativ, а Schlüssel мужского рода: meinen.
[Meine/Mein/Meinen] Katze schläft.|Моя кошка спит.|die Katze, поэтому meine.
Anna liebt [ihren/seinen/ihr] Mann.|Анна любит своего мужа.|Анна это она, значит ihr. Мужа кого? Akkusativ: ihren.
Paul besucht [seine/ihre/sein] Mutter.|Пауль навещает свою маму.|Пауль это он, значит sein. А die Mutter даёт окончание -e.
Ich fahre mit [meinem/meinen/mein] Freund.|Я еду со своим другом.|После mit всегда Dativ, а Freund мужского рода: meinem.
[Unser/Unsere/Unseren] Haus ist alt.|Наш дом старый.|das Haus в Nominativ, поэтому без окончания.
Wo wohnt [deine/dein/deinen] Schwester?|Где живёт твоя сестра?|die Schwester, поэтому deine.
Das ist das Auto [meines/meinem/mein] Vaters.|Это машина моего папы.|Чья машина? Это Genitiv: meines Vaters.
Wie ist [Ihr/Ihre/Ihren] Name?|Как Вас зовут?|der Name в Nominativ, поэтому без окончания.
Sie hilft [ihrer/ihre/ihren] Mutter.|Она помогает своей маме.|После helfen всегда Dativ, а Mutter женского рода: ihrer.
Wo ist [euer/eure/euren] Hund?|Где ваша собака?|der Hund в Nominativ, поэтому без окончания.
[Eure/Euer/Euren] Katze ist süß.|Ваша кошка милая.|die Katze даёт -e, а внутри euer буква e выпадает.
Wir lieben [unsere/unser/unserer] Stadt.|Мы любим свой город.|die Stadt в Akkusativ: unsere.
Die Kinder spielen mit [ihrem/ihr/ihren] Ball.|Дети играют со своим мячом.|После mit всегда Dativ, а Ball мужского рода: ihrem.
Er hat [sein/seinen/seine] Handy vergessen.|Он забыл свой телефон.|das Handy в Akkusativ не меняется, поэтому без окончания.
Ich wohne bei [meinen/meine/meiner] Eltern.|Я живу у родителей.|После bei всегда Dativ, а во множественном числе это -en.`,
satz:`
Heute lerne ich Deutsch.|Сегодня я учу немецкий.|Heute заняло первое место, глагол на втором, ich за ним.
Am Abend gehen wir ins Kino.|Вечером мы идём в кино.|Am Abend это одно место, сразу за ним глагол.
Diesen Film kenne ich schon.|Этот фильм я уже знаю.|Глагол на втором месте, даже если начали с фильма.
Ich möchte heute Brot kaufen. ~ Ich möchte Brot heute kaufen.|Я хочу сегодня купить хлеб.|möchte на втором месте, а kaufen в самом конце.
Morgen fahre ich nach Berlin.|Завтра я еду в Берлин.|Morgen, потом глагол, потом ich.
Der Zug kommt um acht an.|Поезд прибывает в восемь.|У ankommen приставка an уходит в самый конец.
Ich bleibe zu Hause, weil ich krank bin.|Я останусь дома, потому что болею.|После weil глагол уходит в конец.
Ich weiß, dass du recht hast.|Я знаю, что ты прав.|После dass глагол уходит в конец.
Ich bin müde, deshalb gehe ich nach Hause.|Я устал, поэтому иду домой.|deshalb занимает первое место, за ним сразу глагол.
Wenn ich Zeit habe, komme ich.|Если у меня будет время, я приду.|После wenn глагол в конце, а вторая часть начинается с глагола.
Wir haben gestern einen Film gesehen. ~ Wir haben einen Film gestern gesehen.|Мы вчера посмотрели фильм.|haben на втором месте, gesehen в самом конце.
Am Montag habe ich keine Zeit.|В понедельник у меня нет времени.|Am Montag это одно место, сразу за ним глагол.
Am Abend [gehen wir/wir gehen] ins Kino.|Вечером мы идём в кино.|Первое место уже занято, поэтому сразу глагол.
Ich bleibe hier, weil ich [müde bin/bin müde].|Я останусь здесь, потому что устал.|После weil глагол уходит в конец.
Dann [essen wir/wir essen] zusammen.|Потом мы поедим вместе.|dann занимает первое место, за ним сразу глагол.
Ich bin müde, aber [ich lerne/lerne ich] weiter.|Я устал, но учусь дальше.|aber не занимает места, порядок обычный.`,
fragen:`
[Wo/Wohin/Woher] wohnst du?|Где ты живёшь?|Где: wo. Куда: wohin. Откуда: woher.
[Wohin/Wo/Woher] gehst du?|Куда ты идёшь?|Куда: wohin. Где: wo. Откуда: woher.
[Woher/Wohin/Wo] kommen Sie?|Откуда Вы?|Откуда: woher. Где: wo. Куда: wohin.
[Wen/Wer/Wem] suchst du?|Кого ты ищешь?|Кого? Это Akkusativ: wer → wen, как der → den.
[Wem/Wen/Wer] hilfst du?|Кому ты помогаешь?|Кому? Это Dativ: wer → wem, как der → dem.
[Wer/Wen/Wem] kommt heute?|Кто сегодня придёт?|Кто? Это Nominativ: wer.
[Wie viel/Wie viele] kostet das?|Сколько это стоит?|Не посчитать штуками, поэтому wie viel.
[Wie viele/Wie viel] Kinder haben Sie?|Сколько у Вас детей?|Детей можно посчитать, поэтому wie viele.
[Wann/Wenn/Wie] kommt der Zug?|Когда придёт поезд?|В вопросе «когда» это wann. Wenn значит «если» и «когда» внутри предложения.
[Welcher/Welche/Welches] Bus fährt zum Bahnhof?|Какой автобус идёт до вокзала?|der Bus, поэтому welcher.
Mit [wem/wen/wer] sprichst du?|С кем ты говоришь?|После mit всегда Dativ: wem.
Kommst du nicht? [Doch/Ja], ich komme.|Ты не придёшь? Приду.|На вопрос с отрицанием возражают словом doch.
Hast du das Buch gelesen?|Ты прочитал книгу?|Глагол первый, gelesen в самом конце.
Können Sie mir helfen?|Вы можете мне помочь?|Глагол первый, за ним тот, кто действует, helfen в конце.
Wann fängt der Film an?|Когда начинается фильм?|Вопросительное слово, глагол на втором месте, приставка an в конце.
Warum hast du nicht angerufen?|Почему ты не позвонил?|Вопросительное слово, глагол на втором месте, angerufen в конце.
Wie lange bleibst du hier?|Ты здесь надолго?|Wie lange это одно место, за ним глагол.
Wissen Sie, wo der Bahnhof ist?|Вы знаете, где вокзал?|Вопрос внутри другого предложения ставит глагол в конец.`,
negation:`
Ich habe [kein/nicht/keinen] Auto.|У меня нет машины.|Было бы ein Auto, значит kein. das в Akkusativ не меняется.
Ich trinke [keinen/nicht/keine] Kaffee.|Я не пью кофе.|Слово без артикля отрицает kein. der Kaffee в Akkusativ: keinen.
Das Hotel ist [nicht/kein/keine] teuer.|Отель недорогой.|Прилагательное отрицает nicht.
Wir haben [keine/nicht/keinen] Zeit.|У нас нет времени.|Слово без артикля отрицает kein. die Zeit: keine.
Das ist [nicht/kein/nein] mein Koffer.|Это не мой чемодан.|Перед mein стоит nicht.
Ich wohne [nicht/kein/nein] in Berlin.|Я живу не в Берлине.|Место отрицает nicht, и стоит оно перед предлогом.
[Nein/Nicht/Kein], ich komme nicht.|Нет, я не приду.|Ответ «нет» это nein.
Hast du keinen Hunger? [Doch/Ja/Nein], ich habe Hunger!|Ты не голоден? Голоден!|На вопрос с отрицанием возражают словом doch.
Ich weiß [nichts/niemand/kein].|Я ничего не знаю.|Ничего: nichts. Второе отрицание не нужно.
[Niemand/Nicht/Nichts] ist gekommen.|Никто не пришёл.|Никто: niemand. Второе отрицание не нужно.
Er kommt [nie/nein/kein] zu spät.|Он никогда не опаздывает.|Никогда: nie.
Ich bin [noch nicht/nicht mehr] fertig.|Я ещё не готов.|Ещё не: noch nicht. Больше не: nicht mehr.
Er wohnt [nicht mehr/noch nicht] hier.|Он здесь больше не живёт.|Больше не: nicht mehr. Ещё не: noch nicht.
Ich kann nicht schwimmen.|Я не умею плавать.|nicht стоит перед второй частью глагола.
Ich kenne den Mann nicht.|Я не знаю этого мужчину.|Отрицается всё действие, поэтому nicht в конце.
Er ruft nicht an.|Он не звонит.|nicht стоит прямо перед приставкой.`,
dativ:`
Ich fahre mit [dem/den/der] Bus.|Я еду на автобусе.|После mit всегда Dativ: der → dem.
Ich komme [aus/bei/zu] Deutschland.|Я из Германии.|Откуда родом: aus.
Ich wohne [bei/zu/nach] meiner Oma.|Я живу у бабушки.|У человека: bei.
Morgen fahre ich [nach/zu/bei] Berlin.|Завтра я еду в Берлин.|В город или страну без артикля: nach.
Ich gehe [zum/zur/nach] Arzt.|Я иду к врачу.|К человеку: zu, а zu + dem = zum.
Sie geht [zur/zum/nach] Arbeit.|Она идёт на работу.|zu + der = zur, потому что die Arbeit.
Ich lerne [seit/nach/aus] einem Jahr Deutsch.|Я учу немецкий уже год.|Началось раньше и ещё продолжается: seit.
Ich gehe jetzt [nach/zu/aus] Hause.|Я иду домой.|Домой: nach Hause. Дома: zu Hause.
Er ist heute [zu/nach/bei] Hause.|Он сегодня дома.|Дома: zu Hause. Домой: nach Hause.
Das Geschenk ist [von/seit/nach] meiner Mutter.|Подарок от моей мамы.|От человека: von.
[Nach/Seit/Aus] dem Essen trinke ich Kaffee.|После еды я пью кофе.|После чего-то: nach.
Sie spielt mit [den/die/der] Kindern.|Она играет с детьми.|Dativ множественного числа: die → den, а слово получает -n.
Er kommt aus [der/die/dem] Schweiz.|Он из Швейцарии.|После aus всегда Dativ: die Schweiz → der Schweiz.
Ich war gestern [beim/zum/vom] Arzt.|Я был вчера у врача.|Был у кого? bei + dem = beim.
Ich komme gerade [vom/zur/beim] Bahnhof.|Я как раз иду с вокзала.|Откуда? von + dem = vom.
Ich fahre mit [meinem/meinen/mein] Auto.|Я еду на своей машине.|После mit всегда Dativ: mein → meinem.`};
const task=(l,i)=>{const [s,ru,why]=l.split("|"),m=s.match(/^(.*?)\[(.+?)\](.*)$/);
  if(!m){const [a,...alt]=s.split(" ~ ");return{i,k:"order",a,...alt.length&&{alt},ru,why,say:a}}
  const o=m[2].split("/");return{i,k:"pick",s:[m[1],m[3]],o,a:o[0],ru,why,say:m[1]+o[0]+m[3]}};
export const BANK=Object.fromEntries(Object.entries(TEXT).map(([k,t])=>[k,t.trim().split("\n").map(task)]));

const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const lines=c=>(c[3]||"").split("\n"),cards=f=>CATALOG.filter(f).flatMap(p=>p.cards);
const byWord=l=>[...new Map(l.map(c=>[c[1],c])).values()];

// ===== Артикль и множественное число: слова из готовых тем =====
// род по окончанию: только надёжные правила (доля совпадений по словарю 91–100%), «-e» слабее
export const ENDS=[[/ung$/,"die","-ung"],[/heit$/,"die","-heit"],[/keit$/,"die","-keit"],[/schaft$/,"die","-schaft"],[/tät$/,"die","-tät"],[/ion$/,"die","-ion"],[/chen$/,"das","-chen"],[/lein$/,"das","-lein"],[/ment$/,"das","-ment"],[/um$/,"das","-um"],[/ling$/,"der","-ling"],[/ismus$/,"der","-ismus"],[/e$/,"die","-e"]];
const NOUNS=byWord(cards(p=>p.level!=="B1").filter(c=>/^(der|die|das) \S+$/.test(c[1])&&!/Только множественное/.test(c[3]||"")));
const article=()=>NOUNS.flatMap(c=>{const [g,w]=c[1].split(" "),e=w.length>4&&ENDS.find(x=>x[0].test(w));
  return e?[{i:w,k:"pick",lab:"Какой артикль?",w,o:["der","die","das"],keep:1,a:g,ru:c[2],say:c[1],full:c[1],
    why:e[1]===g?`Слова на ${e[2]} ${e[2]==="-e"?"чаще":"почти"} всегда ${e[1]}.`.replace("чаще всегда","чаще всего"):`Это исключение: слова на ${e[2]} обычно ${e[1]}.`}]:[]});
// похожие, но неверные формы множественного числа
export const pluralOpts=(b,ok)=>{const u=umlaut(b),e=b.endsWith("e")?["","n","s","r"]:["","e","en","er","s"];
  return shuffle([ok,...shuffle(uniq([...e.map(x=>b+x),...e.map(x=>u+x)]).filter(x=>x!==ok)).slice(0,3)])};
const many=()=>NOUNS.flatMap(c=>{const pl=lines(c).find(l=>l.startsWith("Plural: "))?.match(/^Plural: die (\S+)/)?.[1];
  return pl?[{i:c[1],k:"pick",lab:"Как будет много?",w:c[1],o:pluralOpts(c[1].split(" ")[1],pl).map(x=>"die "+x),a:"die "+pl,ru:c[2],say:"die "+pl,full:"die "+pl,why:`${c[1]} → die ${pl}`}]:[]});

// ===== Глаголы: три формы =====
const FORMS=/^(?:(e[rs]) ([^,]+), )?([^–]+) – ((?:hat|ist) .+)$/;
// у этих верны две формы или форма зависит от смысла: слабый вариант за ошибку не выдаём
const TWO=new Set(["backen","senden","schaffen","hängen","erschrecken","schmelzen","wiegen","weichen","verderben"]);
// только здесь путать hat и ist точно ошибка: у fahren, schwimmen, liegen бывает и так и так
const IST=new Set("gehen kommen bleiben sein werden fallen einschlafen aufstehen sterben wachsen einsteigen aussteigen umsteigen steigen verschwinden geschehen gelingen".split(" "));
const HAT=new Set("schreiben finden trinken singen sprechen helfen nehmen gewinnen beginnen geben lesen sehen essen vergessen verlieren schließen tragen waschen einladen schlafen lassen rufen anrufen anfangen haben verstehen bekommen wissen kennen denken bringen treffen".split(" "));
const V="aeiouäöü",vowel=(w,tail)=>{const m=w.match(new RegExp(`^(.*?)([${V}]+)([^${V}]+)(${tail})$`));if(!m)return[];
  return shuffle((m[3].length>1?["a","i","o","e"]:["a","ie","o","e"]).filter(x=>x!==m[2]).map(x=>m[1]+x+m[3]+m[4]))};
export const VERBS=byWord(cards(p=>p.id.startsWith("st-"))).map(c=>{const [,who="er",er,past,part]=lines(c)[0].match(FORMS);return{inf:c[1],ru:c[2],who,er,past,part}});
export function verbOpts(v,form){
  const [first,...rest]=v[form].split(" "),pre=form!=="part"&&rest.length&&rest[0]!=="sich"?rest[0]:v.past.match(/ (?!sich)(\S+)$/)?.[1]||"";
  const base=v.inf.replace("sich ","").slice(pre.length),st=base.replace(/e?n$/,""),e=/[td]$/.test(st)?"e":"",tail=rest.length?" "+rest.join(" "):"",two=TWO.has(v.inf);let bad;
  if(form==="part"){const last=rest.at(-1),mid=v.part.slice(0,-last.length),ge=pre||last.startsWith("ge")&&(!base.startsWith("ge")||last.startsWith("geg"));
    bad=[...two?[]:[mid+pre+(ge?"ge":"")+st+e+"t"],...IST.has(v.inf)?["hat"+v.part.slice(3)]:HAT.has(v.inf)?["ist"+v.part.slice(3)]:[],...vowel(last,"en|t").map(x=>mid+x)]}
  else bad=[...two?[]:[st+e+(form==="past"?"te":"t")+tail],...vowel(first,form==="past"?"e?":"t|").map(x=>x+tail)];
  const weak=two&&st+e+"t"; // слабую форму могла дать и замена гласной
  return shuffle([v[form],...uniq(bad).filter(x=>x!==v[form]&&!(weak&&x.includes(weak))).slice(0,3)])}
const FORM={er:"Форма для er, sie, es",past:"Präteritum: вчера он …",part:"Partizip II с hat или ist"};
const verb=(v,f)=>{const forms=["past","part",...v.er?["er"]:[]],form=forms.includes(f)?f:forms[Math.random()*forms.length|0],why=`${v.inf} – ${v.past} – ${v.part}${v.er?`, ${v.who} ${v.er}`:""}`;
  const typed=form!=="er"&&!TWO.has(v.inf)&&(Math.random()<.35||verbOpts(v,form).length<3);
  return{i:v.inf,f:form,k:typed?"type":"pick",lab:v.who==="es"?FORM[form].replace("он …","это …"):FORM[form],w:v.inf,...!typed&&{o:verbOpts(v,form)},a:v[form],ru:v.ru,why,say:v.inf,full:v.who+" "+v[form]}};

// ===== Глаголы: управление =====
const base=t=>t.replace(/ (an|auf|aus|für|in|mit|nach|über|um|unter|von|vor|zu)$/,"");
const GOV=cards(p=>p.id.startsWith("gov-")).map(c=>{const l=lines(c),key=l.at(-1);return{t:c[1],b:base(c[1]),ru:c[2],ex:l.at(-2),key}}),KEYS=uniq(GOV.map(g=>g.key).filter(k=>!k.startsWith("+")));
// что ещё бывает с этим глаголом: за ошибку не выдаём
const ALSO={kämpfen:["um"],"sich streiten":["über"],denken:["über"],schreiben:["über"],sterben:["von","unter"],leiden:["an"],arbeiten:["mit"],sprechen:["von"],berichten:["von"],erzählen:["über"],schützen:["von"],anfangen:["von"],"sich unterhalten":["mit"],diskutieren:["mit"]};
export const gov=g=>{const bare=g.key.startsWith("+"),said={ru:g.ru,why:g.ex,say:g.t,full:g.t+" + "+g.key.split("+ ")[1]};
  if(bare)return{i:g.t+"+",k:"pick",lab:"Какой падеж?",w:g.t,o:["+ Dat","+ Akk"],keep:1,a:g.key,...said};
  const p=g.key.split(" ")[0],used=[...GOV.filter(x=>x.b===g.b).map(x=>x.key.split(" ")[0]),...ALSO[g.b]||[]];
  const swap=/^(an|auf|in|über|unter|vor)$/.test(p)?[p+(g.key.endsWith("Akk")?" + Dat":" + Akk")]:[],m=(" "+g.ex).match(new RegExp("^(.*?\\s)"+p+"(?=\\s)(.*)$"));
  return{i:g.t,k:"pick",lab:"Какой предлог и падеж?",...m?{s:[m[1].trimStart(),m[2]],gap:p}:{},w:g.b,o:shuffle([g.key,...[...swap,...shuffle(KEYS.filter(k=>!used.includes(k.split(" ")[0])))].slice(0,3)]),a:g.key,...said}};

const GEN={"der-die-das":article,plural:many,verben:()=>shuffle(VERBS).map(verb),rektion:()=>GOV.map(gov)};
export const SIZE=10;
// занятие из десяти заданий. mine: слова человека, до половины заданий берём из них
export function makeDrill(r,mine=new Set()){const all=shuffle(BANK[r]||GEN[r]());
  const own=BANK[r]?[]:all.filter(q=>mine.has(q.say)||mine.has(q.w)).slice(0,SIZE/2);
  return shuffle([...own,...all.filter(q=>!own.includes(q))].slice(0,SIZE)).map(q=>q.k==="pick"&&!q.keep?{...q,o:shuffle(q.o)}:q)}
// постоянное имя задания для списка ошибок: у написанных это вид и само предложение, у глаголов ещё и форма
export const keyOf=(r,q)=>r+"/"+(BANK[r]?q.k+"/"+q.say:q.f?q.i+"/"+q.f:q.i);
// задание по имени; пусто, если его больше нет
const POOL={};
export function taskOf(key){const n=key.indexOf("/"),r=key.slice(0,n),id=key.slice(n+1);if(n<0||!Object.hasOwn(BANK,r)&&!Object.hasOwn(GEN,r))return;
  const v=r==="verben"&&VERBS.find(v=>v.inf===id.split("/")[0]),q=v?verb(v,id.split("/")[1]):r==="verben"?null:(POOL[r]??=BANK[r]||GEN[r]()).find(q=>keyOf(r,q)===key);
  return q&&(q.k==="pick"&&!q.keep?{...q,o:shuffle(q.o)}:q)}
// плитки для сборки предложения: точку и вопрос в конце не показываем
export const tiles=q=>q.a.replace(/[.?!]$/,"").split(" ");
const flat=s=>s.replace(/[.?!]$/,"").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/\s+/g," ").trim();
// ok: верно; msg: что не так; again: ответ не засчитываем, просим дополнить
export function check(q,v){if(q.k==="pick")return{ok:v===q.a};
  const g=flat(v);if(q.k==="order")return{ok:[q.a,...q.alt||[]].some(a=>flat(a)===g)};
  const a=flat(q.a);if(g.replace(/^(er|sie|es) /,"")===a)return{ok:true};
  if(/^(hat|ist) /.test(a)){const w=a.slice(4);if(g===w)return{ok:false,again:"Добавь hat или ist"};if(g.slice(4)===w)return{ok:false,msg:"Форма верная, а вспомогательный глагол другой."}}
  return{ok:false}}
