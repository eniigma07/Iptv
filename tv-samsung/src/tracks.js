// Ścieżki dźwięku i napisów: nazwy języków oraz odczyt nagłówka pliku (MKV, MP4), gdy telewizor języka nie podaje.
import { t } from "./i18n.js";

// polska nazwa → kody ISO 639 (tłumaczenia nazw są w i18n)
export var LANGS = {
  "Polski": "pl pol", "Angielski": "en eng", "Arabski": "ar ara", "Niemiecki": "de ger deu", "Francuski": "fr fre fra", "Hiszpański": "es spa",
  "Włoski": "it ita", "Portugalski": "pt por", "Rosyjski": "ru rus", "Ukraiński": "uk ukr", "Turecki": "tr tur", "Niderlandzki": "nl dut nld",
  "Szwedzki": "sv swe", "Norweski": "no nor nb nob nn nno", "Duński": "da dan", "Fiński": "fi fin", "Islandzki": "is ice isl",
  "Czeski": "cs cze ces", "Słowacki": "sk slo slk", "Węgierski": "hu hun", "Rumuński": "ro rum ron", "Bułgarski": "bg bul",
  "Chorwacki": "hr hrv scr", "Serbski": "sr srp scc", "Bośniacki": "bs bos", "Słoweński": "sl slv", "Macedoński": "mk mac mkd", "Albański": "sq alb sqi",
  "Grecki": "el gre ell", "Litewski": "lt lit", "Łotewski": "lv lav", "Estoński": "et est", "Kataloński": "ca cat", "Baskijski": "eu baq eus", "Galicyjski": "gl glg",
  "Hebrajski": "he heb iw", "Perski": "fa per fas", "Kurdyjski": "ku kur", "Urdu": "ur urd", "Hindi": "hi hin", "Bengalski": "bn ben", "Tamilski": "ta tam",
  "Telugu": "te tel", "Malajalam": "ml mal", "Chiński": "zh chi zho cmn yue", "Japoński": "ja jpn", "Koreański": "ko kor", "Tajski": "th tha",
  "Wietnamski": "vi vie", "Indonezyjski": "id ind in", "Malajski": "ms may msa", "Filipiński": "tl tgl fil", "Gruziński": "ka geo kat", "Ormiański": "hy arm hye",
  "Azerski": "az aze", "Łaciński": "la lat",
};
var BY_CODE = {};
Object.keys(LANGS).forEach(function (n) { LANGS[n].split(" ").forEach(function (c) { BY_CODE[c] = n; }); });

/** „pol” → „Polski”, „pt-BR” → „Portugalski (BR)”; nieznany albo brak → "". */
export function trackLang(code) {
  var c = String(code || "").replace(/[^\w-]/g, "").toLowerCase();
  if (!c || /^(und|unk|undefined|unknown|none|null|mis|mul|zxx|qaa|xxx)$/.test(c)) return "";
  var p = c.split(/[-_]/);
  var n = BY_CODE[p[0]];
  if (!n) return c.length > 3 ? c.charAt(0).toUpperCase() + c.slice(1) : c.toUpperCase();
  return t(n) + (p[1] ? " (" + p[1].toUpperCase() + ")" : "");
}

