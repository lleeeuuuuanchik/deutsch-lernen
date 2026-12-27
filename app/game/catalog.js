// Готовые наборы по уровням: появляются у человека, только когда он их добавит.
// Строка: немецкий | русский | форма | пример. Форма: у существительных множественное число (пусто: его нет, «pl»: только множественное),
// у глаголов прошедшее, у прилагательных сравнение. Пятым полем управление: «auf + Akk». id карточки строится из набора и слова: слова можно переставлять и добавлять, но не переименовывать.
import {STRONG,GOVERN} from "./verbs.js";
const RAW=[
["a1-essen","A1","Еда и напитки",`
das Frühstück|завтрак|die Frühstücke|Das Frühstück ist fertig.
das Mittagessen|обед|die Mittagessen|Das Mittagessen ist um eins.
das Abendessen|ужин|die Abendessen|Ich koche heute das Abendessen.
der Käse|сыр||Der Käse kommt aus der Schweiz.
die Milch|молоко||Die Milch ist im Kühlschrank.
das Ei|яйцо|die Eier|Ich esse ein Ei zum Frühstück.
das Fleisch|мясо||Sie isst kein Fleisch.
der Fisch|рыба|die Fische|Der Fisch schmeckt sehr gut.
das Gemüse|овощи||Das Gemüse ist frisch.
das Obst|фрукты||Obst ist gesund.
die Kartoffel|картофель|die Kartoffeln|Die Kartoffel ist noch heiß.
der Reis|рис||Heute gibt es Reis mit Gemüse.
die Suppe|суп|die Suppen|Die Suppe ist zu salzig.
der Kuchen|пирог, торт|die Kuchen|Der Kuchen ist mit Äpfeln.
der Zucker|сахар||Ich trinke Tee ohne Zucker.
das Salz|соль||Gib mir bitte das Salz.
der Kaffee|кофе||Der Kaffee ist stark.
der Tee|чай|die Tees|Der Tee ist noch heiß.
trinken|пить|trank – hat getrunken|Möchtest du etwas trinken?
essen|есть, кушать|er isst, aß – hat gegessen|Wir essen um sieben Uhr.`],
["a1-einkaufen","A1","Покупки и деньги",`
der Supermarkt|супермаркет|die Supermärkte|Der Supermarkt ist bis acht Uhr offen.
das Geschäft|магазин, дело|die Geschäfte|Das Geschäft ist heute geschlossen.
der Preis|цена|die Preise|Der Preis ist zu hoch.
die Kasse|касса|die Kassen|Bitte zahlen Sie an der Kasse.
der Euro|евро|die Euros|Das kostet einen Euro.
die Tasche|сумка, карман|die Taschen|Die Tasche ist neu.
die Größe|размер|die Größen|Welche Größe haben Sie?
der Kunde|клиент, покупатель|die Kunden|Der Kunde möchte bezahlen.
die Verkäuferin|продавщица|die Verkäuferinnen|Die Verkäuferin ist sehr nett.
das Angebot|предложение, акция|die Angebote|Das Angebot gilt nur heute.
die Flasche|бутылка|die Flaschen|Die Flasche ist leer.
der Markt|рынок|die Märkte|Der Markt ist am Samstag.
die Liste|список|die Listen|Die Liste liegt auf dem Tisch.
bezahlen|платить, оплачивать|bezahlte – hat bezahlt|Kann ich mit Karte bezahlen?
brauchen|нуждаться|brauchte – hat gebraucht|Wir brauchen noch Milch.
suchen|искать|suchte – hat gesucht|Ich möchte eine Jacke suchen.
verkaufen|продавать|verkaufte – hat verkauft|Er will sein Auto verkaufen.
geschlossen|закрыто||Am Sonntag ist alles geschlossen.
offen|открытый|offener, am offensten|Die Tür ist offen.
günstig|выгодный, недорогой|günstiger, am günstigsten|Die Schuhe sind günstig.
br6@kosten|стоить|kostete – hat gekostet|Was kosten die Äpfel?`],
["a1-wohnen","A1","Дом и мебель",`
die Küche|кухня|die Küchen|Die Küche ist klein.
das Bad|ванная|die Bäder|Das Bad ist oben.
das Schlafzimmer|спальня|die Schlafzimmer|Das Schlafzimmer ist ruhig.
das Wohnzimmer|гостиная|die Wohnzimmer|Wir sitzen im Wohnzimmer.
das Bett|кровать|die Betten|Das Bett ist bequem.
der Schrank|шкаф|die Schränke|Der Schrank ist voll.
das Sofa|диван|die Sofas|Das Sofa steht am Fenster.
die Lampe|лампа|die Lampen|Die Lampe ist kaputt.
der Kühlschrank|холодильник|die Kühlschränke|Der Kühlschrank ist leer.
der Teppich|ковёр|die Teppiche|Der Teppich ist rot.
der Schlüssel|ключ|die Schlüssel|Wo ist der Schlüssel?
die Miete|арендная плата|die Mieten|Die Miete ist hoch.
der Garten|сад|die Gärten|Der Garten ist sehr schön.
die Treppe|лестница|die Treppen|Die Treppe ist steil.
der Nachbar|сосед|die Nachbarn|Der Nachbar ist freundlich.
wohnen|жить, проживать|wohnte – hat gewohnt|Wir wohnen in Berlin.
aufräumen|убирать, наводить порядок|räumte auf – hat aufgeräumt|Ich muss mein Zimmer aufräumen.
kochen|готовить, варить|kochte – hat gekocht|Er kann gut kochen.
bequem|удобный|bequemer, am bequemsten|Der Stuhl ist bequem.
sauber|чистый|sauberer, am saubersten|Die Küche ist sauber.
lt24@im Bett|в кровати||Er liegt noch im Bett.`],
["a1-koerper","A1","Тело и здоровье",`
der Kopf|голова|die Köpfe|Mir tut der Kopf weh.
die Hand|рука, кисть|die Hände|Gib mir die Hand.
der Arm|рука|die Arme|Der Arm tut weh.
der Fuß|ступня, нога|die Füße|Der Fuß ist kalt.
der Rücken|спина|die Rücken|Der Rücken tut mir weh.
der Bauch|живот|die Bäuche|Mein Bauch tut weh.
der Mund|рот|die Münder|Bitte öffnen Sie den Mund.
die Nase|нос|die Nasen|Die Nase ist rot.
das Ohr|ухо|die Ohren|Das linke Ohr tut weh.
der Zahn|зуб|die Zähne|Der Zahn muss raus.
der Arzt|врач|die Ärzte|Der Arzt kommt gleich.
die Apotheke|аптека|die Apotheken|Die Apotheke ist um die Ecke.
das Medikament|лекарство|die Medikamente|Das Medikament hilft gut.
das Fieber|температура, жар||Das Kind hat Fieber.
der Schmerz|боль|die Schmerzen|Der Schmerz ist weg.
der Termin|назначенная встреча, запись|die Termine|Der Termin ist am Montag.
krank|больной|kränker, am kränksten|Ich bin heute krank.
gesund|здоровый|gesünder, am gesündesten|Bleib gesund!
müde|усталый|müder, am müdesten|Am Abend bin ich müde.
helfen|помогать|er hilft, half – hat geholfen|Können Sie mir helfen?|+ Dat`],
["a1-stadt","A1","Город",`
die Stadt|город|die Städte|Die Stadt ist sehr groß.
der Platz|площадь, место|die Plätze|Der Platz ist in der Mitte.
die Kirche|церковь|die Kirchen|Die Kirche ist sehr alt.
das Museum|музей|die Museen|Das Museum öffnet um zehn.
der Park|парк|die Parks|Der Park ist groß.
die Brücke|мост|die Brücken|Die Brücke ist lang.
das Rathaus|ратуша, мэрия|die Rathäuser|Das Rathaus ist am Markt.
das Gebäude|здание|die Gebäude|Das Gebäude ist neu.
die Schule|школа|die Schulen|Die Schule beginnt um acht.
der Kindergarten|детский сад|die Kindergärten|Der Kindergarten ist neben dem Park.
die Universität|университет|die Universitäten|Die Universität ist im Zentrum.
die Bibliothek|библиотека|die Bibliotheken|Die Bibliothek ist heute geschlossen.
das Krankenhaus|больница|die Krankenhäuser|Das Krankenhaus ist nicht weit.
die Apotheke|аптека|die Apotheken|Wo ist die Apotheke?
der Supermarkt|супермаркет|die Supermärkte|Der Supermarkt ist bis neun offen.
das Restaurant|ресторан|die Restaurants|Das Restaurant ist sehr gut.
das Café|кафе|die Cafés|Das Café ist am Markt.
die Polizei|полиция||Rufen Sie bitte die Polizei!
das Zentrum|центр|die Zentren|Wie komme ich ins Zentrum?
lt5@das Hotel|отель|die Hotels|Das Hotel liegt im Zentrum.
lt8@die Bank|банк|die Banken|Die Bank ist heute geschlossen.
lt10@der Geldautomat|банкомат|die Geldautomaten|Wo ist hier der Geldautomat?
lt12@die Post|почта||Die Post ist neben der Bank.
lt13@das Kino|кино, кинотеатр|die Kinos|Wir gehen heute ins Kino.`],
["a1-beruf","A1","Профессии",`
der Beruf|профессия|die Berufe|Was ist Ihr Beruf?
br2@von Beruf|по профессии||Er ist Schauspieler von Beruf.
arbeiten|работать|arbeitete – hat gearbeitet|Wo arbeiten Sie?
der Lehrer|учитель|die Lehrer|Der Lehrer erklärt die Regel.
die Lehrerin|учительница|die Lehrerinnen|Die Lehrerin ist sehr nett.
der Arzt|врач|die Ärzte|Der Arzt hat heute keine Zeit.
die Ärztin|врач (женщина)|die Ärztinnen|Die Ärztin arbeitet im Krankenhaus.
der Verkäufer|продавец|die Verkäufer|Der Verkäufer hilft uns gern.
der Koch|повар|die Köche|Der Koch macht eine Suppe.
der Kellner|официант|die Kellner|Der Kellner bringt die Speisekarte.
der Fahrer|водитель|die Fahrer|Der Fahrer wartet vor dem Hotel.
der Polizist|полицейский|die Polizisten|Der Polizist zeigt uns den Weg.
der Ingenieur|инженер|die Ingenieure|Der Ingenieur baut eine Brücke.
der Programmierer|программист|die Programmierer|Der Programmierer arbeitet zu Hause.
der Friseur|парикмахер|die Friseure|Der Friseur ist sehr gut.
der Handwerker|мастер, рабочий|die Handwerker|Der Handwerker kommt morgen früh.
der Pilot|пилот, лётчик|die Piloten|Der Pilot fliegt heute nach Rom.
br5@der Schauspieler|актёр|die Schauspieler|Der Schauspieler spielt im Theater.
der Student|студент|die Studenten|Der Student lernt in der Bibliothek.
br8@fleißig|прилежный, трудолюбивый|fleißiger, am fleißigsten|Die Schüler sind sehr fleißig.
br1@viel zu tun haben|иметь много дел||Ich habe heute viel zu tun.`],
["a1-tiere","A1","Питомцы и животные",`
br11@das Haustier|домашнее животное|die Haustiere|Hast du ein Haustier?
das Tier|животное|die Tiere|Das Tier hat Hunger.
der Hund|собака|die Hunde|Der Hund spielt im Garten.
die Katze|кошка|die Katzen|Die Katze schläft auf dem Sofa.
der Kater|кот|die Kater|Der Kater ist schwarz.
br12@der Hamster|хомяк|die Hamster|Der Hamster schläft am Tag.
das Kaninchen|кролик|die Kaninchen|Das Kaninchen frisst gern Salat.
der Vogel|птица|die Vögel|Der Vogel singt am Morgen.
der Papagei|попугай|die Papageien|Der Papagei kann sprechen.
der Fisch|рыба|die Fische|Der Fisch schwimmt im Wasser.
die Schildkröte|черепаха|die Schildkröten|Die Schildkröte ist sehr alt.
die Maus|мышь|die Mäuse|Die Maus ist klein.
das Pferd|лошадь|die Pferde|Das Pferd läuft schnell.
die Kuh|корова|die Kühe|Die Kuh gibt Milch.
das Schwein|свинья|die Schweine|Das Schwein ist rosa.
das Huhn|курица|die Hühner|Das Huhn legt jeden Tag ein Ei.
das Schaf|овца|die Schafe|Das Schaf steht auf der Wiese.
der Bär|медведь|die Bären|Der Bär lebt im Wald.
füttern|кормить|fütterte – hat gefüttert|Kannst du heute die Katze füttern?`],
["a1-aussehen","A1","Внешность",`
aussehen|выглядеть|er sieht aus, sah aus – hat ausgesehen|Du willst gut aussehen.
das Gesicht|лицо|die Gesichter|Das Gesicht ist rund.
br13@das Auge|глаз|die Augen|Das Auge tut mir weh.
br14@das Haar|волос|die Haare|Das Haar ist lang und blond.
der Bart|борода|die Bärte|Der Bart steht dir gut.
die Brille|очки|die Brillen|Die Brille ist neu.
groß|большой, высокий|größer, am größten|Mein Bruder ist sehr groß.
klein|маленький|kleiner, am kleinsten|Meine Schwester ist noch klein.
schlank|стройный|schlanker, am schlanksten|Sie ist groß und schlank.
dick|толстый|dicker, am dicksten|Der Kater ist zu dick.
schön|красивый|schöner, am schönsten|Deine Augen sind schön.
hübsch|симпатичный|hübscher, am hübschesten|Das Mädchen ist sehr hübsch.
jung|молодой|jünger, am jüngsten|Unsere Lehrerin ist noch jung.
alt|старый|älter, am ältesten|Mein Großvater ist alt.
blond|светловолосый||Meine Tochter ist blond.
dunkel|тёмный|dunkler, am dunkelsten|Seine Haare sind dunkel.
br17@braun|коричневый, карий||Ihre Augen sind braun.
lang|длинный|länger, am längsten|Ihre Haare sind sehr lang.
kurz|короткий|kürzer, am kürzesten|Seine Haare sind kurz.
br16@ähnlich|похожий|ähnlicher, am ähnlichsten|Die Brüder sind sich ähnlich.`],
["a1-verkehr","A1","Транспорт и дорога",`
die Straße|улица|die Straßen|Die Straße ist lang.
a1-stadt-die-ampel@die Ampel|светофор|die Ampeln|Die Ampel ist rot.
a1-stadt-die-haltestelle@die Haltestelle|остановка|die Haltestellen|Die Haltestelle ist hier.
a1-stadt-der-bus@der Bus|автобус|die Busse|Der Bus kommt um acht.
a1-stadt-die-strassenbahn@die Straßenbahn|трамвай|die Straßenbahnen|Die Straßenbahn fährt zum Markt.
a1-stadt-das-auto@das Auto|машина|die Autos|Das Auto steht vor dem Haus.
a1-stadt-das-fahrrad@das Fahrrad|велосипед|die Fahrräder|Mein Fahrrad ist blau.
a1-stadt-der-flughafen@der Flughafen|аэропорт|die Flughäfen|Der Flughafen ist weit weg.
a1-stadt-die-karte@die Karte|карта, билет|die Karten|Die Karte ist alt.
a1-stadt-links@links|слева, налево||Gehen Sie nach links.
a1-stadt-rechts@rechts|справа, направо||Das Hotel ist rechts.
a1-stadt-geradeaus@geradeaus|прямо||Gehen Sie immer geradeaus.
a1-stadt-fahren@fahren|ехать|er fährt, fuhr – ist gefahren|Wir fahren mit dem Zug.
a1-stadt-aussteigen@aussteigen|выходить из транспорта|stieg aus – ist ausgestiegen|Sie müssen hier aussteigen.
a1-stadt-weit@weit|далёкий, далеко|weiter, am weitesten|Ist es weit zum Bahnhof?
lt9@der Zug|поезд|die Züge|Der Zug kommt um neun Uhr.
der Bahnhof|вокзал|die Bahnhöfe|Der Bahnhof ist im Zentrum.
die U-Bahn|метро|die U-Bahnen|Die U-Bahn fährt alle fünf Minuten.
das Taxi|такси|die Taxis|Das Taxi kommt gleich.
das Flugzeug|самолёт|die Flugzeuge|Das Flugzeug fliegt nach Berlin.
zu Fuß gehen|идти пешком|ging zu Fuß – ist zu Fuß gegangen|Ich möchte heute zu Fuß gehen.`],
["a1-hobby","A1","Хобби и спорт",`
lt18@Was machst du gern?|Что ты любишь делать?||Was machst du gern?
das Hobby|хобби|die Hobbys|Mein Hobby ist Kochen.
der Sport|спорт||Sport macht Spaß.
lt15@Sport treiben|заниматься спортом|trieb Sport – hat Sport getrieben|Ich möchte mehr Sport treiben.
lt14@Fußball spielen|играть в футбол|spielte Fußball – hat Fußball gespielt|Die Kinder wollen Fußball spielen.
Tennis spielen|играть в теннис|spielte Tennis – hat Tennis gespielt|Kannst du Tennis spielen?
schwimmen|плавать|schwamm – ist geschwommen|Er kann nicht schwimmen.
joggen|бегать трусцой|joggte – ist gejoggt|Ich möchte im Park joggen.
Rad fahren|кататься на велосипеде|er fährt Rad, fuhr Rad – ist Rad gefahren|Am Sonntag wollen wir Rad fahren.
Ski fahren|кататься на лыжах|er fährt Ski, fuhr Ski – ist Ski gefahren|Im Winter kann man hier Ski fahren.
wandern|ходить в поход|wanderte – ist gewandert|Wir wandern gern in den Bergen.
lt17@spazieren gehen|гулять|ging spazieren – ist spazieren gegangen|Wir wollen im Park spazieren gehen.
Musik hören|слушать музыку|hörte Musik – hat Musik gehört|Abends möchte ich Musik hören.
Klavier spielen|играть на пианино|spielte Klavier – hat Klavier gespielt|Sie kann gut Klavier spielen.
Gitarre spielen|играть на гитаре|spielte Gitarre – hat Gitarre gespielt|Mein Bruder kann Gitarre spielen.
singen|петь|sang – hat gesungen|Sie kann schön singen.
tanzen|танцевать|tanzte – hat getanzt|Möchtest du tanzen?
malen|рисовать|malte – hat gemalt|Die Kinder malen ein Haus.
lesen|читать|er liest, las – hat gelesen|Ich möchte ein Buch lesen.
kochen|готовить|kochte – hat gekocht|Wir kochen heute zusammen.
fotografieren|фотографировать|fotografierte – hat fotografiert|Darf man hier fotografieren?
reisen|путешествовать|reiste – ist gereist|Wir reisen gern nach Italien.
lt16@Sprachen lernen|учить языки|lernte Sprachen – hat Sprachen gelernt|Viele Menschen wollen Sprachen lernen.
der Ball|мяч|die Bälle|Der Ball ist im Garten.
das Schwimmbad|бассейн|die Schwimmbäder|Das Schwimmbad öffnet um acht.
br7@fernsehen|смотреть телевизор|er sieht fern, sah fern – hat ferngesehen|Wir wollen heute fernsehen.`],
["a1-leute","A1","Знакомство",`
der Vorname|имя|die Vornamen|Mein Vorname ist Anna.
lt1@der Nachname|фамилия|die Nachnamen|Wie ist Ihr Nachname?
heißen|называться, зваться|hieß – hat geheißen|Wie heißen Sie?
kommen|приходить, быть родом|kam – ist gekommen|Woher kommen Sie?
wohnen|жить, проживать|wohnte – hat gewohnt|Wir wohnen in Berlin.
die Adresse|адрес|die Adressen|Wie ist die Adresse?
lt6@das Telefon|телефон|die Telefone|Das Telefon klingelt.
lt11@die Nummer|номер|die Nummern|Wie ist deine Nummer?
der Mann|мужчина, муж|die Männer|Der Mann wohnt hier.
lt2@die Frau|госпожа, женщина|die Frauen|Die Frau heißt Maria.
lt20@der Junge|мальчик|die Jungen|Der Junge ist acht Jahre alt.
lt19@das Mädchen|девочка|die Mädchen|Das Mädchen spielt Klavier.
lt22@der Freund|друг|die Freunde|Das ist mein Freund Tom.
die Freundin|подруга|die Freundinnen|Meine Freundin heißt Lena.
lt21@das Jahr|год|die Jahre|Das Jahr hat zwölf Monate.
lt25@die Muttersprache|родной язык|die Muttersprachen|Russisch ist meine Muttersprache.
lt3@die Frage|вопрос|die Fragen|Hast du noch eine Frage?
lt4@die Antwort|ответ|die Antworten|Die Antwort ist richtig.
lt26@verstehen|понимать|verstand – hat verstanden|Können Sie mich verstehen?
lt27@lieben|любить|liebte – hat geliebt|Wir lieben unsere Familie.
lt23@zu Hause|дома||Heute bleibe ich zu Hause.
br10@besuchen|посещать, навещать|besuchte – hat besucht|Wir besuchen heute unsere Freunde.`],
["a1-zeit","A1","Время и распорядок",`
der Morgen|утро|die Morgen|Der Morgen ist kalt.
der Mittag|полдень|die Mittage|Bis Mittag bin ich fertig.
der Abend|вечер|die Abende|Der Abend war schön.
die Stunde|час|die Stunden|Die Stunde ist vorbei.
die Minute|минута|die Minuten|Warte bitte eine Minute.
die Uhr|часы|die Uhren|Die Uhr geht falsch.
der Monat|месяц|die Monate|Der Monat ist fast vorbei.
das Wochenende|выходные|die Wochenenden|Das Wochenende war kurz.
der Geburtstag|день рождения|die Geburtstage|Mein Geburtstag ist im Mai.
heute|сегодня||Was machst du heute?
morgen|завтра||Wir sehen uns morgen.
gestern|вчера||Ich war gestern im Kino.
immer|всегда||Er kommt immer zu spät.
manchmal|иногда||Ich koche manchmal.
nie|никогда||Sie trinkt nie Kaffee.
spät|поздно, поздний|später, am spätesten|Es ist schon spät.
aufstehen|вставать|stand auf – ist aufgestanden|Ich muss früh aufstehen.
duschen|принимать душ|duschte – hat geduscht|Ich möchte schnell duschen.
beginnen|начинать, начинаться|begann – hat begonnen|Wir beginnen um neun.|mit + Dat
warten|ждать|wartete – hat gewartet|Bitte warten Sie hier.|auf + Akk
br3@dauern|длиться|es dauert, dauerte – hat gedauert|Wie lange wird das dauern?
br9@oft|часто|öfter, am öftesten|Wir gehen oft ins Kino.`],
["a1-kleidung","A1","Одежда и цвета",`
die Hose|брюки|die Hosen|Die Hose ist zu lang.
das Hemd|рубашка|die Hemden|Das Hemd ist weiß.
das Kleid|платье|die Kleider|Das Kleid ist sehr schön.
der Rock|юбка|die Röcke|Der Rock ist kurz.
die Jacke|куртка|die Jacken|Die Jacke ist warm.
der Mantel|пальто|die Mäntel|Der Mantel hängt im Schrank.
der Schuh|ботинок, туфля|die Schuhe|Der Schuh passt nicht.
der Pullover|свитер|die Pullover|Der Pullover ist aus Wolle.
die Mütze|шапка|die Mützen|Die Mütze ist blau.
die Brille|очки|die Brillen|Wo ist meine Brille?
rot|красный|röter, am rötesten|Das Auto ist rot.
blau|синий|blauer, am blausten|Der Himmel ist blau.
grün|зелёный|grüner, am grünsten|Der Apfel ist grün.
gelb|жёлтый|gelber, am gelbsten|Die Sonne ist gelb.
schwarz|чёрный|schwärzer, am schwärzesten|Die Katze ist schwarz.
weiß|белый|weißer, am weißesten|Der Schnee ist weiß.
neu|новый|neuer, am neuesten|Mein Handy ist neu.
alt|старый|älter, am ältesten|Das Haus ist alt.
tragen|носить, нести|er trägt, trug – hat getragen|Sie möchte ein Kleid tragen.
anziehen|надевать|zog an – hat angezogen|Du musst eine Jacke anziehen.`],
["a1-wetter","A1","Погода и природа",`
das Wetter|погода||Das Wetter ist heute gut.
die Sonne|солнце|die Sonnen|Die Sonne scheint.
der Regen|дождь||Der Regen hört bald auf.
der Schnee|снег||Der Schnee ist tief.
der Wind|ветер|die Winde|Der Wind ist stark.
die Wolke|облако, туча|die Wolken|Die Wolke sieht dunkel aus.
der Himmel|небо|die Himmel|Der Himmel ist grau.
der Baum|дерево|die Bäume|Der Baum ist hoch.
die Blume|цветок|die Blumen|Die Blume ist gelb.
der Wald|лес|die Wälder|Der Wald ist dunkel.
der Berg|гора|die Berge|Der Berg ist sehr hoch.
der See|озеро|die Seen|Der See ist tief.
das Meer|море|die Meere|Das Meer ist ruhig.
der Frühling|весна|die Frühlinge|Der Frühling beginnt im März.
der Sommer|лето|die Sommer|Der Sommer war heiß.
der Herbst|осень|die Herbste|Der Herbst ist bunt.
der Winter|зима|die Winter|Der Winter ist lang.
warm|тёплый|wärmer, am wärmsten|Heute ist es warm.
kalt|холодный|kälter, am kältesten|Das Wasser ist kalt.
regnen|идти (о дожде)|regnete – hat geregnet|Morgen soll es regnen.
br4@regnerisch|дождливый|regnerischer, am regnerischsten|Heute ist es regnerisch.`],
["a1-verben","A1","Основные глаголы",`
sein|быть|er ist, war – ist gewesen|Ich möchte allein sein.
haben|иметь|er hat, hatte – hat gehabt|Wir haben keine Zeit.
werden|становиться|er wird, wurde – ist geworden|Sie will Ärztin werden.
können|мочь, уметь|er kann, konnte – hat gekonnt|Wir können gut schwimmen.
müssen|быть должным|er muss, musste – hat gemusst|Wir müssen jetzt gehen.
wollen|хотеть|er will, wollte – hat gewollt|Die Kinder wollen spielen.
dürfen|иметь разрешение|er darf, durfte – hat gedurft|Hier dürfen Sie nicht rauchen.
sagen|сказать|sagte – hat gesagt|Was wollen Sie damit sagen?
fragen|спрашивать|fragte – hat gefragt|Darf ich dich etwas fragen?|nach + Dat
antworten|отвечать|antwortete – hat geantwortet|Bitte antworten Sie mir.|+ Dat, auf + Akk
hören|слышать, слушать|hörte – hat gehört|Wir hören gern Musik.
lesen|читать|er liest, las – hat gelesen|Ich möchte ein Buch lesen.
schreiben|писать|schrieb – hat geschrieben|Ich muss einen Brief schreiben.
geben|давать|er gibt, gab – hat gegeben|Kannst du mir das Buch geben?
nehmen|брать|er nimmt, nahm – hat genommen|Wir nehmen den Bus.
finden|находить|fand – hat gefunden|Ich kann den Schlüssel nicht finden.
denken|думать|dachte – hat gedacht|Woran denken Sie?|an + Akk
spielen|играть|spielte – hat gespielt|Die Kinder spielen im Garten.
öffnen|открывать|öffnete – hat geöffnet|Können Sie das Fenster öffnen?
bringen|приносить|brachte – hat gebracht|Können Sie mir ein Glas Wasser bringen?
br15@sehen|видеть, смотреть|er sieht, sah – hat gesehen|Ich kann nichts sehen.
br18@fallen|падать|er fällt, fiel – ist gefallen|Du darfst nicht fallen.`],
["a1-pronomen","A1","Личные местоимения",`
ich|я|Akk. mich, Dat. mir|Hallo, ich bin Anna.
du|ты|Akk. dich, Dat. dir|Hallo Paul, bist du müde?
er|он|Akk. ihn, Dat. ihm|Das ist Paul, er wohnt in Berlin.
sie|она, они, Вы (с большой буквы)|Akk. sie, Dat. ihr (ей), ihnen (им), Ihnen (Вам)|Das ist Anna, sie wohnt in Köln.
es|оно|Akk. es, Dat. ihm|Das Kind schläft, es ist müde.
wir|мы|Akk. uns, Dat. uns|Mein Bruder und ich, wir sind ein Team.
ihr|вы (друзьям), ей|Akk. euch, Dat. euch|Anna und Paul, seid ihr zu Hause?
mich|меня|Akkusativ: ich – mich|Ich bin morgen zu Hause, ruf mich an.
mir|мне|Dativ: ich – mir|Das ist zu schwer, hilf mir bitte.
dich|тебя|Akkusativ: du – dich|Du bist so lustig, ich mag dich.
dir|тебе|Dativ: du – dir|Du bist krank, ich helfe dir.
ihn|его|Akkusativ: er – ihn|Das ist mein Bruder, kennst du ihn?
ihm|ему|Dativ: er – ihm, es – ihm|Paul ist krank, wir helfen ihm.
uns|нас, нам|Akkusativ, Dativ: wir – uns|Wir sind zu Hause, kommst du zu uns?
euch|вас, вам|Akkusativ, Dativ: ihr – euch|Ihr seid so nett, ich mag euch.
ihnen|им, Вам (с большой буквы)|Dativ: sie – ihnen, Sie – Ihnen|Meine Eltern sind alt, ich helfe ihnen.`],
["a1-possessiv","A1","Притяжательные местоимения",`
mein Bruder|мой брат|Akk. meinen Bruder, Dat. meinem Bruder|Das ist mein Bruder.
meine Schwester|моя сестра|Akk. meine Schwester, Dat. meiner Schwester|Das ist meine Schwester.
dein Auto|твоя машина|Akk. dein Auto, Dat. deinem Auto|Wo steht dein Auto?
deine Nummer|твой номер|Akk. deine Nummer, Dat. deiner Nummer|Wie ist deine Nummer?
sein Chef|его начальник|Akk. seinen Chef, Dat. seinem Chef|Paul sagt, sein Chef ist sehr nett.
seine Frau|его жена|Akk. seine Frau, Dat. seiner Frau|Das sind Paul und seine Frau.
ihr Mann|её муж|Akk. ihren Mann, Dat. ihrem Mann|Das sind Anna und ihr Mann.
ihre Kinder|её дети, их дети|Akk. ihre Kinder, Dat. ihren Kindern|Anna sagt, ihre Kinder sind krank.
unser Haus|наш дом|Akk. unser Haus, Dat. unserem Haus|Hier wohnen wir, das ist unser Haus.
unsere Stadt|наш город|Akk. unsere Stadt, Dat. unserer Stadt|Wir lieben unsere Stadt.
euer Hund|ваша собака (друзьям)|Akk. euren Hund, Dat. eurem Hund|Wie heißt euer Hund?
eure Wohnung|ваша квартира (друзьям)|Akk. eure Wohnung, Dat. eurer Wohnung|Ist eure Wohnung groß?
Ihr Name|Ваше имя, Ваша фамилия|Akk. Ihren Namen, Dat. Ihrem Namen|Wie ist Ihr Name?
Ihre Adresse|Ваш адрес|Akk. Ihre Adresse, Dat. Ihrer Adresse|Wie ist Ihre Adresse?`],
["a1-nein","A1","Отрицание",`
nein|нет||Kommst du? Leider nein.
nicht|не||Ich verstehe das nicht.
kein|никакой, ни одного|Akk. keinen, Dat. keinem|Das ist kein Problem.
doch|нет, наоборот (в ответ на отрицание)||Kommst du nicht? Aber doch!
nichts|ничего||Ich kann nichts sehen.
niemand|никто|Akk. niemanden, Dat. niemandem|Hier wohnt niemand.
nie|никогда||Sie trinkt nie Kaffee.
nirgends|нигде||Ich kann den Schlüssel nirgends finden.
noch nicht|ещё не||Ich bin noch nicht fertig.
noch nie|ещё никогда||Ich war noch nie in Berlin.
nicht mehr|больше не||Er wohnt nicht mehr hier.
gar nicht|совсем не||Das ist gar nicht teuer.
auch nicht|тоже не||Ich weiß es auch nicht.`],
["a1-schule","A1","Учёба и класс",`
die Schule|школа|die Schulen|Die Schule beginnt um acht.
der Lehrer|учитель|die Lehrer|Der Lehrer erklärt die Regel.
der Schüler|ученик|die Schüler|Der Schüler fragt viel.
der Kurs|курс|die Kurse|Der Kurs dauert drei Monate.
die Prüfung|экзамен|die Prüfungen|Die Prüfung war schwer.
die Hausaufgabe|домашнее задание|die Hausaufgaben|Die Hausaufgabe ist leicht.
das Heft|тетрадь|die Hefte|Das Heft liegt auf dem Tisch.
der Bleistift|карандаш|die Bleistifte|Der Bleistift ist kurz.
der Kugelschreiber|ручка|die Kugelschreiber|Der Kugelschreiber schreibt nicht.
das Papier|бумага|die Papiere|Das Papier ist weiß.
das Wort|слово|die Wörter|Das Wort ist neu.
der Satz|предложение|die Sätze|Der Satz ist zu lang.
der Fehler|ошибка|die Fehler|Der Fehler ist klein.
die Übung|упражнение|die Übungen|Die Übung ist gut.
die Sprache|язык|die Sprachen|Die Sprache ist schön.
das Wörterbuch|словарь|die Wörterbücher|Das Wörterbuch hilft mir.
richtig|правильный||Die Antwort ist richtig.
falsch|неправильный||Das Wort ist falsch.
schwer|трудный, тяжёлый|schwerer, am schwersten|Deutsch ist nicht schwer.
wiederholen|повторять|wiederholte – hat wiederholt|Können Sie das bitte wiederholen?
br19@nochmal|ещё раз||Sagen Sie das bitte nochmal.`],
["a2-arbeit","A2","Работа",`
der Beruf|профессия|die Berufe|Welcher Beruf passt zu mir?
die Stelle|место, должность|die Stellen|Die Stelle ist noch frei.
die Firma|фирма|die Firmen|Die Firma ist in Hamburg.
der Chef|начальник|die Chefs|Der Chef ist im Urlaub.
der Kollege|коллега|die Kollegen|Der Kollege hilft mir oft.
das Büro|офис|die Büros|Das Büro ist im dritten Stock.
die Besprechung|совещание|die Besprechungen|Die Besprechung dauert eine Stunde.
der Vertrag|договор|die Verträge|Der Vertrag gilt ein Jahr.
das Gehalt|зарплата|die Gehälter|Das Gehalt kommt am Monatsende.
die Bewerbung|заявление о приёме на работу|die Bewerbungen|Die Bewerbung ist fertig.
der Lebenslauf|резюме, биография|die Lebensläufe|Der Lebenslauf ist zu lang.
die Erfahrung|опыт|die Erfahrungen|Die Erfahrung ist wichtig.
die Pause|перерыв|die Pausen|Die Pause beginnt um zwölf.
der Urlaub|отпуск|die Urlaube|Der Urlaub war zu kurz.
die Aufgabe|задача, задание|die Aufgaben|Die Aufgabe ist nicht einfach.
verdienen|зарабатывать|verdiente – hat verdient|Er möchte mehr verdienen.
sich bewerben|подавать заявление на работу|er bewirbt sich, bewarb sich – hat sich beworben|Sie will sich bewerben.|um + Akk
kündigen|увольняться, расторгать|kündigte – hat gekündigt|Er möchte seine Stelle kündigen.
pünktlich|пунктуальный, вовремя|pünktlicher, am pünktlichsten|Der Zug ist pünktlich.
arbeitslos|безработный||Seit Mai ist er arbeitslos.`],
["a2-reisen","A2","Путешествия",`
die Reise|поездка|die Reisen|Die Reise war toll.
der Koffer|чемодан|die Koffer|Der Koffer ist zu schwer.
der Reisepass|загранпаспорт|die Reisepässe|Der Reisepass ist noch gültig.
die Fahrkarte|проездной билет|die Fahrkarten|Die Fahrkarte kostet zehn Euro.
der Flug|рейс, полёт|die Flüge|Der Flug dauert drei Stunden.
die Abfahrt|отправление|die Abfahrten|Die Abfahrt ist um neun.
die Ankunft|прибытие|die Ankünfte|Die Ankunft ist um elf.
das Gleis|путь, платформа|die Gleise|Der Zug fährt von Gleis drei.
die Verspätung|опоздание|die Verspätungen|Die Verspätung ist groß.
die Unterkunft|жильё, место для ночлега|die Unterkünfte|Die Unterkunft liegt am Strand.
das Gepäck|багаж||Das Gepäck ist schon da.
der Strand|пляж|die Strände|Der Strand ist leer.
die Grenze|граница|die Grenzen|Die Grenze ist nicht weit.
das Ausland|заграница||Sie arbeitet im Ausland.
buchen|бронировать|buchte – hat gebucht|Ich möchte ein Zimmer buchen.
umsteigen|пересаживаться|stieg um – ist umgestiegen|Sie müssen in Köln umsteigen.
verpassen|упустить, опоздать на|verpasste – hat verpasst|Ich will den Zug nicht verpassen.
ankommen|прибывать|kam an – ist angekommen|Wann werden wir ankommen?
übernachten|ночевать|übernachtete – hat übernachtet|Wir können bei Freunden übernachten.
gültig|действительный||Die Karte ist nicht mehr gültig.`],
["a2-gefuehle","A2","Чувства и характер",`
die Freude|радость|die Freuden|Die Freude war groß.
die Angst|страх|die Ängste|Die Angst ist weg.
das Glück|счастье, удача||Viel Glück bei der Prüfung!
die Liebe|любовь|die Lieben|Die Liebe ist stark.
die Hoffnung|надежда|die Hoffnungen|Die Hoffnung bleibt.
der Ärger|злость, неприятность||Der Ärger ist vorbei.
glücklich|счастливый|glücklicher, am glücklichsten|Sie ist sehr glücklich.
traurig|грустный|trauriger, am traurigsten|Warum bist du traurig?
wütend|разъярённый|wütender, am wütendsten|Er ist wütend auf mich.
nervös|нервный|nervöser, am nervösesten|Vor der Prüfung bin ich nervös.
zufrieden|довольный|zufriedener, am zufriedensten|Ich bin mit der Arbeit zufrieden.|mit + Dat
neugierig|любопытный|neugieriger, am neugierigsten|Die Katze ist neugierig.
höflich|вежливый|höflicher, am höflichsten|Der Kellner ist höflich.
ehrlich|честный|ehrlicher, am ehrlichsten|Sei bitte ehrlich!
faul|ленивый|fauler, am faulsten|Mein Bruder ist faul.
ruhig|спокойный, тихий|ruhiger, am ruhigsten|Bleib ganz ruhig.
lachen|смеяться|lachte – hat gelacht|Wir lachen viel zusammen.|über + Akk
weinen|плакать|weinte – hat geweint|Du musst nicht weinen.
sich freuen|радоваться|freute sich – hat sich gefreut|Die Kinder werden sich freuen.|auf + Akk (о будущем), über + Akk (о том, что есть)
hoffen|надеяться|hoffte – hat gehofft|Wir hoffen auf gutes Wetter.|auf + Akk`],
["a2-technik","A2","Телефон и интернет",`
das Handy|мобильный телефон|die Handys|Das Handy ist leer.
der Computer|компьютер|die Computer|Der Computer ist langsam.
der Bildschirm|экран|die Bildschirme|Der Bildschirm ist groß.
die Tastatur|клавиатура|die Tastaturen|Die Tastatur ist kaputt.
der Drucker|принтер|die Drucker|Der Drucker hat kein Papier.
die Datei|файл|die Dateien|Die Datei ist zu groß.
das Passwort|пароль|die Passwörter|Das Passwort ist falsch.
die Nachricht|сообщение, новость|die Nachrichten|Die Nachricht ist von Anna.
der Anruf|звонок|die Anrufe|Der Anruf war wichtig.
die Verbindung|соединение, связь|die Verbindungen|Die Verbindung ist schlecht.
das Netz|сеть|die Netze|Hier gibt es kein Netz.
das Ladegerät|зарядное устройство|die Ladegeräte|Wo ist mein Ladegerät?
anrufen|звонить|rief an – hat angerufen|Ich muss meine Mutter anrufen.
schicken|посылать|schickte – hat geschickt|Kannst du mir ein Foto schicken?
speichern|сохранять|speicherte – hat gespeichert|Du musst den Text speichern.
löschen|удалять, стирать|löschte – hat gelöscht|Ich möchte das Foto löschen.
herunterladen|скачивать|er lädt herunter, lud herunter – hat heruntergeladen|Sie können die App kostenlos herunterladen.
funktionieren|работать, действовать|funktionierte – hat funktioniert|Das muss doch funktionieren!
kaputt|сломанный||Mein Handy ist kaputt.
kostenlos|бесплатный||Die App ist kostenlos.`],
["a2-freizeit","A2","Свободное время",`
die Freizeit|свободное время||In der Freizeit lese ich gern.
das Hobby|хобби|die Hobbys|Mein Hobby ist Kochen.
der Verein|клуб, объединение|die Vereine|Der Verein hat hundert Mitglieder.
die Mannschaft|команда|die Mannschaften|Die Mannschaft spielt gut.
das Spiel|игра|die Spiele|Das Spiel beginnt gleich.
das Konzert|концерт|die Konzerte|Das Konzert war laut.
die Ausstellung|выставка|die Ausstellungen|Die Ausstellung ist im Museum.
das Lied|песня|die Lieder|Das Lied ist schön.
der Film|фильм|die Filme|Der Film war langweilig.
das Theater|театр|die Theater|Das Theater ist fast voll.
die Einladung|приглашение|die Einladungen|Danke für die Einladung!
das Fest|праздник|die Feste|Das Fest dauert zwei Tage.
wandern|ходить в поход|wanderte – ist gewandert|Wir wandern gern in den Bergen.
schwimmen|плавать|schwamm – ist geschwommen|Er kann nicht schwimmen.
tanzen|танцевать|tanzte – hat getanzt|Möchtest du tanzen?
malen|рисовать|malte – hat gemalt|Die Kinder malen ein Haus.
sich treffen|встречаться|er trifft sich, traf sich – hat sich getroffen|Wo wollen wir uns treffen?|mit + Dat
einladen|приглашать|er lädt ein, lud ein – hat eingeladen|Ich möchte dich einladen.|zu + Dat
langweilig|скучный|langweiliger, am langweiligsten|Das Buch ist langweilig.
spannend|увлекательный|spannender, am spannendsten|Der Film ist spannend.
lt7@die Zeitung|газета|die Zeitungen|Er liest die Zeitung.`],
["a2-amt","A2","Документы и учреждения",`
das Formular|бланк, анкета|die Formulare|Das Formular ist lang.
die Unterschrift|подпись|die Unterschriften|Hier fehlt die Unterschrift.
der Ausweis|удостоверение личности|die Ausweise|Der Ausweis liegt zu Hause.
die Behörde|ведомство, госорган|die Behörden|Die Behörde ist heute zu.
der Antrag|заявление, заявка|die Anträge|Der Antrag ist schon da.
die Anmeldung|регистрация|die Anmeldungen|Die Anmeldung kostet nichts.
die Adresse|адрес|die Adressen|Die Adresse ist neu.
das Konto|счёт в банке|die Konten|Das Konto ist leer.
die Versicherung|страховка|die Versicherungen|Die Versicherung zahlt alles.
die Rechnung|счёт (к оплате)|die Rechnungen|Die Rechnung kommt per Post.
die Kopie|копия|die Kopien|Die Kopie ist schlecht.
die Frist|срок|die Fristen|Die Frist endet am Freitag.
das Gesetz|закон|die Gesetze|Das Gesetz ist neu.
die Auskunft|справка, информация|die Auskünfte|Die Auskunft war falsch.
ausfüllen|заполнять|füllte aus – hat ausgefüllt|Bitte das Formular ausfüllen.
unterschreiben|подписывать|unterschrieb – hat unterschrieben|Sie müssen hier unterschreiben.
beantragen|подавать заявление на|beantragte – hat beantragt|Ich möchte ein Visum beantragen.
abholen|забирать|holte ab – hat abgeholt|Ich muss ein Paket abholen.
überweisen|переводить (деньги)|überwies – hat überwiesen|Ich kann das Geld heute überweisen.
notwendig|необходимый|notwendiger, am notwendigsten|Ein Termin ist notwendig.`],
["a2-woerter","A2","Связки и полезные слова",`
weil|потому что||Ich bleibe hier, weil es regnet.
dass|что (союз)||Ich weiß, dass du recht hast.
wenn|если, когда||Ruf mich an, wenn du Zeit hast.
obwohl|хотя||Er kommt, obwohl er krank ist.
deshalb|поэтому||Es regnet, deshalb bleiben wir hier.
trotzdem|всё равно, несмотря на это||Es ist kalt, trotzdem gehen wir.
außerdem|кроме того||Es ist teuer und außerdem zu klein.
vielleicht|может быть||Vielleicht kommt sie morgen, vielleicht nicht.
wahrscheinlich|вероятно||Er kommt wahrscheinlich später.
eigentlich|вообще-то||Was machst du eigentlich hier?
wenigstens|по крайней мере||Ruf wenigstens einmal an.
fast|почти||Wir sind fast fertig.
genug|достаточно||Wir haben genug Zeit.
zusammen|вместе||Wir lernen zusammen.
allein|один, в одиночку||Sie wohnt allein.
plötzlich|вдруг||Da ging plötzlich das Licht aus.
endlich|наконец||Du bist endlich da!
schon|уже||Bist du schon fertig?
noch|ещё||Ich habe noch eine Frage.
sofort|сразу, немедленно||Komm bitte sofort nach Hause.`],
["b1-gesellschaft","B1","Общество и политика",`
die Gesellschaft|общество|die Gesellschaften|Die Gesellschaft verändert sich.
die Regierung|правительство|die Regierungen|Die Regierung plant neue Regeln.
die Wahl|выборы, выбор|die Wahlen|Die Wahl findet im Herbst statt.
der Bürger|гражданин|die Bürger|Jeder Bürger darf wählen.
die Partei|партия|die Parteien|Die Partei hat viele Mitglieder.
das Recht|право|die Rechte|Das Recht gilt für alle.
die Pflicht|обязанность|die Pflichten|Die Pflicht kommt zuerst.
die Freiheit|свобода|die Freiheiten|Die Freiheit ist uns wichtig.
die Sicherheit|безопасность|die Sicherheiten|Die Sicherheit geht vor.
der Krieg|война|die Kriege|Der Krieg ist vorbei.
der Frieden|мир||Alle wünschen sich Frieden.
die Steuer|налог|die Steuern|Die Steuer wird erhöht.
der Unterschied|различие, разница|die Unterschiede|Der Unterschied ist klein.
die Mehrheit|большинство|die Mehrheiten|Die Mehrheit ist dafür.
die Meinung|мнение|die Meinungen|Meine Meinung bleibt gleich.
der Streit|спор, ссора|die Streite|Der Streit dauert schon lange.
wählen|выбирать, голосовать|wählte – hat gewählt|Am Sonntag gehen wir wählen.
verbieten|запрещать|verbot – hat verboten|Man kann nicht alles verbieten.
fordern|требовать|forderte – hat gefordert|Die Arbeiter fordern mehr Geld.
öffentlich|общественный, публичный||Die Sitzung ist öffentlich.`],
["b1-umwelt","B1","Окружающая среда",`
die Umwelt|окружающая среда||Wir müssen die Umwelt schützen.
der Müll|мусор||Der Müll wird getrennt.
der Klimawandel|изменение климата||Der Klimawandel betrifft alle.
die Luft|воздух|die Lüfte|Die Luft ist hier sauber.
der Strom|электричество, ток|die Ströme|Der Strom wird immer teurer.
die Energie|энергия|die Energien|Die Energie kommt von der Sonne.
der Verkehr|движение, транспорт||Der Verkehr ist morgens stark.
die Verschmutzung|загрязнение|die Verschmutzungen|Die Verschmutzung nimmt zu.
das Tier|животное|die Tiere|Das Tier braucht Hilfe.
die Pflanze|растение|die Pflanzen|Die Pflanze braucht Licht.
die Landschaft|ландшафт, пейзаж|die Landschaften|Die Landschaft ist wunderschön.
der Verbrauch|потребление, расход|die Verbräuche|Der Verbrauch ist zu hoch.
die Verpackung|упаковка|die Verpackungen|Die Verpackung ist aus Papier.
die Lösung|решение|die Lösungen|Die Lösung ist einfach.
schützen|защищать|schützte – hat geschützt|Wir wollen den Wald schützen.|vor + Dat
sparen|экономить, копить|sparte – hat gespart|Wir müssen Wasser sparen.
trennen|разделять|trennte – hat getrennt|Wir trennen den Müll.
vermeiden|избегать|vermied – hat vermieden|Man sollte Plastik vermeiden.
schädlich|вредный|schädlicher, am schädlichsten|Rauchen ist schädlich.
umweltfreundlich|экологичный|umweltfreundlicher, am umweltfreundlichsten|Das Fahrrad ist umweltfreundlich.`],
["b1-bildung","B1","Образование и карьера",`
die Ausbildung|профессиональное обучение|die Ausbildungen|Die Ausbildung dauert drei Jahre.
das Studium|учёба в вузе|die Studien|Das Studium ist anstrengend.
der Abschluss|диплом, окончание|die Abschlüsse|Der Abschluss ist wichtig.
das Zeugnis|свидетельство, табель|die Zeugnisse|Das Zeugnis ist gut.
die Fähigkeit|способность, навык|die Fähigkeiten|Diese Fähigkeit ist selten.
das Ziel|цель|die Ziele|Das Ziel ist klar.
der Erfolg|успех|die Erfolge|Der Erfolg kam spät.
die Entwicklung|развитие|die Entwicklungen|Die Entwicklung geht schnell.
die Voraussetzung|условие, предпосылка|die Voraussetzungen|Das ist eine wichtige Voraussetzung.
die Möglichkeit|возможность|die Möglichkeiten|Es gibt noch eine Möglichkeit.
die Verantwortung|ответственность||Er trägt die Verantwortung.
der Vorteil|преимущество|die Vorteile|Der Vorteil ist der Preis.
der Nachteil|недостаток|die Nachteile|Der Nachteil ist die Lage.
die Entscheidung|решение, выбор|die Entscheidungen|Die Entscheidung fällt morgen.
teilnehmen|участвовать|er nimmt teil, nahm teil – hat teilgenommen|Ich möchte am Kurs teilnehmen.|an + Dat
sich entscheiden|решаться, принимать решение|entschied sich – hat sich entschieden|Du musst dich entscheiden.|für + Akk
erreichen|достигать|erreichte – hat erreicht|Wir können das Ziel erreichen.
verbessern|улучшать|verbesserte – hat verbessert|Ich will mein Deutsch verbessern.
erklären|объяснять|erklärte – hat erklärt|Können Sie mir das erklären?
selbstständig|самостоятельный|selbstständiger, am selbstständigsten|Sie arbeitet selbstständig.`],
["b1-verben","B1","Глаголы посложнее",`
behaupten|утверждать|behauptete – hat behauptet|Das kann jeder behaupten.
vermuten|предполагать|vermutete – hat vermutet|Wir können nur vermuten.
beweisen|доказывать|bewies – hat bewiesen|Sie müssen das beweisen.
überzeugen|убеждать|überzeugte – hat überzeugt|Du kannst mich nicht überzeugen.|von + Dat
vorschlagen|предлагать|er schlägt vor, schlug vor – hat vorgeschlagen|Darf ich etwas vorschlagen?
ablehnen|отклонять|lehnte ab – hat abgelehnt|Ich muss das Angebot ablehnen.
zustimmen|соглашаться|stimmte zu – hat zugestimmt|Da kann ich nur zustimmen.|+ Dat
sich beschweren|жаловаться|beschwerte sich – hat sich beschwert|Die Gäste wollen sich beschweren.|über + Akk
sich erinnern|вспоминать, помнить|erinnerte sich – hat sich erinnert|Er kann sich nicht erinnern.|an + Akk
vergleichen|сравнивать|verglich – hat verglichen|Man muss die Preise vergleichen.|mit + Dat
verhindern|предотвращать|verhinderte – hat verhindert|Wir müssen einen Streit verhindern.
verursachen|вызывать, причинять|verursachte – hat verursacht|Das kann Probleme verursachen.
beeinflussen|влиять|beeinflusste – hat beeinflusst|Das Wetter kann die Laune beeinflussen.
unterstützen|поддерживать|unterstützte – hat unterstützt|Meine Eltern unterstützen mich.
verzichten|отказываться, обходиться без|verzichtete – hat verzichtet|Ich kann auf Zucker verzichten.|auf + Akk
gelingen|удаваться|gelang – ist gelungen|Der Plan wird gelingen.|+ Dat
scheitern|потерпеть неудачу|scheiterte – ist gescheitert|Das Projekt darf nicht scheitern.
entstehen|возникать|entstand – ist entstanden|Hier soll ein Park entstehen.
sich gewöhnen|привыкать|gewöhnte sich – hat sich gewöhnt|Man kann sich an alles gewöhnen.|an + Akk
sich kümmern|заботиться|kümmerte sich – hat sich gekümmert|Wer will sich darum kümmern?|um + Akk`],
["b1-beziehungen","B1","Отношения и общение",`
die Beziehung|отношения|die Beziehungen|Die Beziehung hält schon lange.
die Freundschaft|дружба|die Freundschaften|Die Freundschaft ist mir wichtig.
das Vertrauen|доверие||Das Vertrauen ist weg.
die Ehe|брак|die Ehen|Die Ehe ist glücklich.
die Hochzeit|свадьба|die Hochzeiten|Die Hochzeit ist im Juni.
die Scheidung|развод|die Scheidungen|Die Scheidung war teuer.
das Gespräch|разговор|die Gespräche|Das Gespräch war gut.
das Missverständnis|недоразумение|die Missverständnisse|Das war nur ein Missverständnis.
das Verhalten|поведение||Sein Verhalten ist seltsam.
die Rücksicht|уважение, внимание к другим|die Rücksichten|Nehmen Sie bitte Rücksicht!
der Rat|совет|die Räte|Danke für den guten Rat.
die Lüge|ложь|die Lügen|Die Lüge war offensichtlich.
heiraten|жениться, выходить замуж|heiratete – hat geheiratet|Sie wollen im Sommer heiraten.
sich verlieben|влюбляться|verliebte sich – hat sich verliebt|Er wird sich noch verlieben.|in + Akk
sich entschuldigen|извиняться|entschuldigte sich – hat sich entschuldigt|Du musst dich entschuldigen.|bei + Dat, für + Akk
verzeihen|прощать|verzieh – hat verziehen|Kannst du mir verzeihen?|+ Dat
sich streiten|ссориться|stritt sich – hat sich gestritten|Müsst ihr euch immer streiten?|mit + Dat, über + Akk
zuverlässig|надёжный|zuverlässiger, am zuverlässigsten|Mein Kollege ist zuverlässig.
eifersüchtig|ревнивый|eifersüchtiger, am eifersüchtigsten|Sie ist oft eifersüchtig.
gemeinsam|общий, вместе||Wir haben gemeinsam gegessen.`],
["b1-ausdruecke","B1","Выражения для разговора",`
meiner Meinung nach|по моему мнению||Das ist meiner Meinung nach falsch.
auf jeden Fall|в любом случае, обязательно||Ich komme auf jeden Fall.
auf keinen Fall|ни в коем случае||Das mache ich auf keinen Fall.
zum Beispiel|например||Ich mag Obst, zum Beispiel Äpfel.
im Gegenteil|напротив||Ich bin nicht müde, im Gegenteil!
es kommt darauf an|смотря по обстоятельствам||Vielleicht, es kommt darauf an.
in der Regel|как правило||Das dauert in der Regel zwei Tage.
im Voraus|заранее||Vielen Dank im Voraus!
unter anderem|в том числе||Ich mag unter anderem Jazz.
ab und zu|время от времени||Wir sehen uns ab und zu.
nach und nach|постепенно||Er lernt nach und nach alles.
Bescheid sagen|сообщить, дать знать|sagte Bescheid – hat Bescheid gesagt|Kannst du mir Bescheid sagen?
eine Rolle spielen|играть роль, иметь значение|spielte eine Rolle – hat eine Rolle gespielt|Geld soll keine große Rolle spielen.
recht haben|быть правым|hatte recht – hat recht gehabt|Du kannst nicht immer recht haben.
Lust haben|иметь желание|hatte Lust – hat Lust gehabt|Wir haben keine Lust auf Kino.|auf + Akk
im Moment|в данный момент||Ich habe im Moment keine Zeit.
trotz allem|несмотря ни на что||Wir sind trotz allem Freunde.
von Anfang an|с самого начала||Das war von Anfang an klar.
in Ruhe|спокойно||Lies das bitte in Ruhe.
auf einmal|вдруг, за один раз||Da war auf einmal alles still.`]];
// «lt5@das Hotel»: слово переехало из другой темы, id прежний, чтобы не потерялись прогресс и озвучка
export const slug=t=>t.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9]+/g,"-");
export const CATALOG=[...RAW,...STRONG,...GOVERN].map(([id,level,title,txt])=>({id,level,title,cards:txt.trim().split("\n").map(l=>{const [h,d,f,ex,gov]=l.split("|"),[t,own]=h.split("@").reverse();
  return[own||id+"-"+slug(t),t,d,[f==="pl"?"Только множественное число":f&&(/^(der|die|das) \S+$/.test(t)?"Plural: "+f:f),ex,gov].filter(Boolean).join("\n")]})}));
