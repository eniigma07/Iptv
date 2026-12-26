// Odtwarzacz: AVPlay (silnik Samsunga, obsługuje MPEG-TS, HLS, MKV, MP4) albo <video> poza telewizorem.
import { esc, formatTime, formatClock } from "./util.js";
import { nav } from "./nav.js";
import { el, lazyList, img, toast, icon } from "./dom.js";
import { repo } from "./repo.js";
import { qualityTags } from "./items.js";
import { t } from "./i18n.js";
import { watchRds } from "./rds.js";
import { variantNames } from "./quality.js";
import { listEpg } from "./rowepg.js";
import { trackRows, trackLang, readTracks, parseExtra, field, sizeClass, sizeText } from "./tracks.js";

// ---------------- Silniki ----------------

function avplayEngine() {
  var av = window.webapis.avplay;
  var paused = false;
  // Dopóki materiał się nie wczyta, nie wolno pytać AVPlay o czas, ścieżki itp. — potrafi to zawiesić aplikację.
  var ready = false;
  var session = 0; // spóźnione odpowiedzi poprzedniego kanału są ignorowane
  return {
    name: "avplay",
    open: function (url, startMs, video, cb) {
      var my = ++session;
      var mine = function (fn) { return function (a, b) { if (my === session) fn(a, b); }; };
      ready = false;
      try { av.stop(); } catch (e) { /* */ }
      try { av.close(); } catch (e) { /* */ }
      paused = false;
      try {
        av.open(url);
        av.setListener({
          onbufferingstart: mine(function () { cb.onBuffering(true); }),
          onbufferingprogress: function () {},
          onbufferingcomplete: mine(function () { cb.onBuffering(false); }),
          onstreamcompleted: mine(function () { cb.onEnd(); }),
          oncurrentplaytime: function () {},
          onevent: function () {},
          onerror: mine(function (e) { cb.onError(String(e)); }),
          onsubtitlechange: mine(function (dur, text) { if (cb.onSubtitle) cb.onSubtitle(text, Number(dur) || 0); }),
          ondrmevent: function () {},
        });
        if (video) {
          av.setDisplayRect(0, 0, 1920, 1080);
          engine.setAspect(aspect);
        } else {
          try { av.setDisplayRect(0, 0, 1, 1); } catch (e) { /* */ }
        }
        cb.onBuffering(true);
        av.prepareAsync(function () {
          if (my !== session) return;
          function go() {
            if (my !== session) return;
            try { av.play(); } catch (e) { cb.onError(String(e)); return; }
            ready = true;
            cb.onBuffering(false);
            cb.onReady();
          }
          if (startMs > 0) {
            try { av.seekTo(startMs, go, go); } catch (e) { go(); }
          } else {
            go();
          }
        }, function (err) {
          if (my !== session) return;
          cb.onError(String((err && err.name) || err));
        });
      } catch (e) {
        cb.onError(String((e && e.name) || e));
      }
    },
    stop: function () {
      session++;
      ready = false;
      paused = false;
      try { av.stop(); } catch (e) { /* */ }
      try { av.close(); } catch (e) { /* */ }
    },
    isReady: function () { return ready; },
    pause: function () { if (!ready) return; try { av.pause(); paused = true; } catch (e) { /* */ } },
    resume: function () { if (!ready) return; try { av.play(); paused = false; } catch (e) { /* */ } },
    isPaused: function () { return paused; },
    time: function () { if (!ready) return 0; try { return av.getCurrentTime() || 0; } catch (e) { return 0; } },
    duration: function () { if (!ready) return 0; try { return av.getDuration() || 0; } catch (e) { return 0; } },
    seek: function (ms) { if (!ready) return; try { av.seekTo(Math.max(0, ms), function () {}, function () {}); } catch (e) { /* */ } },
    /** Ścieżki dźwięku i napisów: [{type, index, lang}] */
    tracks: function () {
      if (!ready) return [];
      try {
        return av.getTotalTrackInfo().filter(function (x) { return x.type === "AUDIO" || x.type === "TEXT"; }).map(function (x) {
          var e = parseExtra(x.extra_info);
          return { type: x.type, index: Number(x.index), lang: field(e, /lang/i), channels: field(e, /^channels?$/i) };
        });
      } catch (e) { return []; }
    },
    currentTrack: function (type) {
      if (!ready) return null;
      try {
        var c = av.getCurrentStreamInfo().filter(function (x) { return x.type === type; })[0];
        return c ? Number(c.index) : null;
      } catch (e) { return null; }
    },
    /** Prawdziwa rozdzielczość obrazu (niezależnie od nazwy kanału): { w, h } albo null. */
    videoSize: function () {
      if (!ready) return null;
      function of(list) {
        for (var i = 0; i < list.length; i++) {
          if (list[i].type !== "VIDEO") continue;
          var e = parseExtra(list[i].extra_info);
          var s = { w: parseInt(field(e, /^width$/i), 10) || 0, h: parseInt(field(e, /^height$/i), 10) || 0 };
          if (s.h) return s;
        }
        return null;
      }
      try { var now = of(av.getCurrentStreamInfo()); if (now) return now; } catch (e) { /* */ }
      try { return of(av.getTotalTrackInfo()); } catch (e) { return null; }
    },
    selectTrack: function (type, i) { try { av.setSelectTrack(type, i); return true; } catch (e) { return false; } },
    setAspect: function (a) {
      try { av.setDisplayMethod(a === "full" ? "PLAYER_DISPLAY_MODE_FULL_SCREEN" : "PLAYER_DISPLAY_MODE_LETTER_BOX"); } catch (e) { /* */ }
    },
    suspend: function () { try { av.suspend(); } catch (e) { /* */ } },
    restore: function () { try { av.restore(); } catch (e) { /* */ } },
  };
}

