// Logowanie telefonem (kod QR).
//
// Aplikacja na Samsungu nie może przyjmować połączeń z sieci, więc kierunek jest odwrócony:
//  1. telewizor pokazuje kod QR (mojatv://samsung?ip=<IP telewizora>&pin=<PIN>),
//  2. telefon (MojaTV → Ustawienia → Wyślij profil na telewizor) skanuje kod
//     i na chwilę udostępnia profil na porcie PAIR_PORT — tylko temu telewizorowi i tylko z dobrym PIN-em,
//  3. telewizor przeszukuje swoją sieć domową (adresy x.x.x.1–254), znajduje telefon i pobiera profil,
//  4. po zalogowaniu telewizor zgłasza wynik telefonowi.
// Dane logowania nie wychodzą poza sieć domową.
import qrcode from "qrcode-generator";
import { store } from "./util.js";

/** Ten sam port w aplikacji na telefonie (SamsungShare.PORT). */
export var PAIR_PORT = 47830;

var PROBE_TIMEOUT = 1500;
var PARALLEL = 32;
// Gdy nie znamy adresu telewizora — najczęstsze sieci domowe.
var COMMON_SUBNETS = ["192.168.1", "192.168.0", "192.168.8", "192.168.2", "192.168.100", "10.0.0", "192.168.178", "10.0.1"];

/** Adres IP telewizora w sieci domowej albo null. */
export function tvIp() {
  try {
    var n = window.webapis && window.webapis.network;
    var ip = n && n.getIp && n.getIp();
    if (ip && /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip !== "0.0.0.0") return ip;
  } catch (e) { /* brak uprawnienia albo poza telewizorem */ }
  return null;
}

function newPin() {
  var n = 0;
  try {
    var a = new Uint32Array(1);
    window.crypto.getRandomValues(a);
    n = a[0];
  } catch (e) {
    n = Math.floor(Math.random() * 4294967295);
  }
  return String(1000 + (n % 9000));
}

/** Lista adresów do sprawdzenia: ostatni znany telefon na początku, router na końcu. */
function candidates(ip) {
  if (window.MOJATV_PAIR_HOSTS) return window.MOJATV_PAIR_HOSTS.slice(); // testy w przeglądarce
  var subnets = ip ? [ip.slice(0, ip.lastIndexOf("."))] : COMMON_SUBNETS;
  var last = store.get("pairPhoneIp", null);
  var list = [];
  subnets.forEach(function (net) {
    for (var i = 2; i <= 254; i++) list.push(net + "." + i);
    list.push(net + ".1");
  });
  list = list.filter(function (h) { return h !== ip && h !== last; });
  if (last && (!ip || last.slice(0, last.lastIndexOf(".")) === ip.slice(0, ip.lastIndexOf(".")))) list.unshift(last);
  return list;
}

/** Rysuje kod QR na płótnie (moduły czarne na białym, z marginesem). */
export function drawQr(canvas, text) {
  var qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  var count = qr.getModuleCount();
  var quiet = 3;
  var size = canvas.width;
  var cell = Math.floor(size / (count + quiet * 2));
  var offset = Math.floor((size - cell * count) / 2);
  var ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#000";
  for (var r = 0; r < count; r++) {
    for (var c = 0; c < count; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
    }
  }
}

/**
 * Rozpoczyna szukanie telefonu.
 *   opts.onProfile(profile, phoneIp) — telefon udostępnił profil (szukanie się zatrzymuje)
 *   opts.onSweep(count)              — zakończono kolejne przejście po sieci
 * Zwraca { pin, ip, link, stop(), report(ok, message) }.
 */
export function startPairing(opts) {
  var pin = newPin();
  var ip = tvIp();
  var stopped = false;
  var pending = [];
  var phoneIp = null;
  var sweeps = 0;
  var timer = null;

  function probe(host) {
    return new Promise(function (resolve) {
      if (stopped) { resolve(null); return; }
      var xhr = new XMLHttpRequest();
      pending.push(xhr);
      function done(v) {
        var i = pending.indexOf(xhr);
        if (i >= 0) pending.splice(i, 1);
        resolve(v);
      }
      try {
        xhr.open("GET", "http://" + host + ":" + PAIR_PORT + "/mojatv/samsung?pin=" + pin + (ip ? "&tv=" + ip : ""), true);
        xhr.timeout = PROBE_TIMEOUT;
        xhr.onload = function () {
          if (xhr.status !== 200) { done(null); return; }
          try {
            var o = JSON.parse(xhr.responseText);
            done(o && o.ok && o.profile ? o.profile : null);
          } catch (e) { done(null); }
        };
        xhr.onerror = function () { done(null); };
        xhr.ontimeout = function () { done(null); };
        xhr.onabort = function () { done(null); };
        xhr.send();
      } catch (e) { done(null); }
    });
  }

  function sweep() {
    if (stopped) return;
    var queue = candidates(ip);
    var running = 0;
    function next() {
      if (stopped) return;
      if (!queue.length) {
        if (running === 0) {
          sweeps++;
          if (opts.onSweep) opts.onSweep(sweeps);
          timer = setTimeout(sweep, 1500);
        }
        return;
      }
      var host = queue.shift();
      running++;
      probe(host).then(function (profile) {
        running--;
        if (stopped) return;
        if (profile) {
          phoneIp = host;
          store.set("pairPhoneIp", host);
          finish();
          opts.onProfile(profile, host);
          return;
        }
        next();
      });
    }
    for (var i = 0; i < PARALLEL; i++) next();
  }

  function finish() {
    stopped = true;
    clearTimeout(timer);
    pending.slice().forEach(function (x) { try { x.abort(); } catch (e) { /* */ } });
    pending = [];
  }

  sweep();

  return {
    pin: pin,
    ip: ip,
    link: "mojatv://samsung?" + (ip ? "ip=" + ip + "&" : "") + "pin=" + pin,
    stop: finish,
    /** Wynik logowania dla telefonu (pokazuje „Gotowe” albo błąd). */
    report: function (ok, message) {
      if (!phoneIp) return;
      try {
        var xhr = new XMLHttpRequest();
        xhr.open("GET", "http://" + phoneIp + ":" + PAIR_PORT + "/mojatv/result?pin=" + pin + "&ok=" + (ok ? 1 : 0) +
          "&msg=" + encodeURIComponent(message || ""), true);
        xhr.timeout = 5000;
        xhr.send();
      } catch (e) { /* telefon mógł już zamknąć ekran */ }
    },
  };
}

/** Profil z telefonu → dane logowania aplikacji na telewizorze. */
export function profileToSource(p) {
  if (String(p.type).toLowerCase() === "m3u") {
    var m = { type: "m3u", m3uUrl: String(p.m3uUrl || "").trim() };
    if (p.epgUrl) m.epgUrl = String(p.epgUrl).trim();
    return m;
  }
  var x = { type: "xtream", server: String(p.server || "").trim(), username: String(p.username || "").trim(), password: String(p.password || "") };
  if (p.epgUrl) x.epgUrl = String(p.epgUrl).trim();
  return x;
}
