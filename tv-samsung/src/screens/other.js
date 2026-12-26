// Start, Radio, Szukaj, Ustawienia, wybór kategorii Show, logowanie.
import { esc, formatDuration, debounce, formatRating } from "../util.js";
import { el, img, lazyList, toast, icon, confirmDialog } from "../dom.js";
import { nav } from "../nav.js";
import { repo } from "../repo.js";
import { Player, Radio } from "../player.js";
import { RadioBrowser, credentialsFromUrl } from "../api.js";
import { liveItem, liveItems, freshLive, qualityTags, radioItem, catalogGate } from "../items.js";
import { categoryColumn } from "./live.js";
import { openLanguages, filterLabel } from "./langs.js";
import { requestEpg } from "../rowepg.js";
import { startPairing, drawQr, profileToSource } from "../pairing.js";
import { openMovie, openSeries } from "./vod.js";
import { t, LANG, NEXT, profileName } from "../i18n.js";
import { activeProfile as activeProfileObj, APP_LANGS, activePlaylist, playlists, playlistName } from "../profiles.js";

// ---------------- Start ----------------

function rowSection(title, items, render) {
  if (!items.length) return null;
  var s = el('<div class="section"><h2>' + esc(title) + '</h2><div class="hrow hscroll"><div class="hrow-inner"></div></div></div>');
  var inner = s.querySelector(".hrow-inner");
  items.forEach(function (it, i) { inner.appendChild(render(it, i)); });
  return s;
}

function wideCard(title, sub, image, fit, progress) {
  return el(
    '<div class="wcard f' + (fit ? " fit" : "") + '">' + img(image, title, "wimg") +
    (progress != null ? '<div class="pbar"><div style="width:' + Math.round(progress * 100) + '%"></div></div>' : "") +
    '<div class="wtitle">' + esc(title) + "</div>" + (sub ? '<div class="wsub">' + esc(sub) + "</div>" : "") + "</div>"
  );
}

function openFavoriteVod(f, rerender) {
  var id = f.key.slice(f.key.indexOf(":") + 1);
  if (f.kind === "movie") {
    var m = repo.findMovie(id);
    if (m) openMovie(m, rerender); else toast(t("Tej pozycji nie ma już w playliście"));
  } else {
    var s = repo.findSeries(id);
    if (s) openSeries(s, rerender); else toast(t("Tej pozycji nie ma już w playliście"));
  }
}