/** Dane ścieżki z AVPlay. Zwykle to JSON, ale bywa uszkodzony — wtedy wyciągamy pola po kolei. */
export function parseExtra(s) {
  if (s && typeof s === "object") return s;
  try { return JSON.parse(s) || {}; } catch (e) { /* */ }
  var out = {};
  String(s || "").replace(/["']?(\w+)["']?\s*[:=]\s*["']?([^"',}]*)/g, function (_, k, v) { out[k] = v.trim(); return ""; });
  return out;
}

/** Wartość pola bez względu na wielkość liter: field(e, "width"). */
export function field(e, re) {
  var k = Object.keys(e).filter(function (x) { return re.test(x) && e[x] !== null && String(e[x]).trim(); })[0];
  return k ? String(e[k]).trim() : "";
}

export function channelsName(n) {
  n = Number(n) || 0;
  return n === 1 ? "mono" : n === 2 ? "stereo" : n === 6 ? "5.1" : n === 8 ? "7.1" : "";
}

/**
 * Pozycje menu z tekstem i dopiskiem. list: [{index, lang, channels, codec}], type: "AUDIO" | "TEXT",
 * file: wynik readTracks albo null.
 */
export function trackRows(type, list, file) {
  var extra = matchFile(type, list, file);
  var seen = {};
  return list.map(function (x, i) {
    var f = extra[i] || {};
    var lang = trackLang(x.lang) || trackLang(f.lang);
    var name = lang || (type === "TEXT" ? t("Napisy {n}", { n: i + 1 }) : t("Ścieżka {n}", { n: i + 1 }));
    var title = String(f.name || "").trim();
    if (f.forced && !/forced|wymusz/i.test(title)) title = (title ? title + " · " : "") + t("wymuszone");
    if (title && title.toLowerCase() !== name.toLowerCase()) name += " · " + title;
    seen[name] = (seen[name] || 0) + 1;
    if (seen[name] > 1) name += " (" + seen[name] + ")";
    var note = [type === "AUDIO" ? channelsName(x.channels || f.channels) : "", lang || title ? "" : t("język nieoznaczony")].filter(Boolean).join(" · ");
    return { index: x.index, name: name, note: note };
  });
}

/** Ścieżki z pliku dopasowane po kolejności; gdy liczba się nie zgadza, nie zgadujemy. */
function matchFile(type, list, file) {
  var a = file ? (type === "TEXT" ? file.text : file.audio) : [];
  if (a.length !== list.length && type === "TEXT") a = a.filter(function (x) { return !x.picture; }); // napisy obrazkowe telewizor pomija
  return a.length === list.length ? a : [];
}

// ================= Nagłówek pliku =================

/** Kawałek pliku. Gdy serwer nie umie podać kawałka, przerywamy, zanim wyśle cały film. */
function rangeGet(url, from, len) {
  return new Promise(function (resolve, reject) {
    var x = new XMLHttpRequest();
    x.open("GET", url, true);
    x.responseType = "arraybuffer";
    x.timeout = 15000;
    x.setRequestHeader("Range", "bytes=" + from + "-" + (from + len - 1));
    x.onreadystatechange = function () {
      if (x.readyState === 2 && x.status !== 206) { x.abort(); reject(new Error("range")); }
    };
    x.onload = function () { resolve(new Uint8Array(x.response)); };
    x.onerror = x.ontimeout = function () { reject(new Error("net")); };
    x.send();
  });
}

function reader(url, get) {
  var parts = [], asked = 0;
  return function (from, len) {
    var p = parts.filter(function (q) { return from >= q.from && from + len <= q.from + q.data.length; })[0];
    if (p) return Promise.resolve(p.data.subarray(from - p.from, from - p.from + len));
    if (++asked > 14 || len > 1500000) return Promise.reject(new Error("limit"));
    return get(url, from, Math.max(len, asked === 1 ? 262144 : 65536)).then(function (d) {
      parts.push({ from: from, data: d });
      return d.subarray(0, Math.min(len, d.length));
    });
  };
}

/** → { audio: [{lang, name, channels}], text: [{lang, name, forced, picture}], video: {w, h} | null } */
export function readTracks(url, get) {
  var read = reader(url, get || rangeGet);
  return read(0, 16).then(function (b) {
    if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return mkv(read);
    if (/^(ftyp|moov|mdat|free|skip|wide)$/.test(ascii(b, 4, 4))) return mp4(read, 0, 0);
    throw new Error("format");
  });
}

function ascii(b, at, n) { var s = ""; for (var i = at; i < at + n && i < b.length; i++) s += String.fromCharCode(b[i]); return s; }
function utf8(b) {
  var s = ascii(b, 0, b.length).replace(/\0+$/, "");
  try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
}
function uint(b, at, n) { var v = 0; for (var i = 0; i < n; i++) v = v * 256 + (b[at + i] || 0); return v; }

// ---- MKV / WebM ----

/** Nagłówek elementu EBML: { id, size (-1 = nieznany), len } */
function ebml(b, at) {
  var f = b[at], n = 1, m = 0x80;
  while (n <= 4 && !(f & m)) { n++; m >>= 1; }
  if (n > 4) return null;
  var id = uint(b, at, n), p = at + n, k = 1;
  f = b[p]; m = 0x80;
  while (k <= 8 && !(f & m)) { k++; m >>= 1; }
  if (k > 8) return null;
  var size = f & (m - 1), ones = size === m - 1;
  for (var i = 1; i < k; i++) { size = size * 256 + b[p + i]; if (b[p + i] !== 255) ones = false; }
  return { id: id, size: ones ? -1 : size, len: n + k };
}

function children(b, fn) {
  for (var at = 0; at < b.length;) {
    var e = ebml(b, at);
    if (!e || e.size < 0) return;
    fn(e.id, b.subarray(at + e.len, at + e.len + e.size));
    at += e.len + e.size;
  }
}

function mkv(read) {
  function step(at, n) {
    if (n > 40) throw new Error("brak ścieżek");
    return read(at, 12).then(function (b) {
      var e = ebml(b, 0);
      if (!e || e.id === 0x1f43b675) throw new Error("brak ścieżek"); // zaczął się obraz
      if (e.id === 0x18538067) return step(at + e.len, n + 1); // Segment — wchodzimy do środka
      if (e.id === 0x1654ae6b) return read(at + e.len, e.size).then(mkvTracks);
      if (e.size < 0) throw new Error("rozmiar");
      return step(at + e.len + e.size, n + 1);
    });
  }
  return step(0, 0);
}

function mkvTracks(b) {
  var out = { audio: [], text: [], video: null };
  children(b, function (id, entry) {
    if (id !== 0xae) return;
    var type = 0, lang = "eng", bcp = "", x = { name: "", codec: "" }, w = 0, h = 0; // brak języka w pliku = angielski (tak mówi format)
    children(entry, function (i, d) {
      if (i === 0x83) type = uint(d, 0, d.length);
      else if (i === 0x22b59c) lang = utf8(d);
      else if (i === 0x22b59d) bcp = utf8(d);
      else if (i === 0x536e) x.name = utf8(d);
      else if (i === 0x86) x.codec = utf8(d);
      else if (i === 0x55aa) x.forced = !!uint(d, 0, d.length);
      else if (i === 0xe0) children(d, function (j, v) { if (j === 0xb0) w = uint(v, 0, v.length); if (j === 0xba) h = uint(v, 0, v.length); });
      else if (i === 0xe1) children(d, function (j, v) { if (j === 0x9f) x.channels = uint(v, 0, v.length); });
    });
    x.lang = bcp || lang;
    if (type === 1 && !out.video && w && h) out.video = { w: w, h: h };
    if (type === 2) out.audio.push(x);
    if (type === 17) { x.picture = !/^S_TEXT/.test(x.codec); out.text.push(x); }
  });
  return out;
}

// ---- MP4 ----

function box(b, at) {
  var size = uint(b, at, 4), len = 8;
  if (size === 1) { size = uint(b, at + 8, 8); len = 16; }
  return { type: ascii(b, at + 4, 4), size: size, len: len };
}

function mp4(read, at, n) {
  if (n > 12) throw new Error("brak moov");
  return read(at, 16).then(function (b) {
    var x = box(b, 0);
    if (x.size < 8) throw new Error("brak moov");
    if (x.type !== "moov") return mp4(read, at + x.size, n + 1);
    var out = { audio: [], text: [], video: null };
    function next(p) {
      if (p + 8 > at + x.size) return out;
      return read(p, 8).then(function (h) {
        var c = box(h, 0);
        if (c.size < 8) return out;
        if (c.type !== "trak") return next(p + c.size);
        return read(p + 8, Math.min(c.size - 8, 4096)).then(function (d) { mp4Track(d, out); return next(p + c.size); });
      });
    }
    return next(at + x.len);
  });
}

function mp4Track(b, out) {
  var w = 0, h = 0, lang = "", kind = "";
  (function walk(from, to) {
    for (var p = from; p + 8 <= to;) {
      var c = box(b, p), s = p + c.len, e = p + c.size;
      if (c.size < 8) return;
      if (c.type === "tkhd" && e <= b.length) { w = uint(b, e - 8, 2); h = uint(b, e - 4, 2); }
      else if (c.type === "mdia") walk(s, Math.min(e, b.length));
      else if (c.type === "mdhd") {
        var v = uint(b, s + (b[s] === 1 ? 32 : 20), 2);
        if (v >= 0x400 && v !== 0x7fff) lang = [10, 5, 0].map(function (k) { return String.fromCharCode(((v >> k) & 31) + 96); }).join("");
      } else if (c.type === "hdlr") kind = ascii(b, s + 8, 4);
      p = e;
    }
  })(0, b.length);
  if (kind === "vide" && !out.video && w && h) out.video = { w: w, h: h };
  if (kind === "soun") out.audio.push({ lang: lang, name: "" });
  if (/^(text|sbtl|subt)$/.test(kind)) out.text.push({ lang: lang, name: "" });
}

// ================= Rozdzielczość =================

/** Prawdziwa rozdzielczość → klasa: 3840×1600 → „4K”, 1920×804 → „FHD”. */
export function sizeClass(s) {
  if (!s || !s.w || !s.h) return "";
  return s.w >= 7000 || s.h >= 4000 ? "8K" : s.w >= 3200 || s.h >= 2000 ? "4K" : s.w >= 1800 || s.h >= 1000 ? "FHD" : s.w >= 1200 || s.h >= 700 ? "HD" : "SD";
}
export function sizeText(s) { return s && s.w && s.h ? s.w + "×" + s.h : s && s.h ? s.h + "p" : ""; }
