// Języki: rozpoznawanie z nazw kanałów, filmów, seriali i kategorii + filtr.
//
// Najczęściej nazwy mają prefiks „AR - …” albo „PL - …”, ale listy bywają różne, więc sprawdzamy kolejno:
//  1. oznaczenie w nazwie pozycji: „AR - MBC”, „|PL| TVN”, „[AR] Film”, „Film (PL)”, „VIP PL: Kino”, „Filmy PL”…
//  2. ręczną poprawkę kategorii (Ustawienia → Języki i kategorie),
//  3. oznaczenie w nazwie kategorii (te same wzory),
//  4. wskazówki: pismo arabskie, polskie litery (ą, ę, ł…), słowa „Arabic”, „Polska”, „Lektor”, „TVP”, „MBC”…
// Pozycja bez własnego oznaczenia dziedziczy język kategorii. Czego nie da się rozpoznać → „bez oznaczenia”.

import { t } from "./i18n.js";

/** Wyróżnione języki — zawsze na początku listy. */
export var FEATURED = ["ar", "pl"];
/** Kod dla pozycji bez rozpoznanego języka. */
export var NONE = "?";

var NAMES = {
  ar: "Arabski", pl: "Polski", en: "Angielski", de: "Niemiecki", fr: "Francuski", es: "Hiszpański", it: "Włoski",
  tr: "Turecki", ru: "Rosyjski", ua: "Ukraiński", nl: "Niderlandzki", pt: "Portugalski", in: "Indyjskie",
  fa: "Perski", ku: "Kurdyjski", ur: "Urdu", al: "Albański", gr: "Grecki", ro: "Rumuński", bg: "Bułgarski",
  yu: "Bałkańskie (ex-YU)", hu: "Węgierski", cz: "Czeski", sk: "Słowacki", se: "Szwedzki", no: "Norweski",
  dk: "Duński", fi: "Fiński", he: "Hebrajski", zh: "Chiński", ja: "Japoński", ko: "Koreański", ph: "Filipińskie",
  af: "Afrykańskie", lat: "Latynoskie",
};
NAMES[NONE] = "Bez oznaczenia";

export function langName(code) {
  return NAMES[code] ? t(NAMES[code]) : String(code).toUpperCase();
}

// Oznaczenia → język. Krótkie (2–3 litery) liczą się tylko pisane WIELKIMI literami.
var CODES = {};
function add(code, words) { words.split(" ").forEach(function (w) { CODES[w] = code; }); }
add("ar", "AR ARA ARB ARAB ARABIC ARABIA ARABE ARABI ARABY KSA UAE SA AE EG MA DZ TN LB IQ KW QA OM JO SY YE LY SD PS BH " +
  "GULF KHALEEJ KHALIJI MAGHREB EGYPT SAUDI OMAN");
add("pl", "PL POL POLSKA POLSKI POLSKIE POLISH POLAND");
add("en", "EN ENG UK GB US USA ENGLISH CA AU IE NZ");
add("de", "DE GER DEU GERMAN DEUTSCH AT CH");
add("fr", "FR FRA FRENCH FRANCE BE");
add("es", "ES ESP SPA SPANISH ESPANOL");
add("it", "IT ITA ITALIAN ITALIA");
add("tr", "TR TUR TURK TURKISH TURKIYE");
add("ru", "RU RUS RUSSIAN");
add("ua", "UA UKR UKRAINE");
add("nl", "NL NED DUTCH");
add("pt", "PT POR BR PORTUGAL BRAZIL BRASIL");
add("in", "IN IND HINDI INDIA PUNJABI TAMIL");
add("fa", "IR FA PER PERSIAN FARSI IRAN");
add("ku", "KU KUR KURD KURDISH");
add("ur", "PK URDU PAKISTAN");
add("al", "AL ALB ALBANIA");
add("gr", "GR GRE GREEK");
add("ro", "RO ROM ROMANIA");
add("bg", "BG BUL BULGARIA");
add("yu", "EXYU YU SRB RS HR BA MK SI SERBIA CROATIA");
add("hu", "HU HUN HUNGARY");
add("cz", "CZ CZE");
add("sk", "SK SVK");
add("se", "SE SWE SWEDEN");
add("no", "NO NOR NORWAY");
add("dk", "DK DEN DENMARK");
add("fi", "FI FIN FINLAND");
add("he", "IL HEB ISRAEL");
add("zh", "CN CHN CHINA CHINESE");
add("ja", "JP JPN JAPAN");
add("ko", "KR KOR KOREA");
add("ph", "PH FILIPINO PHILIPPINES");
add("af", "AFR AFRICA");
add("lat", "LAT LATINO LATAM");

var SEP = "#[](){}|┃│▎▏║:-–—_•★⭐✦»«>/";
var BRACKETS = /[[\](){}|┃│▎▏║]/g;

function isSep(ch) { return SEP.indexOf(ch) >= 0; }

/** Słowo (już bez znaków) → kod języka albo null. */
function codeOf(word) {
  if (!word) return null;
  var up = word.toUpperCase();
  var code = CODES[up];
  if (!code) return null;
  if (word.length <= 3 && word !== up) return null; // „It”, „Up” to nie oznaczenia
  return code;
}