export function renderHome(main, goTo) {
  main.innerHTML = "";
  var wrap = el('<div class="home scroll"></div>');
  main.appendChild(wrap);
  var rerender = function () { renderHome(main, goTo); };

  var cont = Object.keys(repo.progress).map(function (k) { return repo.progressOf(k); })
    .filter(function (p) { return !p.finished && p.pos > 30000; })
    .sort(function (a, b) { return b.at - a.at; }).slice(0, 20);
  var favLive = repo.favorites.filter(function (f) { return f.kind === "live"; }).map(freshLive);
  var favVod = repo.favorites.filter(function (f) { return f.kind === "movie" || f.kind === "series"; });
  var favRadio = repo.favorites.filter(function (f) { return f.kind === "radio"; });
  var recent = repo.recent.map(function (r) { return r.kind === "live" ? freshLive(r) : r; });

  var sections = [
    rowSection(t("Kontynuuj oglądanie"), cont, function (p) {
      var n = wideCard(p.item.title, p.item.subtitle || t("Pozostało {time}", { time: formatDuration(p.dur - p.pos) }), p.item.image, false, p.fraction);
      n.onEnter = function () { Player.play([p.item], 0, -1, rerender); };
      return n;
    }),
    rowSection(t("Ulubione kanały"), favLive, function (f, i) {
      var n = wideCard(f.title, " ", f.image, true);
      requestEpg(n.querySelector(".wsub"), f);
      n.onEnter = function () { Player.play(favLive, i, -1); };
      return n;
    }),
    rowSection(t("Ostatnio oglądane"), recent, function (f, i) {
      var n = wideCard(f.title, f.kind === "radio" ? t("Radio") : " ", f.image, true);
      requestEpg(n.querySelector(".wsub"), f);
      n.onEnter = function () {
        if (f.kind === "radio") Radio.play(f);
        else Player.play(recent.filter(function (r) { return r.kind === "live"; }), recent.filter(function (r) { return r.kind === "live"; }).indexOf(f), -1);
      };
      return n;
    }),
    rowSection(t("Ulubione filmy i seriale"), favVod, function (f) {
      var n = el('<div class="card f">' + img(f.image, f.title, "poster") + '<div class="card-title">' + esc(f.title) + "</div></div>");
      n.onEnter = function () { openFavoriteVod(f, rerender); };
      return n;
    }),
    rowSection(t("Ulubione stacje radiowe"), favRadio, function (f) {
      var n = wideCard(f.title, f.subtitle, f.image, true);
      n.onEnter = function () { Radio.play(f); };
      return n;
    }),
  ].filter(Boolean);

  if (!sections.length) {
    var hello = el(
      '<div class="center-msg"><h1>' + esc(t("Witaj w MojaTV")) + "</h1><p>" + esc(t("Tu pojawią się ulubione kanały, ostatnio oglądane i „kontynuuj oglądanie”.")) + "<br>" +
      esc(t("Czerwony przycisk na pilocie dodaje do ulubionych.")) + "</p>" +
      '<div class="row-btns"><div class="btn f" data-t="live">' + esc(t("Telewizja")) + '</div><div class="btn f" data-t="movies">' + esc(t("Filmy")) +
      '</div><div class="btn f" data-t="series">' + esc(t("Seriale")) + "</div></div></div>"
    );
    hello.querySelectorAll(".btn").forEach(function (b) { b.onEnter = function () { goTo(b.getAttribute("data-t"), true); }; });
    wrap.appendChild(hello);
    if (repo.source && !repo.catalog && !repo.loading) repo.load();
    return;
  }
  sections.forEach(function (s) { wrap.appendChild(s); });
  if (repo.source && !repo.catalog && !repo.loading) repo.load();
}

// ---------------- Radio ----------------

var COUNTRIES = [["PL", "Polska"], ["OM", "Oman"], ["EG", "Egipt"], ["AE", "ZEA"], ["GB", "Wlk. Brytania"], ["US", "USA"], ["DE", "Niemcy"]]; // nazwy przez t()
var radioSelected = null;
var radioScreen = null;
Radio.onChange(function (s) { if (radioScreen) radioScreen(s); });