function htmlEngine() {
  var v = document.getElementById("html-player");
  var handlers = null;
  function on(name, fn) { v.addEventListener(name, function (e) { if (handlers) fn(e); }); }
  on("waiting", function () { handlers.onBuffering(true); });
  on("playing", function () { handlers.onBuffering(false); });
  on("ended", function () { handlers.onEnd(); });
  on("error", function () { handlers.onError("HTML5_MEDIA_ERROR"); });
  return {
    name: "html5",
    open: function (url, startMs, video, cb) {
      handlers = cb;
      v.className = video ? "on" : "";
      cb.onBuffering(true);
      v.src = url;
      v.onloadedmetadata = function () {
        if (startMs > 0) v.currentTime = startMs / 1000;
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
        cb.onBuffering(false);
        cb.onReady();
        v.onloadedmetadata = null;
      };
    },
    stop: function () {
      handlers = null;
      v.pause();
      v.removeAttribute("src");
      v.load();
      v.className = "";
    },
    pause: function () { v.pause(); },
    resume: function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); },
    isReady: function () { return v.readyState > 0; },
    isPaused: function () { return v.paused; },
    time: function () { return (v.currentTime || 0) * 1000; },
    duration: function () { return isFinite(v.duration) ? v.duration * 1000 : 0; },
    seek: function (ms) { v.currentTime = Math.max(0, ms / 1000); },
    tracks: function () { return []; },
    currentTrack: function () { return null; },
    videoSize: function () { return v.videoHeight ? { w: v.videoWidth, h: v.videoHeight } : null; },
    selectTrack: function () { return false; },
    setAspect: function (a) { v.style.objectFit = a === "full" ? "fill" : "contain"; },
    suspend: function () { v.pause(); },
    restore: function () {},
  };
}

var engine = null;
var aspect = "fit"; // fit | full
function getEngine() {
  if (!engine) engine = window.webapis && window.webapis.avplay ? avplayEngine() : htmlEngine();
  return engine;
}

// ---------------- Odtwarzacz wideo ----------------

var root = null;
var queue = [];
var index = 0;
var item = null;
var active = false;
var mode = "play"; // play | ctrl (przyciski) | list | menu (dźwięk/napisy) | error
var osdTimer = null;
var progressTimer = null;
var tickTimer = null;
var liveRetries = 0;
var retryTimer = null;
var numberBuffer = "";
var numberTimer = null;
var programs = [];
var onExitCb = null;
var seekTarget = null; // przewijanie: pokazujemy cel od razu, skok robimy po chwili bez naciskania
var seekTimer = null;
var seekCount = 0;
var subsOn = false;
var subTimer = null;
var tried = []; // wersje kanału, które już zawiodły
var size = null; // prawdziwa rozdzielczość obrazu { w, h }
var sizeAt = 0;
var fileInfo = null; // ścieżki odczytane z nagłówka pliku filmu
var fileTimer = null;
var menuTracks = null; // otwarte menu ścieżek — do odświeżenia, gdy przyjdą dane z pliku
var subIndex = null;
var movieBack = null; // poprzednia wersja filmu, gdyby nowa nie działała
var stalls = 0;
var started = 0;
var heightTries = 0;
// strażnik obrazu
var altFormat = false; // drugi sposób przesyłania tego samego kanału (HLS zamiast TS albo odwrotnie)
var lastPos = -1;
var stillFor = 0; // ile sekund obraz stoi
var goodFor = 0; // ile sekund gra bez przerwy
var vodRestarts = 0;
var hiddenLive = false;
var openTimer = null;
var lastOpen = 0;

function build() {
  if (root) return;
  root = el(
    '<div id="player" class="hidden">' +
      '<div class="p-subs"></div>' +
      '<div class="p-top"><div class="p-logo"></div><div class="p-info">' +
        '<div class="p-title"><span class="p-name"></span><span class="p-q"></span></div><div class="p-sub"></div><div class="p-now"></div><div class="p-next"></div>' +
      '</div><div class="p-clock"></div></div>' +
      '<div class="p-spinner"></div>' +
      '<div class="p-num"></div>' +
      '<div class="p-error hidden"></div>' +
      '<div class="p-bottom">' +
        '<div class="p-times"><span class="p-cur"></span><span class="p-dur"></span></div>' +
        '<div class="p-bar"><div class="p-track"><div class="p-fill"></div></div><div class="p-knob"></div></div>' +
        '<div class="p-btns"></div></div>' +
      '<div class="p-list hidden"><div class="p-list-title"></div><div class="p-list-items scroll"></div></div>' +
      '<div class="p-menu hidden"></div>' +
    "</div>"
  );
  document.getElementById("app").appendChild(root);
  var bar = q(".p-bar");
  bar.onKey = function (k) {
    if (k === "left") { seekBy(-seekStep()); return true; }
    if (k === "right") { seekBy(seekStep()); return true; }
    if (k === "down") { nav.focus(q(".p-btn.p-first") || q(".p-btn")); return true; }
    return false;
  };
  bar.onEnter = togglePause;
}

function q(sel) { return root.querySelector(sel); }

function isLive() { return item && item.kind === "live"; }

