// RDS dla radia internetowego: „wykonawca – tytuł” wysyłany przez stację.
//  1) ICY (Shoutcast/Icecast) — tytuł jest wpleciony w strumień; czytamy go osobnym połączeniem,
//     bo AVPlay go nie udostępnia,
//  2) HLS — opis utworu w #EXTINF,
//  3) zapasowo strona stanu serwera (Icecast status-json.xsl, Shoutcast stats).
import { httpText } from "./util.js";

var SCAN_LIMIT = 400000; // tyle bajtów czekamy na pierwszy tytuł, potem próbujemy strony stanu

/** Bajty → tekst: UTF-8, a gdy stacja nadaje po staremu — polskie Windows-1250 (arabskie 1256). */
export function decodeBytes(bytes, legacy) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch (e) {
    try { return new TextDecoder(legacy || "windows-1250").decode(bytes); } catch (e2) { return ""; }
  }
}

/** StreamTitle='Wykonawca - Tytuł';StreamUrl='…'; → tekst do pokazania albo null. */
export function parseIcy(block) {
  var m = /StreamTitle='([\s\S]*?)';/.exec(block) || /StreamTitle='([^\0]*?)'?\0*$/.exec(block);
  return m ? cleanTitle(m[1]) : null;
}

export function cleanTitle(s) {
  var x = String(s || "").replace(/\0/g, "");
  var inner = /\btext="([^"]+)"/.exec(x);
  if (inner) x = x.split(/\s*-?\s*text="/)[0] + " - " + inner[1];
  x = x.replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
  x = x.replace(/^[-–\s]+|[-–\s]+$/g, "");
  if (x.length < 2 || /^https?:\/\//i.test(x) || /^(unknown|n\/a|advert:?)$/i.test(x)) return "";
  return x.replace(/ - /, " – ");
}

/**
 * Czyta kolejne fragmenty strumienia i wywołuje onBlock(bajty) dla każdego bloku metadanych.
 * Gdy serwer nie zdradził odstępu (metaint), szuka napisu StreamTitle=' w danych.
 */
export function icyReader(metaint, onBlock) {
  var left = metaint, need = 0, buf = null, got = 0, tail = new Uint8Array(0);
  var MARK = [83, 116, 114, 101, 97, 109, 84, 105, 116, 108, 101, 61, 39]; // StreamTitle='
  function scan(chunk) {
    var all = new Uint8Array(tail.length + chunk.length);
    all.set(tail); all.set(chunk, tail.length);
    var from = 0;
    for (var i = 0; i + MARK.length < all.length; i++) {
      var ok = true;
      for (var k = 0; k < MARK.length; k++) if (all[i + k] !== MARK[k]) { ok = false; break; }
      if (!ok) continue;
      var end = -1;
      for (var j = i + MARK.length; j + 1 < all.length && j < i + 4080; j++) if (all[j] === 39 && all[j + 1] === 59) { end = j + 2; break; }
      if (end < 0) { tail = all.slice(i, i + 4080); return; }
      onBlock(all.slice(i, end));
      i = end;
      from = end;
    }
    tail = all.slice(Math.max(from, all.length - MARK.length));
  }
  return function (chunk) {
    if (!metaint) return scan(chunk);
    var p = 0;
    while (p < chunk.length) {
      if (need) {
        var n = Math.min(need - got, chunk.length - p);
        buf.set(chunk.subarray(p, p + n), got);
        got += n; p += n;
        if (got === need) { onBlock(buf); need = 0; left = metaint; }
      } else if (left > 0) {
        var s = Math.min(left, chunk.length - p);
        left -= s; p += s;
      } else {
        need = chunk[p++] * 16;
        got = 0;
        if (need) buf = new Uint8Array(need); else left = metaint;
      }
    }
  };
}

/** Ostatni opis utworu z playlisty HLS (np. #EXTINF:10,title="…",artist="…"). */
export function hlsTitle(text) {
  var lines = text.split(/\r?\n/).filter(function (l) { return l.indexOf("#EXTINF") === 0; });
  for (var i = lines.length - 1; i >= 0; i--) {
    var a = /artist="([^"]+)"/i.exec(lines[i]), b = /title="([^"]+)"/i.exec(lines[i]);
    if (b) return cleanTitle((a ? a[1] + " - " : "") + b[1]);
    var rest = lines[i].slice(lines[i].indexOf(",") + 1).trim();
    if (rest.indexOf(" - ") > 0) return cleanTitle(rest);
  }
  return "";
}

function origin(url) {
  var m = /^(https?:\/\/[^/?#]+)([^?#]*)/i.exec(url);
  return m ? { base: m[1], path: m[2] || "/" } : null;
}

/** Tytuł ze strony stanu Icecast/Shoutcast. */
export function statusTitle(json, path) {
  if (json && json.icestats) {
    var src = [].concat(json.icestats.source || []);
    var hit = src.filter(function (s) { return s.listenurl && s.listenurl.replace(/^https?:\/\/[^/]+/, "") === path; })[0] || (src.length === 1 ? src[0] : null);
    if (!hit) return "";
    return cleanTitle((hit.artist ? hit.artist + " - " : "") + (hit.title || hit.yp_currently_playing || ""));
  }
  if (json && json.streams) {
    var st = json.streams.filter(function (s) { return s.streampath === path; })[0] || (json.streams.length === 1 ? json.streams[0] : null);
    return st ? cleanTitle(st.songtitle) : "";
  }
  return json && json.songtitle ? cleanTitle(json.songtitle) : "";
}

/** Zaczyna śledzić opis utworu. onText(tekst) — przy każdej zmianie. Zwraca funkcję zatrzymującą. */
export function watchRds(url, legacy, onText) {
  var stopped = false, timer = null, ctrl = null, last = null;
  function emit(x) {
    if (stopped || x == null || x === last) return;
    last = x;
    onText(x);
  }
  function later(fn, ms) { if (!stopped) timer = setTimeout(fn, ms); }

  function hls(u) {
    if (stopped) return;
    httpText(u, 10000).then(function (text) {
      if (text.indexOf("#EXT-X-STREAM-INF") >= 0) {
        var line = text.split(/\r?\n/).filter(function (l) { return l && l.charAt(0) !== "#"; })[0];
        return line ? hls(new URL(line, u).href) : null;
      }
      emit(hlsTitle(text) || null);
      later(function () { hls(u); }, 12000);
    }).catch(function () { later(function () { hls(u); }, 30000); });
  }

  function status() {
    var o = origin(url);
    if (!o || stopped) return;
    var urls = [o.base + "/status-json.xsl", o.base + "/statistics?json=1", o.base + "/stats?sid=1&json=1"];
    (function next(i) {
      if (stopped) return;
      if (i >= urls.length) return; // stacja nie podaje tytułów
      httpText(urls[i], 8000).then(function (txt) {
        var title = statusTitle(JSON.parse(txt), o.path);
        if (!title) return next(i + 1);
        emit(title);
        later(function () { next(i); }, 20000);
      }).catch(function () { next(i + 1); });
    })(0);
  }

  function icy() {
    if (stopped) return;
    if (!window.fetch || !window.AbortController || !window.ReadableStream || !window.TextDecoder) return status();
    ctrl = new AbortController();
    var found = false, read = 0;
    fetch(url, { headers: { "Icy-MetaData": "1" }, signal: ctrl.signal, cache: "no-store" }).then(function (res) {
      if (!res.ok || !res.body) throw new Error("HTTP " + res.status);
      var feed = icyReader(parseInt(res.headers.get("icy-metaint"), 10) || 0, function (block) {
        var x = parseIcy(decodeBytes(block, legacy));
        if (x === null) return;
        if (x) found = true;
        emit(x);
      });
      var reader = res.body.getReader();
      return (function pump() {
        return reader.read().then(function (r) {
          if (stopped) return;
          if (r.done) { later(icy, 15000); return; }
          read += r.value.length;
          feed(r.value);
          if (!found && read > SCAN_LIMIT) { ctrl.abort(); status(); return; }
          return pump();
        });
      })();
    }).catch(function () {
      if (stopped) return;
      if (found) later(icy, 15000); else status();
    });
  }

  if (/\.m3u8(\?|$)/i.test(url)) hls(url); else icy();
  return function () {
    stopped = true;
    clearTimeout(timer);
    if (ctrl) try { ctrl.abort(); } catch (e) { /* */ }
  };
}