export function renderRadio(main) {
  main.innerHTML = "";
  var root = el(
    '<div class="cols"><div class="cats scroll"><input class="f search-input" data-group="cats" placeholder="' + esc(t("Szukaj stacji…")) + '"><div class="cat-list"></div></div>' +
    '<div class="lcol"><div class="chan-list scroll"></div></div><div class="epg-panel radio-now"></div></div>'
  );
  main.appendChild(root);
  var input = root.querySelector("input");
  var catList = root.querySelector(".cat-list");
  var listBox = root.querySelector(".chan-list");
  var panel = root.querySelector(".radio-now");
  var station = [undefined, undefined, undefined]; // [klucz, stan, RDS] narysowane w panelu

  // Panel „teraz gra”: stacja, RDS (wykonawca – tytuł) i przyciski
  function drawNow(state) {
    if (!document.body.contains(root)) return;
    var key = state ? state.item.key : null;
    listBox.querySelectorAll(".row").forEach(function (r) { r.classList.toggle("on-air", r.getAttribute("data-key") === key); });
    if (key !== station[0]) {
      var hadFocus = panel.contains(nav.current());
      panel.innerHTML = !state
        ? '<div class="rn-empty">' + icon("radio") + "<p>" + esc(t("Wybierz stację i naciśnij OK. Tutaj zobaczysz tytuł utworu.")) + "</p></div>"
        : img(state.item.image, state.item.title, "rn-logo") + '<div class="rn-name">' + esc(state.item.title) + '</div><div class="rn-state"></div>' +
          '<div class="rn-rds"><div class="rn-label">' + esc(t("Teraz grają")) + '</div><div class="rn-text"></div></div>' +
          '<div class="row-btns"><div class="btn f rn-toggle" data-group="rnow"></div><div class="btn f rn-stop" data-group="rnow">' + icon("stop") + "<span>" + esc(t("Stop")) + "</span></div>" +
          '<div class="btn f rn-fav" data-group="rnow"></div></div>';
      if (state) {
        var it = state.item;
        var fav = panel.querySelector(".rn-fav");
        var label = function () { fav.innerHTML = icon("star") + "<span>" + esc(repo.isFavorite(it.key) ? t("W ulubionych") : t("Dodaj do ulubionych")) + "</span>"; };
        label();
        fav.onEnter = function () { repo.toggleFavorite(it); label(); };
        panel.querySelector(".rn-toggle").onEnter = function () { Radio.toggle(); };
        panel.querySelector(".rn-stop").onEnter = function () { Radio.stop(); };
      }
      if (hadFocus) nav.focusFirst(state ? panel : listBox);
      station = [key, undefined, undefined];
    }
    if (!state) return;
    if (state.state !== station[1]) {
      var paused = state.state === "paused" || state.state === "error";
      panel.querySelector(".rn-state").textContent = { buffering: t("Łączenie…"), playing: t("Na żywo"), paused: t("Pauza"), error: t("Błąd odtwarzania") }[state.state] || "";
      panel.querySelector(".rn-toggle").innerHTML = icon(paused ? "play" : "pause") + "<span>" + esc(paused ? t("Odtwórz") : t("Pauza")) + "</span>";
      station[1] = state.state;
    }
    if (state.text !== station[2]) {
      panel.querySelector(".rn-text").textContent = state.text;
      panel.querySelector(".rn-rds").classList.toggle("on", !!state.text);
      station[2] = state.text;
    }
  }
  radioScreen = drawNow;

  var playlistRadio = (repo.catalog && repo.catalog.radioChannels || []).map(function (ch) {
    var it = liveItem(ch);
    it.kind = "radio";
    it.key = "radio:pl-" + ch.id;
    return it;
  });

  var options = [{ id: "fav", name: "★ " + t("Ulubione") }];
  if (playlistRadio.length) options.push({ id: "playlist", name: t("Z Twojej playlisty"), count: playlistRadio.length });
  COUNTRIES.forEach(function (c) { options.push({ id: "c:" + c[0], name: t(c[1]) }); });
  if (!radioSelected) radioSelected = "c:" + (repo.settings.radioCountry || "PL");

  var token = 0;
  function showList(items, emptyText) {
    if (!items.length) { listBox.innerHTML = '<div class="empty">' + esc(emptyText) + "</div>"; return; }
    lazyList(listBox, items, function (it) {
      var n = el('<div class="row f' + (Radio.current() && Radio.current().item.key === it.key ? " on-air" : "") + '" data-group="list" data-key="' + esc(it.key) + '">' + img(it.image, it.title, "logo-s") +
        '<span class="name">' + esc(it.title) + (it.subtitle ? '<small>' + esc(it.subtitle) + "</small>" : "") + "</span>" +
        (repo.isFavorite(it.key) ? icon("star", "fav") : "") + "</div>");
      n.onEnter = function () { Radio.play(it); };
      n.onKey = function (k) {
        if (k !== "red") return false;
        var added = repo.toggleFavorite(it);
        var star = n.querySelector(".fav");
        if (added && !star) n.insertAdjacentHTML("beforeend", icon("star", "fav"));
        if (!added && star) star.parentNode.removeChild(star);
        toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
        return true;
      };
      return n;
    });
  }

  function load(promise, focus) {
    var my = ++token;
    listBox.innerHTML = '<div class="center-msg"><div class="spinner"></div></div>';
    promise.then(function (list) {
      if (my !== token) return;
      showList(list.map(radioItem), t("Brak stacji."));
      // OK na kategorii: przejdź na listę, gdy już się wczyta (o ile nikt nie poszedł gdzie indziej)
      var cur = nav.current(), first = listBox.querySelector(".f");
      if (focus && first && cur && catList.contains(cur)) nav.focus(first);
    }, function () {
      if (my === token) listBox.innerHTML = '<div class="empty">' + esc(t("Nie udało się pobrać listy stacji.")) + "</div>";
    });
  }

  function fill(id, focus) {
    radioSelected = id;
    token++;
    if (id === "fav") showList(repo.favorites.filter(function (f) { return f.kind === "radio"; }), t("Brak ulubionych stacji. Czerwony przycisk dodaje do ulubionych."));
    else if (id === "playlist") showList(playlistRadio, t("Brak stacji."));
    else {
      var cc = id.slice(2);
      repo.settings.radioCountry = cc;
      repo.saveSettings();
      load(RadioBrowser.top(cc), focus);
    }
    if (focus && id.indexOf("c:") !== 0) setTimeout(function () { var f = listBox.querySelector(".f"); if (f) nav.focus(f); }, 0);
  }

  input.oninput = debounce(function () {
    var q = input.value.trim();
    if (q.length >= 2) load(RadioBrowser.search(q));
  }, 600);
  input.onSubmit = function () { nav.focus(input); };

  categoryColumn(catList, options, radioSelected, fill);
  fill(radioSelected, false);
  drawNow(Radio.current());
}