export const Player = {
  isActive: function () { return active; },

  /** Odtwarza element z kolejki (np. listy kanałów lub odcinków). startMs: -1 = wznów, 0 = od początku. */
  play: function (items, i, startMs, onExit) {
    if (!items || !items.length) return;
    Radio.stop();
    build();
    queue = items;
    onExitCb = onExit || null;
    if (!active) {
      active = true;
      document.body.classList.add("playing");
      root.className = "";
      nav.push(root, { onBack: function () { Player.exit(); } });
      progressTimer = setInterval(saveProgress, 10000);
      tickTimer = setInterval(function () { watchdog(); if (root.classList.contains("osd")) updateOsd(); }, 1000);
    }
    openAt(i, startMs === undefined ? -1 : startMs);
  },

  exit: function () {
    if (!active) return;
    commitSeek();
    saveProgress();
    getEngine().stop();
    clearInterval(progressTimer);
    clearInterval(tickTimer);
    clearTimeout(retryTimer);
    clearTimeout(openTimer);
    clearTimeout(fileTimer);
    clearTimeout(osdTimer);
    clearSubtitle();
    active = false;
    leaveMode();
    root.className = "hidden";
    document.body.classList.remove("playing");
    nav.pop();
    repo.emit("progress");
    if (onExitCb) onExitCb();
  },

  /** Zwraca true, jeśli klawisz został obsłużony przez odtwarzacz. */
  handleKey: function (name) {
    if (!active) return false;
    if (mode === "error") { nav.handleKey(name); return true; }
    var live = isLive();
    // klawisze działające tak samo niezależnie od tego, czy widać przyciski lub listę
    switch (name) {
      case "stop": Player.exit(); return true;
      case "chup": zap(-1); return true;
      case "chdown": zap(1); return true;
      case "rw": seekBy(-60000); return true;
      case "ff": seekBy(60000); return true;
      case "red": toggleFav(); return true;
      case "playpause": togglePause(); return true;
      case "play": if (getEngine().isPaused()) togglePause(); return true;
      case "pause": if (!getEngine().isPaused()) togglePause(); return true;
    }
    if (mode === "list" || mode === "menu") { nav.handleKey(name); return true; }
    if (name.charAt(0) === "d" && name.length === 2) {
      if (live) typeNumber(name.charAt(1));
      return true;
    }
    if (name === "chlist") { openList(); return true; }

    if (mode === "ctrl") {
      if (name === "back") {
        if (getEngine().isPaused()) Player.exit();
        else hideOsd();
        return true;
      }
      showOsd();
      var moved = nav.handleKey(name);
      if (!moved && name === "down" && !getEngine().isPaused()) hideOsd();
      return true;
    }

    switch (name) {
      case "back":
        Player.exit();
        return true;
      case "up":
        if (live) zap(-1); else openControls();
        return true;
      case "down":
        if (live) zap(1); else openControls();
        return true;
      case "left":
        if (live) openList(); else seekBy(-seekStep());
        return true;
      case "right":
        if (live) openList(); else seekBy(seekStep());
        return true;
      case "enter":
        if (!live) togglePause();
        else openControls();
        return true;
      default:
        openControls();
        return true;
    }
  },

  onVisibility: function (hidden) {
    if (!active) return;
    // kanał na żywo po powrocie wczytujemy od nowa (wznawianie starego połączenia potrafi zawiesić odtwarzacz)
    if (isLive()) {
      if (hidden) { hiddenLive = true; clearTimeout(retryTimer); clearTimeout(openTimer); getEngine().stop(); }
      else if (hiddenLive) { hiddenLive = false; startEngine(0); }
      return;
    }
    if (hidden) {
      saveProgress();
      getEngine().suspend();
    } else {
      getEngine().restore();
    }
  },
};

/** Zamyka przyciski / listę / menu / błąd i wraca do samego obrazu. */
function leaveMode() {
  if (mode === "play") return;
  if (mode === "list") q(".p-list").className = "p-list hidden";
  if (mode === "menu") { q(".p-menu").className = "p-menu hidden"; menuTracks = null; }
  if (mode === "error") q(".p-error").className = "p-error hidden";
  mode = "play";
  nav.pop();
}

function openAt(i, startMs) {
  saveProgress();
  leaveMode();
  clearTimeout(seekTimer);
  seekTarget = null;
  subsOn = false;
  movieBack = null;
  clearSubtitle();
  index = Math.max(0, Math.min(queue.length - 1, i));
  item = queue[index];
  liveRetries = 0;
  tried = [];
  size = null;
  heightTries = 0;
  altFormat = false;
  vodRestarts = 0;
  if (isLive()) useVariant(repo.variantFor(item));
  clearTimeout(retryTimer);
  repo.addRecent(item);
  var start = 0;
  if (item.kind !== "live") {
    if (startMs >= 0) start = startMs;
    else {
      var p = repo.progressOf(item.key);
      start = p && !p.finished ? p.pos : 0;
    }
  }
  root.classList.remove("paused");
  renderInfo();
  showOsd();
  // szybkie przełączanie kanałów: opis zmienia się od razu, a strumień otwieramy dopiero po zatrzymaniu się
  clearTimeout(openTimer);
  var hurry = Date.now() - lastOpen < 700;
  lastOpen = Date.now();
  if (hurry) {
    getEngine().stop();
    root.classList.add("buffering");
    openTimer = setTimeout(function () { startEngine(start); }, 400);
  } else startEngine(start);
  loadPrograms();
}

/** Podstawia wybraną wersję jakości; reszta (tytuł, miejsce w kolejce) zostaje. */
function useVariant(ch) {
  size = null;
  heightTries = 0;
  altFormat = !!(ch && repo.videoFix[ch.id]);
  stalls = 0;
  if (!ch) return;
  item = Object.assign({}, item, { key: "live:" + ch.id, url: ch.url, epgId: ch.epgId || item.epgId, q: ch.q });
}

/** Zmiana jakości w trakcie oglądania. */
function switchVariant(ch) {
  liveRetries = 0;
  clearTimeout(retryTimer);
  useVariant(ch);
  repo.addRecent(stripItem(item));
  renderInfo();
  showOsd();
  startEngine(0);
}

