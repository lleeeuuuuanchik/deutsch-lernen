// Родительный падеж существительных из готовых наборов. Чужим словам форму не угадываем: у мужского рода много исключений
import {SEED} from "./words.js";
import {CATALOG} from "./catalog.js";
const list=s=>s.trim().split(/\s+/);
// -es обязательно после s, ß, x, z, sch, а в коротких словах просто привычнее. Всё остальное получает -s
const ES=new Set(list(`Haus Rathaus Krankenhaus Mann Reis Preis Ausweis Kurs Gleis Fuß Platz Satz Netz Gesetz Salz Schmerz Tisch Fisch Fleisch
 Hund Tag Freund Kopf Mund Zahn Arzt Markt Bauch Rock Wind Baum Wald Berg Herbst Krieg Flug Zug Weg Sohn Strand Streit Rat
 Buch Jahr Brot Geld Ei Obst Bad Bett Hemd Kleid Meer Wort Lied Fest Recht Bein Kind Haar`));
const ODD={Reisepass:"Reisepasses",Abschluss:"Abschlusses",Bus:"Busses",Zeugnis:"Zeugnisses",Missverständnis:"Missverständnisses",
 Kunde:"Kunden",Kollege:"Kollegen",Junge:"Jungen",Nachbar:"Nachbarn",Geldautomat:"Geldautomaten",Nachname:"Nachnamens",Vorname:"Vornamens",Polizist:"Polizisten",Pilot:"Piloten",Student:"Studenten",Bär:"Bären"};
const KNOWN=new Set([...SEED,...CATALOG].flatMap(s=>s.cards.map(c=>c[1])).filter(t=>/^(der|die|das) \S+$/.test(t)));
// der Hund → des Hundes; "" если слова нет в наборах
export function genOf(t){if(!KNOWN.has(t))return"";const[a,w]=t.split(" ");
 return a==="die"?"der "+w:"des "+(ODD[w]||w+(ES.has(w)?"es":"s"))}