// ---------------- Szukaj ----------------

var lastQuery = "";

export function renderSearch(main) {
  if (!catalogGate(main)) return;
  main.innerHTML = "";
  var root = el('<div class="search scroll"><input class="f search-input big" placeholder="' + esc(t("Szukaj kanałów, filmów i seriali…")) + '"><div class="results"></div></div>');
  main.appendChild(root);
  var input = root.querySelector("input");
  var results = root.querySelector(".results");
  input.value = lastQuery;

  function run() {
    lastQuery = input.value;
    var r = repo.search(input.value);
    results.innerHTML = "";
    if (input.value.trim().length < 2) { results.innerHTML = '<div class="empty">' + esc(t("Wpisz co najmniej 2 znaki (OK otwiera klawiaturę).")) + "</div>"; return; }
    if (!r.live.length && !r.movies.length && !r.series.length) { results.innerHTML = '<div class="empty">' + esc(t("Nic nie znaleziono.")) + "</div>"; return; }
    var channels = liveItems(r.live);
    [
      rowSection(t("Kanały") + " (" + channels.length + ")", channels, function (it, i) {
        var n = wideCard(it.title, (it.quals || []).join(" · "), it.image, true);
        n.onEnter = function () { Player.play(channels, i, -1); };
        return n;
      }),
      rowSection(t("Filmy") + " (" + r.movies.length + ")", r.movies, function (m) {
        var n = el('<div class="card f">' + img(m.poster, m.name, "poster") + '<div class="card-title">' + esc(m.name) + "</div></div>");
        n.onEnter = function () { openMovie(m); };
        return n;
      }),
      rowSection(t("Seriale i show") + " (" + r.series.length + ")", r.series, function (s) {
        var n = el('<div class="card f">' + img(s.poster, s.name, "poster") + '<div class="card-title">' + esc(s.name) + "</div></div>");
        n.onEnter = function () { openSeries(s); };
        return n;
      }),
    ].filter(Boolean).forEach(function (s) { results.appendChild(s); });
  }

  input.oninput = debounce(run, 400);
  input.onSubmit = run;
  run();
}

// ---------------- Ustawienia ----------------