function startEngine(startMs) {
  var current = item;
  started = Date.now();
  lastPos = -1;
  stillFor = goodFor = 0;
  hiddenLive = false;
  subsOn = false;
  fileInfo = null;
  clearTimeout(fileTimer);
  getEngine().open(altFormat ? altUrl(current.url) || current.url : current.url, startMs, true, {
    onReady: function () { if (item === current) { liveRetries = 0; getEngine().setAspect(aspect); if (mode !== "ctrl") renderButtons(); updateOsd(); fileTimer = setTimeout(function () { readFile(current); }, 2500); } },
    onBuffering: function (b) {
      if (item !== current) return;
      root.classList.toggle("buffering", b);
      if (b && isLive() && Date.now() - started > 15000 && ++stalls === 4 && repo.variants(item).length > 1) toast(t("Kanał się zacina? Naciśnij OK i wybierz niższą jakość."));
    },
    onSubtitle: function (text, ms) { if (item === current && subsOn) showSubtitle(text, ms); },
    onEnd: function () {
      if (item !== current) return;
      if (current.kind === "live") return onFail(t("Transmisja została przerwana."));
      var d = getEngine().duration();
      if (d > 0) repo.saveProgress(current, d, d);
      if (index < queue.length - 1) openAt(index + 1, 0);
      else Player.exit();
    },
    onError: function (code) {
      if (item !== current) return;
      onFail(code);
    },
  });
  // dopiero teraz: wcześniej silnik podałby jeszcze rozdzielczość poprzedniego obrazu
  size = null;
  heightTries = 0;
  if (item === current) updateOsd();
}

function onFail(code) {
  var others = isLive() && repo.settings.groupQuality ? repo.variants(item) : [];
  if (isLive() && liveRetries < (others.length > 1 ? 1 : 3)) {
    liveRetries++;
    root.classList.add("buffering");
    retryTimer = setTimeout(function () { startEngine(0); }, 1500 * liveRetries);
    return;
  }
  if (isLive() && tryAltFormat(false)) return;
  if (nextVariant() || previousMovie()) return;
  showError(describe(code));
}

/** …/123.ts ↔ …/123.m3u8: ten sam kanał, inny sposób przesyłania. */
function altUrl(url) {
  if (/\/live\/.*\.ts(\?|$)/i.test(url)) return url.replace(/\.ts(\?|$)/i, ".m3u8$1");
  if (/\/live\/.*\.m3u8(\?|$)/i.test(url)) return url.replace(/\.m3u8(\?|$)/i, ".ts$1");
  return null;
}

/** Przełącza TS ↔ HLS. Zwraca false, gdy ten kanał już tego próbował albo nie ma drugiego formatu. */
function tryAltFormat(notify) {
  var id = item.key.slice(5);
  if (!altUrl(item.url) || tried.indexOf("f" + id) >= 0) return false;
  tried.push("f" + id);
  altFormat = !altFormat;
  if (notify) toast(t("Obraz stanął — naprawiam…"));
  liveRetries = 0;
  size = null;
  heightTries = 0;
  startEngine(0);
  return true;
}

/**
 * Co sekundę: czy obraz idzie do przodu. Gdy stoi, próbujemy kolejno:
 * drugi format (HLS/TS) → niższa jakość → komunikat. Format, który pomógł, zapamiętujemy dla kanału.
 */
function watchdog() {
  var e = getEngine();
  if (!active || !item || mode === "error" || e.isPaused() && e.isReady() || seekTarget !== null || document.hidden || hiddenLive) { stillFor = 0; return; }
  if (!e.isReady()) {
    // czeka na serwer: nie dłużej niż 20 s (film 40 s)
    if (Date.now() - started > (isLive() ? 20000 : 40000)) onStall();
    return;
  }
  var pos = e.time();
  if (pos !== lastPos) {
    lastPos = pos;
    stillFor = 0;
    if (++goodFor === 20) movieBack = null; // nowa wersja filmu działa
    if (goodFor === 20 && isLive()) {
      tried = [];
      repo.setVideoFix(item.key.slice(5), altFormat);
    }
    return;
  }
  goodFor = 0;
  if (++stillFor >= (isLive() ? 8 : 25)) onStall();
}

function onStall() {
  stillFor = 0;
  if (!isLive()) {
    if (vodRestarts++ < 2) { var at = Math.max(0, lastPos); toast(t("Obraz stanął — naprawiam…")); startEngine(at); }
    else if (previousMovie()) return;
    else { getEngine().stop(); showError(t("Film się nie wczytuje. Spróbuj ponownie za chwilę.")); }
    return;
  }
  if (tryAltFormat(true) || nextVariant()) return;
  getEngine().stop();
  showError(t("Ten kanał teraz nie działa — to problem strumienia u dostawcy."));
}

/** Przycisk „Napraw obraz”: gdy dźwięk leci, a obraz stoi (telewizor tego nie zgłasza). */
function repairNow() {
  if (tryAltFormat(true) || nextVariant()) return;
  tried = [];
  startEngine(0);
}

/** Następna wersja jakości w kolejności: najpierw gorsze, potem lepsze. */
function nextVariant() {
  if (!isLive()) return false;
  var others = repo.settings.groupQuality ? repo.variants(item) : [];
  var id = item.key.slice(5);
  tried.push(id);
  var pos = others.map(function (c) { return c.id; }).indexOf(id);
  var next = others.slice(pos + 1).concat(others.slice(0, Math.max(0, pos))).filter(function (c) { return tried.indexOf(c.id) < 0; })[0];
  if (next && tried.length < 9) {
    toast(t("Ta wersja nie działa. Włączam: {q}", { q: next.q || t("Standard") }));
    switchVariant(next);
    return true;
  }
  return false;
}

