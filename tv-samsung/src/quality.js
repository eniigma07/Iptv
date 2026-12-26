// Jakość kanałów na żywo: rozpoznawanie oznaczeń w nazwach (4K, RAW, FHD, HD, SD, HEVC, 60fps)
// i łączenie wersji tego samego kanału w jedną pozycję.
import { normalize } from "./util.js";

var SUPER = /[\u00b2\u00b3\u00b9\u02b0-\u02ff\u1d2c-\u1d6a\u1d78\u1d9b-\u1dbf\u2070-\u209c\u2c7c\u2c7d]+/g; // „ᴴᴰ”, „ᴿᴬᵂ”, „⁴ᴷ”
var EDGE = "(^|[\\s|:\\-–—_.,()\\[\\]{}•★⭐✦»«>#/┃│▎▏║*])";
var END = "(?=$|[\\s|:\\-–—_.,()\\[\\]{}•★⭐✦»«>#/┃│▎▏║*])";
function re(words) { return new RegExp(EDGE + "(?:" + words + ")" + END, "gi"); }

// ranga: im wyższa, tym lepszy obraz
var RES = [
  { q: "8K", rank: 8, re: re("8K|4320p") },
  { q: "4K", rank: 7, re: re("4K|UHD|2160p|ULTRA ?HD") },
  { q: "FHD", rank: 4, re: re("FHD|FULL ?HD|1080[pi]?") },
  { q: "HD", rank: 3, re: re("HD|720p") },
  { q: "SD", rank: 1, re: re("SD|576[pi]|480p|360p|LQ|LOW") },
];
var RAW = re("RAW");
var HEVC = re("HEVC|H\\.?265|X265");
var FPS = re("(?:50|60) ?FPS");

/** Nazwa kanału → { name: bez oznaczeń, label: "FHD" | "" , rank } */
export function parseQuality(raw) {
  var s = String(raw || "");
  SUPER.lastIndex = 0;
  if (SUPER.test(s)) s = s.replace(SUPER, function (x) { return " " + (x.normalize ? x.normalize("NFKC") : x) + " "; });
  var found = null, raw_ = false, hevc = false, fps = false;
  function cut(rx, keep) {
    var hit = false;
    rx.lastIndex = 0;
    var out = s.replace(rx, function (m, edge, off) {
      if (keep && keep(off, m, edge)) return m;
      hit = true;
      return edge;
    });
    // zostaw choć kawałek nazwy („4K” jako cała nazwa)
    if (hit && !/[^\s|:\-–—_.,()[\]{}•★⭐✦»«>#/┃│▎▏║*]/.test(out)) return false;
    if (hit) s = out;
    return hit;
  }
  RES.forEach(function (r) {
    // „SD: Sudan TV” — oznaczenie kraju na początku, nie jakość
    var hit = cut(r.re, r.q === "SD" ? function (off, m, edge) { return !s.slice(0, off + edge.length).trim(); } : null);
    if (hit && !found) found = r;
  });
  raw_ = cut(RAW, function (off) { return /wwe\s*$/i.test(s.slice(0, off)); }); // „WWE RAW” to program
  hevc = cut(HEVC);
  fps = cut(FPS);
  var label = [found && !(raw_ && found.rank < 7) ? found.q : "", raw_ ? "RAW" : "", hevc ? "HEVC" : "", fps ? "60fps" : ""].filter(Boolean).join(" ");
  var rank = raw_ ? (found && found.rank >= 7 ? found.rank + 0.5 : 5) : found ? found.rank : hevc ? 3 : 2;
  if (fps) rank += 0.2;
  if (hevc) rank -= 0.05;
  if (!label) return { name: String(raw || ""), label: "", rank: rank };
  var name = s.replace(/\(\s*\)|\[\s*\]|\{\s*\}|\|\s*\|/g, " ").replace(/\s+/g, " ").replace(/\s+([)\]])/g, "$1")
    .replace(/([[(])\s+/g, "$1").replace(/^[\s\-–—:|_.,]+|[\s\-–—:|_.,]+$/g, "");
  return { name: name || String(raw), label: label, rank: rank };
}

function groupKey(name) {
  return normalize(name).replace(/[\s|:\-–—_.,()[\]{}•★⭐✦»«>#/┃│▎▏║*]+/g, " ").trim();
}

/** Uzupełnia kanały o pola q (oznaczenie), rank, base (nazwa) i gk (klucz grupy). Zwraca grupy: gk → [kanały od najlepszego]. */
export function indexQuality(channels) {
  var groups = {}, byId = {};
  channels.forEach(function (ch) {
    var p = parseQuality(ch.name);
    ch.q = p.label;
    ch.rank = p.rank;
    ch.base = p.name;
    ch.gk = groupKey(p.name) || "id " + ch.id;
    byId[ch.id] = ch;
    (groups[ch.gk] || (groups[ch.gk] = [])).push(ch);
  });
  Object.keys(groups).forEach(function (k) {
    if (groups[k].length > 1) groups[k] = groups[k].map(function (c, i) { return [c, i]; })
      .sort(function (a, b) { return b[0].rank - a[0].rank || a[1] - b[1]; }).map(function (x) { return x[0]; });
  });
  return { groups: groups, byId: byId };
}

/** Najwyższa dozwolona ranga dla ustawienia jakości. */
export var LIMITS = { best: 99, fhd: 4.5, hd: 3.5, sd: 1.5 };

/** Wersja do odtworzenia. list: od najlepszej; allowed: opcjonalnie tylko te id (kategoria); remembered: wybór użytkownika. */
export function pickVariant(list, limit, allowed, remembered) {
  var pool = allowed ? list.filter(function (c) { return allowed.indexOf(c.id) >= 0; }) : list;
  if (!pool.length) pool = list;
  var own = pool.filter(function (c) { return c.id === remembered; })[0];
  if (own) return own;
  var max = LIMITS[limit] || LIMITS.best;
  return pool.filter(function (c) { return c.rank <= max; })[0] || pool[pool.length - 1];
}

/** Nazwy wersji do menu, z numerami przy powtórkach: „FHD”, „FHD (2)”. noName = opis wersji bez oznaczenia. */
export function variantNames(list, noName) {
  var seen = {};
  return list.map(function (c) {
    var n = c.q || noName;
    seen[n] = (seen[n] || 0) + 1;
    return seen[n] > 1 ? n + " (" + seen[n] + ")" : n;
  });
}