export function renderSettings(main, actions) {
  main.innerHTML = "";
  var s = repo.settings;
  var src = repo.source || {};
  var a = repo.account;
  var c = repo.catalog;
  var info = [
    [t("Źródło"), src.type === "xtream" ? "Xtream Codes" : t("Playlista M3U")],
    [t("Adres"), src.type === "xtream" ? src.server + " · " + src.username : String(src.m3uUrl || "").slice(0, 70)],
  ];
  if (a) {
    info.push([t("Status konta"), a.status || "—"]);
    if (a.expiresAt) info.push([t("Ważne do"), new Date(a.expiresAt).toLocaleDateString(LANG === "ar" ? "ar-OM" : LANG === "en" ? "en-GB" : "pl-PL")]);
    info.push([t("Połączenia"), (a.activeConnections || "?") + " / " + (a.maxConnections || "?")]);
  }
  if (c) info.push([t("Zawartość"), t("{live} kanałów · {movies} filmów · {series} seriali", { live: c.live.length, movies: c.movies.length, series: c.series.length })]);

  var root = el('<div class="settings scroll"><h1>' + esc(t("Ustawienia")) + '</h1><div class="info"></div><div class="opts"></div>' +
    '<p class="muted small">' + esc(t("MojaTV dla Samsung TV · odtwarza Twoje własne playlisty")) + "</p></div>");
  root.querySelector(".info").innerHTML = info.map(function (r) {
    return '<div class="info-row"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>";
  }).join("");
  main.appendChild(root);
  var opts = root.querySelector(".opts");

  function opt(label, value, fn) {
    var n = el('<div class="opt f"><span>' + esc(label) + '</span><b class="val">' + esc(value || "") + "</b></div>");
    n.onEnter = function () { fn(n); };
    opts.appendChild(n);
    return n;
  }

  var me = activeProfileObj();
  opt(t("Profil"), profileName(me) + " · " + appLangName(me.lang) + " " + NEXT, function () { actions.switchProfile(); });
  opt(t("Playlisty"), playlistName(activePlaylist()) + " (" + playlists().length + ") " + NEXT, function () { actions.playlists(); });
  opt(t("Odśwież playlistę"), "", function () { repo.load(true); toast(t("Odświeżam playlistę…")); });
  if (src.type === "xtream") {
    opt(t("Format kanałów na żywo"), s.liveFormat === "ts" ? "MPEG-TS" : "HLS", function (n) {
      s.liveFormat = s.liveFormat === "ts" ? "m3u8" : "ts";
      repo.saveSettings();
      n.querySelector(".val").textContent = s.liveFormat === "ts" ? "MPEG-TS" : "HLS";
      repo.load(true);
    });
  }
  var Q = [["best", t("Najwyższa dostępna")], ["fhd", t("Do Full HD (bez 4K i RAW)")], ["hd", t("Do HD")], ["sd", t("Oszczędna (SD)")]];
  function qName() { return (Q.filter(function (x) { return x[0] === s.liveQuality; })[0] || Q[0])[1]; }
  opt(t("Jakość kanałów na żywo"), qName(), function (n) {
    var i = Q.map(function (x) { return x[0]; }).indexOf(s.liveQuality);
    s.liveQuality = Q[(i + 1) % Q.length][0];
    repo.saveSettings();
    n.querySelector(".val").textContent = qName();
  });
  opt(t("Łącz wersje kanału (4K, FHD, HD…)"), s.groupQuality ? t("Tak") : t("Nie"), function (n) {
    s.groupQuality = !s.groupQuality;
    repo.saveSettings();
    n.querySelector(".val").textContent = s.groupQuality ? t("Tak") : t("Nie");
  });
  opt(t("Ukryj treści dla dorosłych"), s.hideAdult ? t("Tak") : t("Nie"), function (n) {
    s.hideAdult = !s.hideAdult;
    repo.saveSettings();
    n.querySelector(".val").textContent = s.hideAdult ? t("Tak") : t("Nie");
    repo.load(true);
  });
  var langOpt = opt(t("Języki i kategorie"), langSummary(), function () {
    openLanguages("live", function () {
      langOpt.querySelector(".val").textContent = langSummary();
      nav.focus(langOpt);
    });
  });
  opt(t("Kategorie w zakładce Show"), NEXT, function () { openShowSettings(); });
  opt(t("Wyczyść historię oglądania"), "", function () { repo.clearHistory(); toast(t("Historia wyczyszczona")); });
}