function describe(code) {
  var c = String(code || "");
  if (/NETWORK|CONNECTION|TIMEOUT/i.test(c)) return t("Brak połączenia z serwerem albo serwer odrzucił połączenie (np. limit urządzeń).");
  if (/UNSUPPORTED|NOT_SUPPORT|CODEC|FORMAT/i.test(c)) return t("Telewizor nie obsługuje formatu tego materiału.");
  if (/HTML5_MEDIA_ERROR/.test(c)) return t("Nie udało się odtworzyć tego materiału.");
  return t("Nie udało się odtworzyć ({code}).", { code: c || t("nieznany błąd") });
}

function showError(text) {
  leaveMode();
  var box = q(".p-error");
  box.innerHTML = '<div class="p-error-text">' + esc(text) + '</div><div class="row-btns">' +
    '<div class="btn f" data-a="retry">' + esc(t("Spróbuj ponownie")) + "</div>" +
    (queue.length > 1 ? '<div class="btn f" data-a="next">' + esc(isLive() ? t("Następny kanał") : t("Następny")) + "</div>" : "") +
    '<div class="btn f" data-a="exit">' + esc(t("Wyjdź")) + "</div></div>";
  box.className = "p-error";
  root.classList.remove("buffering");
  box.querySelectorAll(".btn").forEach(function (b) {
    b.onEnter = function () {
      var a = b.getAttribute("data-a");
      if (a === "retry") openAt(index, -1);
      else if (a === "next") openAt((index + 1) % queue.length, 0);
      else Player.exit();
    };
  });
  mode = "error";
  nav.push(box, { onBack: function () { Player.exit(); } });
  nav.focusFirst(box);
  showOsd(true);
}

function zap(dir) {
  if (queue.length < 2) return;
  var n = (index + dir + queue.length) % queue.length;
  openAt(n, isLive() ? -1 : 0);
}

// ---------------- Przewijanie ----------------

/** Im dłużej trzymana strzałka, tym większy krok: 10 s → 30 s → 1 min. */
function seekStep() {
  return seekCount > 20 ? 60000 : seekCount > 8 ? 30000 : 10000;
}

function seekBy(ms) {
  if (isLive()) return;
  var e = getEngine();
  var d = e.duration();
  if (!(d > 0)) return; // materiał jeszcze się nie wczytał
  var from = seekTarget !== null ? seekTarget : e.time();
  seekTarget = Math.max(0, Math.min(Math.max(0, d - 3000), from + ms));
  seekCount++;
  clearTimeout(seekTimer);
  seekTimer = setTimeout(commitSeek, 500);
  showOsd();
}

function commitSeek() {
  clearTimeout(seekTimer);
  seekCount = 0;
  if (seekTarget === null) return;
  var target = seekTarget;
  clearSubtitle();
  getEngine().seek(target);
  // chwila na wykonanie skoku, żeby pasek nie cofał się na moment do starego miejsca
  seekTimer = setTimeout(function () { seekTarget = null; }, 700);
}

function togglePause() {
  var e = getEngine();
  if (e.isPaused()) e.resume();
  else e.pause();
  root.classList.toggle("paused", e.isPaused());
  var b = q('.p-btn[data-a="pause"]');
  if (b) setButton(b, e.isPaused() ? "play" : "pause", e.isPaused() ? t("Odtwórz") : t("Pauza"));
  if (e.isPaused() && mode === "play") openControls();
  else showOsd();
}

// ---------------- Ulubione ----------------

/** Odcinek zapisujemy w ulubionych jako cały serial. */
function favItem() {
  if (item.fav) return item.fav; // film w innej jakości to wciąż ten sam ulubiony
  if (item.kind === "episode" && item.parentId) {
    var s = repo.findSeries(item.parentId);
    return { key: "series:" + item.parentId, kind: "series", title: item.title, url: "", image: s ? s.poster : item.image };
  }
  return stripItem(item);
}

function toggleFav() {
  var f = favItem();
  var added = repo.toggleFavorite(f);
  var b = q('.p-btn[data-a="fav"]');
  if (b) b.classList.toggle("on", added);
  toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
}

function stripItem(it) {
  return { key: it.key, kind: it.kind, title: it.title, url: it.url, image: it.image, subtitle: it.subtitle, parentId: it.parentId };
}

function typeNumber(digit) {
  numberBuffer = (numberBuffer + digit).slice(-4);
  var box = q(".p-num");
  box.textContent = numberBuffer;
  box.className = "p-num show";
  clearTimeout(numberTimer);
  numberTimer = setTimeout(function () {
    var n = parseInt(numberBuffer, 10);
    numberBuffer = "";
    box.className = "p-num";
    if (!active) return;
    if (n >= 1 && n <= queue.length) openAt(n - 1, -1);
    else toast(t("Brak kanału o numerze {n}", { n: n }));
  }, 1800);
}

// ---------------- Przyciski ----------------

function setButton(b, ic, label) {
  b.innerHTML = '<div class="p-ic">' + icon(ic) + "</div><span>" + esc(label) + "</span>";
}