/** Słowa przed pierwszym separatorem, np. „VIP PL” w „VIP PL: Kino”. */
function leadingCode(s) {
  var i = 0;
  while (i < s.length && (isSep(s.charAt(i)) || s.charAt(i) === " ")) i++;
  var start = i;
  var paren = s.slice(0, start).indexOf("(") >= 0;
  var limit = Math.min(s.length, start + 24);
  for (; i < limit; i++) {
    var ch = s.charAt(i);
    if (ch === ")" && paren) break; // „(AR) MBC”
    if (isSep(ch) && ch !== "(" && ch !== ")") break; // „IT (2017)” to tytuł, nie oznaczenie
  }
  var head;
  if (i < limit) head = s.slice(start, i);
  else {
    // brak separatora: „PL TVP 1 HD” — tylko pierwsze słowo, gdy jest oznaczeniem pisanym wielkimi literami
    // (tylko arabski i polski — „IT …”, „US …” to częściej tytuły)
    var first = s.slice(start).split(/\s+/)[0] || "";
    var fc = first.length >= 2 && first.length <= 3 && s.slice(start).indexOf(" ") > 0 ? codeOf(first) : null;
    return fc && FEATURED.indexOf(fc) >= 0 ? fc : null;
  }
  // gdy nazwa zaczyna się od nawiasu, liczy się tylko jego zawartość („[PL] …”, „(AR) …”)
  var words = head.replace(BRACKETS, " ").trim().split(/[\s.]+/).filter(Boolean);
  if (!words.length || words.length > 3) return null;
  // jedno oznaczenie + ewentualnie dopiski typu HD, 4K, VIP („VIP PL”, „AR 4K”) — inaczej to zwykły tytuł („IN TIME - 2011”)
  var found = null;
  for (var w = 0; w < words.length; w++) {
    var c = codeOf(words[w]);
    if (c) { if (!found) found = c; }
    else if (!QUALIFIER.test(words[w])) return null;
  }
  return found;
}

var QUALIFIER = /^(HD|FHD|UHD|SD|4K|8K|VIP|VOD|TV|LIVE|NEW|HEVC|H265|PPV|24\/7|RAW|PLUS|PREMIUM|MULTI|SUB|DUB|SUBS|SERIES|MOVIES|FILM|FILMY|SERIALE|KINO|NOWE|\d+)$/i;

/** Oznaczenie na końcu: „TVP 1 (PL)”, „MBC [AR]”, „Sport | PL”, „Film - PL”, „Filmy PL”. */
function trailingCode(s) {
  var m = /[[(|┃│▎:\-–—]\s*([A-Za-z]{2,8})\s*[\])|┃│▎]?\s*$/.exec(s);
  if (m) return codeOf(m[1]);
  // „Filmy PL”, „Radio AR”: ostatnie słowo to oznaczenie pisane wielkimi literami
  m = /\S\s+([A-Z]{2,3})\s*$/.exec(s);
  return m ? codeOf(m[1]) : null;
}

var AR_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
var PL_LETTERS = /[ąćęłńśźżĄĆĘŁŃŚŹŻ]/;
var AR_WORDS = /(^|[^a-z])(arabic|arabia|arab|mbc|rotana|shahid|aljazeera|al jazeera|alarabiya|al arabiya|ssc|alkass)([^a-z]|$)/;
var PL_WORDS = /(^|[^a-z])(polska|polski|polskie|polsku|polish|poland|lektor|napisy|dubbing|tvp|polsat|tvn)([^a-z]|$)/;

/** Wyraźne oznaczenie w nazwie (prefiks / przyrostek) albo null. */
export function taggedLang(name) {
  var s = String(name || "").trim();
  if (!s) return null;
  return leadingCode(s) || trailingCode(s);
}

/** Słabsza wskazówka: pismo, polskie litery, charakterystyczne słowa. */
export function hintedLang(name) {
  var s = String(name || "");
  if (AR_SCRIPT.test(s)) return "ar";
  if (PL_LETTERS.test(s)) return "pl";
  var low = s.toLowerCase();
  if (AR_WORDS.test(low)) return "ar";
  if (PL_WORDS.test(low)) return "pl";
  return null;
}

/**
 * Nadaje język kategoriom i pozycjom jednej sekcji (pole .lang).
 *   section: "live" | "movie" | "series", overrides: { "movie:12": "pl", … }
 */
export function tagSection(section, categories, items, overrides) {
  var catTag = {}, catHint = {}, catOverride = {};
  categories.forEach(function (c) {
    var o = overrides && overrides[section + ":" + c.id];
    if (o) catOverride[c.id] = o;
    catTag[c.id] = taggedLang(c.name);
    catHint[c.id] = hintedLang(c.name);
    c.autoLang = catTag[c.id] || catHint[c.id] || null;
    c.lang = o || c.autoLang || NONE;
  });
  items.forEach(function (x) {
    var cid = x.categoryId;
    x.lang = taggedLang(x.name) || catOverride[cid] || catTag[cid] || hintedLang(x.name) || catHint[cid] || NONE;
  });
}

/** Liczba pozycji w każdym języku, posortowana: wyróżnione, potem wg liczby, na końcu „bez oznaczenia”. */
export function languageCounts(items) {
  var m = {};
  items.forEach(function (x) { m[x.lang] = (m[x.lang] || 0) + 1; });
  var codes = Object.keys(m).filter(function (c) { return FEATURED.indexOf(c) < 0 && c !== NONE; });
  codes.sort(function (a, b) { return m[b] - m[a]; });
  return FEATURED.concat(codes).concat([NONE]).map(function (c) { return { code: c, name: langName(c), count: m[c] || 0 }; });
}

/** Czy pozycja przechodzi przez filtr (null / [] = wszystko). */
export function passes(filter, lang) {
  return !filter || !filter.length || filter.indexOf(lang) >= 0;
}