function appLangName(code) {
  var l = APP_LANGS.filter(function (x) { return x.code === code; })[0];
  return l ? l.name : "Polski";
}

function langSummary() {
  var parts = [[t("TV"), "live"], [t("Filmy"), "movies"], [t("Seriale"), "series"]].filter(function (x) { return repo.langFilter(x[1]); });
  if (!parts.length) return t("Wszystkie") + " " + NEXT;
  return parts.map(function (x) { return x[0] + ": " + filterLabel(x[1]); }).join(" · ") + " " + NEXT;
}

export function openShowSettings(onDone) {
  if (!repo.catalog) { toast(t("Playlista jeszcze się wczytuje…")); return; }
  var o = el('<div class="detail plain"><div class="detail-content scroll"><h1>' + esc(t("Kategorie Show")) + "</h1>" +
    '<p class="muted mode"></p><div class="row-btns"><div class="btn f auto">' + esc(t("Wybierz automatycznie")) + '</div></div><div class="checks"></div></div></div>');
  document.getElementById("app").appendChild(o);
  function close() {
    nav.pop();
    o.parentNode.removeChild(o);
    if (onDone) onDone();
  }
  nav.push(o, { onBack: close });
  var selected = (repo.settings.showCategories || repo.autoShowKeys()).slice();
  var mode = o.querySelector(".mode");
  function setMode() {
    mode.textContent = repo.settings.showCategories
      ? t("Wybór ręczny. OK zaznacza lub odznacza kategorię.")
      : t("Tryb automatyczny: zaznaczone są kategorie rozpoznane po nazwie. Zmiana dowolnej pozycji przełącza na wybór ręczny.");
  }
  setMode();
  var checks = o.querySelector(".checks");
  function render() {
    checks.innerHTML = "";
    repo.allShowCandidates().forEach(function (cat) {
      var on = selected.indexOf(cat.key) >= 0;
      var n = el('<div class="check f' + (on ? " on" : "") + '"><span class="box"></span><span>' + esc(cat.name) +
        '</span><small>' + esc(cat.isSeries ? t("Seriale") : t("Filmy")) + "</small></div>");
      n.onEnter = function () {
        var i = selected.indexOf(cat.key);
        if (i >= 0) selected.splice(i, 1); else selected.push(cat.key);
        n.classList.toggle("on", i < 0);
        repo.settings.showCategories = selected.slice();
        repo.saveSettings();
        setMode();
      };
      checks.appendChild(n);
    });
  }
  render();
  o.querySelector(".auto").onEnter = function () {
    repo.settings.showCategories = null;
    repo.saveSettings();
    selected = repo.autoShowKeys();
    setMode();
    render();
  };
  nav.focusFirst(o);
}

// ---------------- Logowanie ----------------