function renderButtons() {
  var box = q(".p-btns");
  box.innerHTML = "";
  function add(id, ic, label, fn, cls) {
    var b = el('<div class="p-btn f' + (cls ? " " + cls : "") + '" data-a="' + id + '"></div>');
    setButton(b, ic, label);
    b.onEnter = fn;
    box.appendChild(b);
  }
  var live = isLive(), many = queue.length > 1, paused = getEngine().isPaused();
  if (live) {
    if (many) {
      add("list", "list", t("Kanały"), openList, "p-first");
      add("prev", "prev", t("Poprzedni kanał"), function () { zap(-1); });
      add("next", "next", t("Następny kanał"), function () { zap(1); });
    }
  } else {
    if (many) add("prev", "prev", t("Poprzedni"), function () { if (index > 0) zap(-1); else openAt(0, 0); });
    add("rw", "back10", t("Cofnij 10 s"), function () { seekBy(-10000); });
    add("pause", paused ? "play" : "pause", paused ? t("Odtwórz") : t("Pauza"), togglePause, "p-first");
    add("ff", "fwd10", t("Dalej 10 s"), function () { seekBy(10000); });
    if (many) {
      add("next", "next", t("Następny"), function () { if (index < queue.length - 1) zap(1); });
      add("list", "list", t("Odcinki"), openList);
    }
    add("restart", "restart", t("Od początku"), function () { seekTarget = 0; commitSeek(); updateOsd(); });
  }
  if (live) add("repair", "restart", t("Napraw obraz"), repairNow);
  if (live && repo.variants(item).length > 1) add("quality", "quality", t("Jakość"), openQuality);
  var tr = getEngine().tracks();
  if (tr.filter(function (x) { return x.type === "AUDIO"; }).length > (live ? 1 : 0)) add("audio", "audio", t("Dźwięk"), function () { openTracks("AUDIO"); });
  if (tr.some(function (x) { return x.type === "TEXT"; })) add("subs", "subs", t("Napisy"), function () { openTracks("TEXT"); });
  if (item.kind === "movie") add("quality", "quality", t("Jakość"), openMovieQuality);
  add("aspect", "aspect", aspect === "full" ? t("Cały ekran") : t("Dopasowany"), function () {
    aspect = aspect === "full" ? "fit" : "full";
    getEngine().setAspect(aspect);
    setButton(q('.p-btn[data-a="aspect"]'), "aspect", aspect === "full" ? t("Cały ekran") : t("Dopasowany"));
  });
  add("fav", "star", t("Ulubione"), toggleFav, repo.isFavorite(favItem().key) ? "on" : "");
}

function openControls(focusId) {
  if (mode !== "play") return;
  renderButtons();
  mode = "ctrl";
  q(".p-bar").classList.toggle("f", !isLive());
  nav.push(q(".p-bottom"), {});
  showOsd();
  nav.focus((focusId && q('.p-btn[data-a="' + focusId + '"]')) || q(".p-btn.p-first") || q(".p-btn"));
}

// ---------------- Dźwięk i napisy ----------------

/**
 * Menu z przewijaną listą i suwakiem. rows: [{ name, note, on, fn }]; back: przycisk, na który wracamy; text: dopisek pod listą.
 */
function openMenu(title, rows, back, text) {
  leaveMode();
  mode = "menu";
  var box = q(".p-menu");
  box.className = "p-menu" + (rows.length > 7 ? " p-long" : "");
  box.innerHTML = "<h3>" + esc(title) + '<small></small></h3><div class="p-optbox"><div class="p-opts scroll"></div><div class="p-sb"><div></div></div></div>' +
    (text ? '<div class="p-note">' + esc(text) + "</div>" : "");
  var opts = box.querySelector(".p-opts");
  var thumb = box.querySelector(".p-sb div");
  var chosen = null;
  rows.forEach(function (r, i) {
    var n = el('<div class="p-opt f' + (r.on ? " sel" : "") + '"><span class="dot"></span><span class="name">' + esc(r.name) + "</span>" + (r.note ? "<small>" + esc(r.note) + "</small>" : "") + "</div>");
    n.onEnter = r.fn;
    n.onFocus = function () {
      if (rows.length <= 7) return;
      box.querySelector("h3 small").textContent = i + 1 + " / " + rows.length;
      var h = opts.clientHeight, all = opts.scrollHeight;
      thumb.style.height = Math.max(40, h * h / all) + "px";
      thumb.style.top = (h - Math.max(40, h * h / all)) * (all > h ? opts.scrollTop / (all - h) : 0) + "px";
    };
    if (r.on) chosen = n;
    opts.appendChild(n);
  });
  nav.push(box, { onBack: function () { leaveMode(); openControls(back); } });
  nav.focus(chosen || box.querySelector(".f"));
  showOsd(true);
}

function openTracks(type) {
  var e = getEngine();
  var back = type === "TEXT" ? "subs" : "audio";
  var list = e.tracks().filter(function (x) { return x.type === type; });
  var cur = type === "TEXT" ? (subsOn ? subIndex : null) : e.currentTrack(type);
  function close() { leaveMode(); openControls(back); }
  var rows = trackRows(type, list, fileInfo).map(function (o) {
    return { name: o.name, note: o.note, on: o.index === cur, fn: function () {
      if (type === "TEXT") { subsOn = true; subIndex = o.index; }
      if (!e.selectTrack(type, o.index)) toast(t("Telewizor nie pozwolił zmienić tej ścieżki."));
      close();
    } };
  });
  if (type === "TEXT") rows.unshift({ name: t("Wyłączone"), on: cur === null, fn: function () { subsOn = false; clearSubtitle(); close(); } });
  openMenu(type === "TEXT" ? t("Napisy") : t("Dźwięk"), rows, back);
  menuTracks = type;
}

/**
 * Gdy telewizor nie podał języka ścieżek albo rozdzielczości, czytamy je z początku pliku.
 * To na chwilę drugie połączenie z serwerem, więc nie przy koncie z jednym połączeniem.
 */
function readFile(it) {
  if (!active || item !== it || isLive() || /\.(m3u8|ts)(\?|$)/i.test(it.url)) return;
  var max = repo.account ? parseInt(repo.account.maxConnections, 10) : 0;
  if (repo.api() && max === 1) return;
  var tr = getEngine().tracks();
  if (getEngine().videoSize() && tr.every(function (x) { return trackLang(x.lang); })) return;
  readTracks(it.url).then(function (info) {
    if (item !== it) return;
    fileInfo = info;
    if (!size && info.video) { size = info.video; updateOsd(); }
    if (mode === "menu" && menuTracks) {
      // odśwież nazwy, zostając na tej samej pozycji
      var list = Array.prototype.slice.call(q(".p-opts").children), at = list.indexOf(nav.current());
      openTracks(menuTracks);
      if (at >= 0) nav.focus(q(".p-opts").children[at]);
    }
  }, function () { /* serwer nie podaje kawałków pliku albo inny format */ });
}

