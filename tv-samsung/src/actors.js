// Zdjęcia aktorów. Dostawca podaje tylko nazwiska, więc zdjęć szukamy w Wikipedii (bez klucza i konta):
// angielska → angielska z dopiskiem „(actor)” → polska; nazwiska arabskie → arabska.
// Zdjęcie bierzemy tylko wtedy, gdy opis artykułu mówi o aktorze, reżyserze, piosenkarzu itp.
import { httpJson, store } from "./util.js";

var DAY = 86400000;
var OK = {
  en: /\b(actors?|actress(es)?|film|television|tv|comedians?|performer|singer|musician|rapper|presenter|director|producer|filmmaker|model|dancer|wrestler|entertainer|host|stunt|screenwriter|playwright|broadcaster|personality|voice)\b/i,
  pl: /aktor|reżyser|piosenk|komik|prezent|satyryk|wokalist|muzyk|model|lektor|raper|tancer|scenarzyst|kabare/i,
  ar: /ممثل|فنان|مخرج|مغن|كوميد|مذيع|مقدم|مسرح/,
};
var NOT_PERSON = /^\d{4}\b|\b(film|series|album|song|novel|episode) by\b|^(film|album|serial|فيلم|مسلسل)\b/i;

/** „Jan Kowalski (Adam), Anna Nowak” → ["Jan Kowalski", "Anna Nowak"] */
export function parseCast(s, max) {
  var seen = {};
  return String(s || "").split(/[,،;|\n]+|\s\/\s/).map(function (x) {
    return x.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  }).filter(function (x) {
    var k = x.toLowerCase();
    if (x.length < 3 || x.length > 45 || seen[k]) return false;
    return (seen[k] = true);
  }).slice(0, max || 10);
}

/** Jedno zapytanie o wiele artykułów. titles: { tytuł: nazwisko } → { nazwisko: adres zdjęcia } */
function ask(lang, titles, get) {
  var list = Object.keys(titles);
  if (!list.length) return Promise.resolve({});
  var url = "https://" + lang + ".wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1" +
    "&prop=pageimages%7Cdescription%7Cpageprops&ppprop=disambiguation&piprop=thumbnail&pithumbsize=330&pilimit=50&titles=" +
    encodeURIComponent(list.join("|"));
  return get(url, 12000).then(function (r) {
    var q = (r && r.query) || {}, pages = {}, move = {}, out = {};
    (q.pages || []).forEach(function (p) { pages[p.title] = p; });
    (q.normalized || []).concat(q.redirects || []).forEach(function (m) { move[m.from] = m.to; });
    list.forEach(function (title) {
      var at = title;
      for (var i = 0; i < 3 && move[at]; i++) at = move[at];
      var p = pages[at];
      if (!p || !p.thumbnail || (p.pageprops && "disambiguation" in p.pageprops)) return;
      var d = p.description || "";
      if (OK[lang].test(d) && !NOT_PERSON.test(d)) out[titles[title]] = p.thumbnail.source;
    });
    return out;
  });
}

/** Zwraca Promise<{ nazwisko: adres }> (bez wpisu, gdy zdjęcia nie ma). */
export function findPhotos(names, get) {
  get = get || httpJson;
  var found = {};
  var latin = names.filter(function (n) { return !/[\u0600-\u06ff]/.test(n); });
  var arabic = names.filter(function (n) { return latin.indexOf(n) < 0; });
  function step(lang, list, suffixes) {
    return function () {
      var titles = {};
      list.forEach(function (n) { if (!found[n]) suffixes.forEach(function (s) { titles[n + s] = n; }); });
      return ask(lang, titles, get).then(function (r) { Object.keys(r).forEach(function (n) { if (!found[n]) found[n] = r[n]; }); });
    };
  }
  return Promise.resolve()
    .then(step("en", latin, [""]))
    .then(step("en", latin, [" (actor)", " (actress)"]))
    .then(step("pl", latin, ["", " (aktor)", " (aktorka)"]))
    .then(step("ar", arabic, ["", " (ممثل)", " (ممثلة)"]))
    .then(function () { return found; });
}

var cache = null;

/** Jak findPhotos, ale z pamięcią: znalezione 90 dni, brak zdjęcia 14 dni. */
export function actorPhotos(names) {
  if (!cache) cache = store.get("actors2", {});
  var now = Date.now(), out = {};
  var missing = names.filter(function (n) {
    var c = cache[n];
    if (!c || now - c[1] > (c[0] ? 90 : 14) * DAY) return true;
    if (c[0]) out[n] = c[0];
    return false;
  });
  if (!missing.length) return Promise.resolve(out);
  return findPhotos(missing).then(function (r) {
    missing.forEach(function (n) { cache[n] = [r[n] || "", now]; if (r[n]) out[n] = r[n]; });
    var keys = Object.keys(cache);
    if (keys.length > 800) keys.sort(function (a, b) { return cache[a][1] - cache[b][1]; }).slice(0, keys.length - 700).forEach(function (k) { delete cache[k]; });
    store.set("actors2", cache);
    store.set("actors", null); // zdjęcia w starym, mniejszym rozmiarze
    return out;
  }, function () { return out; });
}