/** opts: { add: true } — kolejna playlista; { edit: playlista } — zmiana danych. */
export function renderLogin(container, onDone, opts) {
  opts = opts || {};
  var more = !!(opts.add || opts.edit);
  var d = window.MOJATV_DEFAULTS || {};
  if (more) d = {};
  var saved = opts.edit ? opts.edit.source : opts.add ? {} : repo.source || {};
  function signIn(cfg, name) {
    return repo.signIn(cfg, { add: opts.add, id: opts.edit && opts.edit.id, name: name || (opts.edit ? opts.edit.name : "") });
  }
  function typedName() { var f = root.querySelector('input[name="plname"]'); return f ? f.value.trim() : ""; }
  var hasDefaults = !!(d.server || d.m3uUrl);
  var tab = saved.type === "m3u" || (!saved.type && d.m3uUrl && !d.server) ? "m3u"
    : saved.type === "xtream" || hasDefaults ? "xtream" : "phone";
  container.innerHTML = "";
  var root = el(
    '<div class="login"><div class="login-box">' +
      '<div class="login-logo">' + icon("live") + "<h1>MojaTV</h1><p>" + esc(opts.edit ? t("Zmień dane playlisty") : opts.add ? t("Dodaj kolejną playlistę") : t("Dodaj swoją playlistę IPTV")) + "</p></div>" +
      '<div class="row-btns tabs"><div class="btn f tab" data-t="phone">' + esc(t("Telefonem (kod QR)")) + "</div>" +
        '<div class="btn f tab" data-t="xtream">Xtream Codes</div><div class="btn f tab" data-t="m3u">' + esc(t("Playlista M3U")) + "</div></div>" +
      '<div class="fields phone"><div class="pair">' +
        '<div class="qr-box"><canvas width="420" height="420"></canvas></div>' +
        '<div class="pair-info">' +
          '<div class="pair-step"><b>1</b><span>' + t("Na telefonie otwórz <b>MojaTV → Ustawienia → Wyślij profil na telewizor</b>.") + "</span></div>" +
          '<div class="pair-step"><b>2</b><span>' + t("Wybierz profil i dotknij <b>Zeskanuj kod QR z telewizora</b>.") + "</span></div>" +
          '<div class="pair-step"><b>3</b><span>' + t("Skieruj aparat na ten kod. Telewizor sam znajdzie telefon w sieci Wi‑Fi.") + "</span></div>" +
          '<div class="pair-pin">PIN <span class="pin"></span></div>' +
          '<div class="pair-status"><div class="spinner small"></div><span class="txt"></span></div>' +
        "</div>" +
      "</div></div>" +
      '<div class="fields xtream"><input class="f" name="server" placeholder="' + esc(t("Adres serwera, np. http://serwer.com:8080")) + '">' +
        '<input class="f" name="username" placeholder="' + esc(t("Nazwa użytkownika")) + '"><input class="f" name="password" placeholder="' + esc(t("Hasło")) + '"></div>' +
      '<div class="fields m3u"><input class="f" name="m3uUrl" placeholder="' + esc(t("Link do playlisty M3U (http://…)")) + '"></div>' +
      (more ? '<div class="fields plname"><input class="f" name="plname" placeholder="' + esc(t("Nazwa playlisty, np. Dom albo Sport (opcjonalnie)")) + '"></div>' : "") +
      '<p class="muted small manual-hint">' + esc(t("OK otwiera klawiaturę telewizora. Możesz też wpisać dane wcześniej w pliku js/defaults.js przed instalacją.")) + "</p>" +
      '<div class="login-error"></div>' +
      '<div class="row-btns submit-row"><div class="btn primary f submit">' + esc(more ? t("Zapisz playlistę") : t("Zaloguj")) + "</div></div>" +
    "</div></div>"
  );
  container.appendChild(root);
  function field(n) { return root.querySelector('input[name="' + n + '"]'); }
  field("server").value = saved.server || d.server || "";
  field("username").value = saved.username || d.username || "";
  field("password").value = saved.password || d.password || "";
  field("m3uUrl").value = saved.m3uUrl || d.m3uUrl || "";
  if (opts.edit) field("plname").value = opts.edit.name || "";
  var err = root.querySelector(".login-error");
  var submit = root.querySelector(".submit");
  var busy = false;

  // ---------- logowanie telefonem ----------
  var pairing = null;
  var pairStatus = root.querySelector(".pair-status .txt");
  var pairSpinner = root.querySelector(".pair-status .spinner");

  function stopPairing() {
    if (pairing) pairing.stop();
    pairing = null;
  }

  function startPhone() {
    stopPairing();
    if (!document.body.contains(root)) return;
    pairing = startPairing({
      onProfile: function (profile, phoneIp) {
        if (!document.body.contains(root)) return;
        var me = pairing;
        busy = true;
        err.textContent = "";
        pairSpinner.style.display = "";
        pairStatus.textContent = t("Odebrano profil {name} z telefonu. Wczytywanie kanałów…", { name: profile.name ? "„" + profile.name + "”" : "" }).replace("  ", " ");
        signIn(profileToSource(profile), profile.name).then(function () {
          busy = false;
          me.report(true, "Gotowe! Telewizor jest zalogowany.");
          if (more) setTimeout(onDone, 1500); // telefon musi zdążyć dostać potwierdzenie przed ponownym uruchomieniem
          else onDone();
        }, function (e) {
          busy = false;
          var msg = e.message || t("Nie udało się zalogować.");
          me.report(false, "Telewizor: " + msg);
          err.textContent = msg;
          if (tab === "phone") startPhone(); // nowy kod — można spróbować innym profilem
        });
      },
      onSweep: function (n) {
        if (n >= 3 && pairing) {
          pairStatus.textContent = t("Wciąż szukam telefonu… Sprawdź, czy telefon jest w tej samej sieci Wi‑Fi co telewizor{net} i czy ekran „Wyślij profil na telewizor” jest otwarty.",
            { net: pairing.ip ? " (" + pairing.ip.slice(0, pairing.ip.lastIndexOf(".")) + ".x)" : "" });
        }
      },
    });
    drawQr(root.querySelector(".qr-box canvas"), pairing.link);
    root.querySelector(".pair-pin .pin").textContent = pairing.pin;
    pairSpinner.style.display = "";
    pairStatus.textContent = pairing.ip
      ? t("Czekam na telefon… (adres telewizora: {ip})", { ip: pairing.ip })
      : t("Czekam na telefon… Nie znam adresu telewizora, szukanie może potrwać dłużej.");
  }

  function setTab(t) {
    tab = t;
    root.querySelector(".fields.phone").style.display = t === "phone" ? "" : "none";
    root.querySelector(".fields.xtream").style.display = t === "xtream" ? "" : "none";
    root.querySelector(".fields.m3u").style.display = t === "m3u" ? "" : "none";
    if (more) root.querySelector(".fields.plname").style.display = t === "phone" ? "none" : "";
    root.querySelector(".submit-row").style.display = t === "phone" ? "none" : "";
    root.querySelector(".manual-hint").style.display = t === "phone" ? "none" : "";
    root.querySelector(".login-box").classList.toggle("wide", t === "phone");
    root.querySelectorAll(".tab").forEach(function (b) { b.classList.toggle("sel", b.getAttribute("data-t") === t); });
    if (t === "phone") { if (!pairing) startPhone(); } else stopPairing();
  }
  root.querySelectorAll(".tab").forEach(function (b) {
    b.onEnter = function () { setTab(b.getAttribute("data-t")); };
  });

  function go() {
    if (busy) return;
    var cfg;
    if (tab === "xtream") {
      cfg = credentialsFromUrl(field("server").value) ||
        { type: "xtream", server: field("server").value.trim(), username: field("username").value.trim(), password: field("password").value.trim() };
    } else {
      var detected = credentialsFromUrl(field("m3uUrl").value);
      cfg = detected || { type: "m3u", m3uUrl: field("m3uUrl").value.trim() };
    }
    busy = true;
    err.textContent = "";
    submit.innerHTML = '<div class="spinner small"></div> ' + esc(t("Wczytywanie…"));
    signIn(cfg, typedName()).then(function () {
      busy = false;
      onDone();
    }, function (e) {
      busy = false;
      submit.textContent = more ? t("Zapisz playlistę") : t("Zaloguj");
      err.textContent = e.message || t("Nie udało się zalogować.");
    });
  }
  submit.onEnter = go;
  root.querySelectorAll("input").forEach(function (i) { i.onSubmit = function () { nav.focus(i); }; });

  // ekran logowania zniknął (zalogowano / zamknięto) — przestajemy szukać telefonu
  var watch = setInterval(function () {
    if (!document.body.contains(root)) { clearInterval(watch); stopPairing(); }
  }, 1000);

  setTab(tab);
  nav.focus(tab === "phone" ? root.querySelector('.tab[data-t="phone"]') : submit);
}