/** Menu jakości: wszystkie wersje kanału z playlisty; „Automatycznie” = według Ustawień. */
function openQuality() {
  var list = repo.variants(item);
  var names = variantNames(list, t("Standard"));
  var manual = repo.quality[list[0].gk];
  var curId = item.key.slice(5);
  function choose(ch, remember) {
    repo.rememberVariant(list[0].gk, remember ? ch.id : null);
    leaveMode();
    tried = [];
    if (ch.id !== curId) switchVariant(ch); else showOsd();
  }
  openMenu(t("Jakość"), [{ name: t("Automatycznie"), on: !manual, fn: function () {
    repo.rememberVariant(list[0].gk, null);
    choose(repo.variantFor(queue[index]) || list[0], false);
  } }].concat(list.map(function (c, i) {
    return { name: names[i], note: c.id === curId ? nowNote() : "", on: manual === c.id, fn: function () { choose(c, true); } };
  })), "quality");
}

function nowNote() { return [t("teraz"), sizeText(size)].filter(Boolean).join(" · "); }

/** Jakość filmu: wersje, które dostawca dodał jako osobne pozycje (np. „Film 4K” i „Film”). */
function openMovieQuality() {
  var cur = item, id = item.key.slice(6);
  var list = repo.movieVersions(id);
  var names = variantNames(list, t("Standard"));
  var sizes = {};
  function show() {
    openMenu(t("Jakość"), (list.length ? list : [{ id: id }]).map(function (v, i) {
      var on = v.id === id;
      return { name: list.length > 1 || v.q ? names[i] : sizeClass(size) || t("Standard"), note: on ? nowNote() : sizeText(sizes[v.id]), on: on, fn: function () {
        leaveMode();
        if (on) { showOsd(); return; }
        repo.rememberVariant(v.gk, v.id);
        switchMovie(v);
      } };
    }), "quality", list.length > 1 ? "" : t("Dostawca ma ten film tylko w tej wersji."));
  }
  show();
  // rozdzielczość pozostałych wersji, jeśli dostawca ją podaje
  list.slice(0, 8).forEach(function (v) {
    if (v.id === id) return;
    repo.movieDetail(v.movie).then(function (d) {
      if (!d.size || item !== cur || mode !== "menu" || q(".p-menu h3").firstChild.textContent !== t("Jakość")) return;
      sizes[v.id] = d.size;
      var row = q(".p-opts").children[list.indexOf(v)];
      if (row && !row.querySelector("small")) row.appendChild(el("<small>" + esc(sizeText(d.size)) + "</small>"));
    });
  });
}

/** Ten sam film w innej jakości, od tego samego miejsca. */
function switchMovie(v) {
  var pos = seekTarget !== null ? seekTarget : getEngine().time();
  clearTimeout(seekTimer);
  seekTarget = null;
  movieBack = { item: item, pos: pos };
  playMovie(Object.assign({}, item, { key: "movie:" + v.id, url: v.movie.url, title: v.movie.name, q: v.q, fav: item.fav || stripItem(item) }), pos);
}

function playMovie(it, pos) {
  repo.dropProgress(item.key);
  item = queue[index] = it;
  size = null;
  heightTries = 0;
  vodRestarts = 0;
  root.classList.remove("paused");
  clearSubtitle();
  renderInfo();
  showOsd();
  startEngine(pos);
}

/** Nowa wersja filmu nie działa → wracamy do poprzedniej. */
function previousMovie() {
  if (!movieBack) return false;
  var b = movieBack;
  movieBack = null;
  var v = repo.movieVersionFor(b.item.key.slice(6));
  if (v) repo.rememberVariant(v.gk, b.item.key.slice(6));
  toast(t("Ta wersja nie działa. Włączam: {q}", { q: b.item.q || t("Standard") }));
  playMovie(b.item, b.pos);
  return true;
}

