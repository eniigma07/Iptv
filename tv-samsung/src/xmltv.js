// Program TV z pliku XMLTV (playlisty M3U oraz serwery Xtream, które nie podają programu dla kanału).
// Pliki mają nawet 100+ MB, więc czytamy je kawałkami i zostawiamy tylko kanały z playlisty i najbliższe 12 godzin.
import { parseQuality } from "./quality.js";
import { normalize } from "./util.js";

var HORIZON = 12 * 3600000;

/** Nazwa do dopasowania kanału, gdy playlista nie ma identyfikatora: „PL - TVP 1 HD” → „tvp1”. */
export function nameKey(name) {
  var n = parseQuality(name).name.replace(/^\s*[[(|]?\s*[A-Z]{2,3}\s*[\])|:\-–]+\s*/, "");
  return normalize(n).replace(/[^\w\u0600-\u06ff+]+/g, "").replace(/_/g, "");
}

/** „20261226160000 +0100” → ms */
export function xmltvTime(s) {
  var m = /^\s*(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?\s*([+-])?(\d\d)?:?(\d\d)?/.exec(s || "");
  if (!m) return NaN;
  var utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
  return m[7] ? utc - (m[7] === "-" ? -1 : 1) * ((+m[8] || 0) * 60 + (+m[9] || 0)) * 60000 : utc;
}

function text(s) {
  return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, d) { return String.fromCharCode(+d); }).replace(/&amp;/g, "&").trim();
}

function attr(tag, name) {
  var m = new RegExp("\\b" + name + "=(?:\"([^\"]*)\"|'([^']*)')").exec(tag);
  return m ? m[1] || m[2] || "" : "";
}

function inner(block, tag) {
  var m = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">").exec(block);
  return m ? text(m[1]) : "";
}

/** Parser kawałkami: feed(tekst), na końcu result(). ids / names: { klucz: 1 } — kanały z playlisty. */
export function xmltvParser(ids, names, now) {
  var buf = "", out = {}, alias = {};
  function programme(block) {
    var tag = block.slice(0, block.indexOf(">") + 1);
    var ch = text(attr(tag, "channel")).toLowerCase();
    if (!ids[ch] && !alias[ch]) return;
    var start = xmltvTime(attr(tag, "start")), end = xmltvTime(attr(tag, "stop"));
    if (!(end > now) || !(start < now + HORIZON)) return;
    (out[ch] || (out[ch] = [])).push({ title: inner(block, "title"), description: inner(block, "desc").slice(0, 300), start: start, end: end });
  }
  function channel(block) {
    var id = text(attr(block, "id")).toLowerCase();
    var rx = /<display-name(?:\s[^>]*)?>([\s\S]*?)<\/display-name>/g, m;
    while (id && (m = rx.exec(block))) {
      var k = nameKey(text(m[1]));
      if (k && names[k]) (alias[id] || (alias[id] = [])).push(k);
    }
  }
  return {
    feed: function (chunk) {
      buf += chunk;
      var pos = 0;
      for (;;) {
        var p = buf.indexOf("<programme", pos), c = buf.indexOf("<channel", pos);
        if (p < 0 && c < 0) { pos = Math.max(pos, buf.length - 12); break; }
        var isChannel = c >= 0 && (p < 0 || c < p);
        var from = isChannel ? c : p, close = isChannel ? "</channel>" : "</programme>";
        var end = buf.indexOf(close, from);
        if (end < 0) { pos = from; break; }
        end += close.length;
        var block = buf.slice(from, end);
        if (isChannel) channel(block); else programme(block);
        pos = end;
      }
      buf = buf.slice(pos);
      if (buf.length > 2000000) buf = ""; // uszkodzony plik
    },
    result: function () {
      Object.keys(out).forEach(function (k) { out[k].sort(function (a, b) { return a.start - b.start; }); });
      Object.keys(alias).forEach(function (id) {
        if (out[id]) alias[id].forEach(function (k) { if (!out["name:" + k]) out["name:" + k] = out[id]; });
      });
      return out;
    },
  };
}

/** Pobiera i przetwarza XMLTV (także .gz) bez blokowania ekranu. */
export function loadXmltv(url, ids, names) {
  if (!window.fetch || !window.ReadableStream || !window.TextDecoder) return Promise.reject(new Error("fetch"));
  return fetch(url).then(function (res) {
    if (!res.ok || !res.body) throw new Error("HTTP " + res.status);
    var parser = xmltvParser(ids, names, Date.now());
    var reader = res.body.getReader();
    return reader.read().then(function (first) {
      if (first.done) return {};
      var gz = first.value[0] === 0x1f && first.value[1] === 0x8b;
      if (gz) {
        if (!window.DecompressionStream) throw new Error("gzip");
        var raw = reader;
        var src = new ReadableStream({
          start: function (c) { c.enqueue(first.value); },
          pull: function (c) { return raw.read().then(function (r) { if (r.done) c.close(); else c.enqueue(r.value); }); },
        });
        reader = src.pipeThrough(new window.DecompressionStream("gzip")).getReader();
        first = null;
      }
      var dec = new TextDecoder("utf-8");
      function take(r) {
        if (r.done) return parser.result();
        parser.feed(dec.decode(r.value, { stream: true }));
        // oddech dla pilota i ekranu między kawałkami
        return new Promise(function (ok) { setTimeout(ok, 0); }).then(function () { return reader.read(); }).then(take);
      }
      return first ? take(first) : reader.read().then(take);
    });
  });
}