function showSubtitle(text, ms) {
  var s = String(text || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").replace(/\{\\[^}]*\}/g, "").trim();
  var box = q(".p-subs");
  clearTimeout(subTimer);
  box.innerHTML = s ? "<span>" + esc(s).replace(/\n/g, "<br>") + "</span>" : "";
  if (s) subTimer = setTimeout(clearSubtitle, ms > 0 ? ms : 6000);
}

function clearSubtitle() {
  clearTimeout(subTimer);
  if (root) q(".p-subs").innerHTML = "";
}

// ---------------- Lista kanałów / odcinków ----------------

function openList() {
  if (queue.length < 2) { showOsd(); return; }
  leaveMode();
  mode = "list";
  var box = q(".p-list");
  box.className = "p-list";
  q(".p-list-title").textContent = isLive() ? t("Kanały") : t("Odcinki");
  var list = q(".p-list-items");
  var ll = lazyList(list, queue, function (it, i) {
    var name = isLive() ? it.title : it.subtitle || it.title;
    var tags = isLive() ? qualityTags(it) : "";
    var n = el('<div class="p-list-row f"><span class="num">' + (i + 1) + "</span>" + img(it.image, it.title, "logo-s") +
      '<div class="name"><span>' + esc(name) + "</span>" + (isLive() ? '<div class="row-epg"></div>' : "") + "</div>" + tags + "</div>");
    if (i === index) n.classList.add("current");
    n.onEnter = function () { closeList(); openAt(i, -1); };
    return n;
  }, 80);
  if (isLive()) listEpg(list, queue);
  nav.push(box, { onBack: closeList });
  var cur = ll.nodeAt(index);
  if (cur) nav.focus(cur);
  root.classList.remove("osd");
}

function closeList() {
  if (mode === "list") leaveMode();
}

// ---------------- Informacje na ekranie ----------------

function showOsd(sticky) {
  root.classList.add("osd");
  clearTimeout(osdTimer);
  if (!sticky) osdTimer = setTimeout(hideOsd, mode === "ctrl" ? 7000 : 5000);
  updateOsd();
}

function hideOsd() {
  if (!active || getEngine().isPaused() || mode === "error" || mode === "menu") return;
  if (mode === "ctrl") leaveMode();
  root.classList.remove("osd");
}

function renderInfo() {
  q(".p-name").textContent = (isLive() ? index + 1 + ". " : "") + item.title;
  q(".p-sub").textContent = !isLive() && item.subtitle ? item.subtitle : "";
  q(".p-logo").innerHTML = isLive() ? img(item.image, item.title, "logo-m") : "";
  q(".p-now").textContent = "";
  q(".p-next").textContent = "";
  root.classList.toggle("live", isLive());
  renderButtons();
}

function loadPrograms() {
  programs = [];
  var cur = item;
  if (!isLive()) return;
  repo.programs(cur).then(function (list) {
    if (item !== cur) return;
    programs = list;
    updateOsd();
  });
}

function updateOsd() {
  if (!active || !item) return;
  q(".p-clock").textContent = formatTime(Date.now());
  var frac = 0, left = "", right = "", bar = true;
  if (isLive()) {
    var now = Date.now();
    var cur = programs.filter(function (p) { return p.start <= now && p.end > now; })[0];
    var next = programs.filter(function (p) { return p.start > now; })[0];
    q(".p-now").textContent = cur ? cur.title : "";
    q(".p-next").textContent = next ? t("Następnie") + " " + formatTime(next.start) + "  " + next.title : "";
    bar = !!cur;
    if (cur) {
      frac = (now - cur.start) / (cur.end - cur.start);
      left = formatTime(cur.start);
      right = formatTime(cur.end);
    }
  } else {
    var e = getEngine();
    var tm = seekTarget !== null ? seekTarget : e.time();
    var d = e.duration();
    frac = d > 0 ? tm / d : 0;
    left = formatClock(tm);
    right = d > 0 ? t("Pozostało {time}", { time: formatClock(Math.max(0, d - tm)) }) : "";
  }
  var pct = Math.max(0, Math.min(100, frac * 100)) + "%";
  q(".p-fill").style.width = pct;
  q(".p-knob").style.left = pct;
  q(".p-cur").textContent = left;
  q(".p-dur").textContent = right;
  root.classList.toggle("nobar", !bar);
  // na żywo rozdzielczość potrafi się zmienić w trakcie, więc co kilka sekund pytamy ponownie
  if (getEngine().isReady() && (size ? isLive() && Date.now() - sizeAt > 5000 : heightTries < 10)) {
    heightTries++;
    sizeAt = Date.now();
    size = getEngine().videoSize() || size;
  }
  var tag = [isLive() && item.q || sizeClass(size), sizeText(size)].filter(Boolean).join(" · ");
  q(".p-q").textContent = tag;
  q(".p-q").classList.toggle("on", !!tag);
}

function saveProgress() {
  if (!active || !item || item.kind === "live") return;
  var e = getEngine();
  var d = e.duration();
  if (d > 0) repo.saveProgress(stripItem(item), seekTarget !== null ? seekTarget : e.time(), d);
}

// ---------------- Radio w tle ----------------

var radioItem = null;
var radioState = null; // buffering | playing | paused | error
var radioListeners = [];
var radioText = ""; // RDS: wykonawca – tytuł
var stopRds = null;

export const Radio = {
  current: function () { return radioItem ? { item: radioItem, state: radioState, text: radioText } : null; },
  onChange: function (fn) { radioListeners.push(fn); },
  play: function (it) {
    if (active) return;
    radioItem = it;
    setRadio("buffering");
    repo.addRecent(it);
    startRds();
    getEngine().open(it.url, 0, false, {
      onReady: function () { if (radioItem === it) setRadio("playing"); },
      onBuffering: function (b) { if (radioItem === it && radioState !== "paused") setRadio(b ? "buffering" : "playing"); },
      onEnd: function () { if (radioItem === it) setRadio("error"); },
      onError: function () { if (radioItem === it) setRadio("error"); },
    });
  },
  toggle: function () {
    if (!radioItem) return;
    if (radioState === "paused") { getEngine().resume(); startRds(); setRadio("playing"); }
    else if (radioState === "error") Radio.play(radioItem);
    else { getEngine().pause(); endRds(); setRadio("paused"); }
  },
  stop: function () {
    if (!radioItem) return;
    radioItem = null;
    endRds();
    getEngine().stop();
    setRadio(null);
  },
};

function endRds() {
  if (stopRds) stopRds();
  stopRds = null;
  radioText = "";
}

function startRds() {
  endRds();
  var it = radioItem;
  // stacja z konta Xtream: drugie połączenie mogłoby przekroczyć limit urządzeń
  if (it.key.indexOf("radio:pl-") === 0 && repo.api()) return;
  var arabic = /^(OM|EG|AE|SA|QA|KW|BH|JO|LB|IQ|MA|DZ|TN)$/.test(it.country || "");
  stopRds = watchRds(it.url, arabic ? "windows-1256" : "windows-1250", function (text) {
    if (radioItem !== it) return;
    radioText = text === it.title ? "" : text;
    setRadio(radioState);
  });
}

function setRadio(s) {
  radioState = s;
  radioListeners.forEach(function (fn) { fn(Radio.current()); });
}
