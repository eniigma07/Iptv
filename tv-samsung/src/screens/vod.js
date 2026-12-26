// Filmy, Seriale, Show oraz ekrany szczegółów.
import { esc, formatRating, formatClock } from "../util.js";
import { el, img, lazyList, toast, icon } from "../dom.js";
import { nav } from "../nav.js";
import { repo } from "../repo.js";
import { Player } from "../player.js";
import { movieItem, seriesItem, episodeItem, catalogGate } from "../items.js";
import { categoryColumn } from "./live.js";
import { langBar } from "./langs.js";
import { parseCast, actorPhotos } from "../actors.js";
import { searchField, filterByName } from "./filter.js";
import { variantNames } from "../quality.js";
import { sizeText } from "../tracks.js";
import { t } from "../i18n.js";

var ALL = "__all", FAV = "__fav";
var selectedBy = { movies: ALL, series: ALL, show: ALL };

/** Siatka plakatów. entries: [{type:'movie'|'series', obj}] */
function posterGrid(L, all, emptyText, onChanged) {
  var box = L.grid;
  var emptyTextOrig = emptyText;
  var entries = filterByName(all, L.find.query(), function (e) { return e.obj.name; });
  if (L.find.query().trim()) emptyText = esc(t("Nic nie znaleziono."));
  L.find.count(entries.length);
  L.again = function () { posterGrid(L, all, emptyTextOrig, onChanged); };
  box.scrollTop = 0;
  if (!entries.length) {
    box.innerHTML = '<div class="empty">' + emptyText + "</div>";
    return;
  }
  lazyList(box, entries, function (e, i) {
    var o = e.obj;
    var key = (e.type === "movie" ? "movie:" : "series:") + o.id;
    var p = repo.progressOf(key);
    var badge = formatRating(o.rating) || (e.type === "series" && o.year ? o.year : null);
    var n = el(
      '<div class="card f" data-group="grid">' + img(o.poster, o.name, "poster") +
      (badge ? '<span class="badge">' + esc(badge) + "</span>" : "") +
      (repo.isFavorite(key) ? icon("star", "fav") : "") +
      (p && !p.finished ? '<div class="pbar"><div style="width:' + Math.round(p.fraction * 100) + '%"></div></div>' : "") +
      '<div class="card-title">' + esc(o.name) + "</div></div>"
    );
    n.onEnter = function () {
      if (e.type === "movie") openMovie(o, onChanged);
      else openSeries(o, onChanged);
    };
    n.onKey = function (k) {
      if (k === "back") return L.find.backFrom(i, 12);
      if (k !== "red") return false;
      var added = repo.toggleFavorite(e.type === "movie" ? movieItem(o) : seriesItem(o));
      var star = n.querySelector(".fav");
      if (added && !star) n.insertAdjacentHTML("beforeend", icon("star", "fav"));
      if (!added && star) star.parentNode.removeChild(star);
      toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
      return true;
    };
    return n;
  }, 40);
}

function vodLayout(main) {
  main.innerHTML = "";
  var root = el('<div class="cols"><div class="cats scroll"></div><div class="lcol wide"><div class="grid scroll"></div></div></div>');
  main.appendChild(root);
  var L = { cats: root.querySelector(".cats"), grid: root.querySelector(".grid"), again: null };
  L.find = searchField(function () { if (L.again) L.again(); }, function () { return L.grid.querySelector(".f"); });
  root.querySelector(".lcol").insertBefore(L.find.node, L.grid);
  return L;
}

/** Podpowiedź w polu wyszukiwania: cała sekcja albo wybrana kategoria. */
function labelFind(L, options, id, allText) {
  var o = options.filter(function (x) { return x.id === id; })[0];
  L.find.label(id === ALL || !o ? allText : t("Szukaj w: {name}", { name: o.name }));
}

function counts(list) {
  var m = {};
  list.forEach(function (x) { m[x.categoryId] = (m[x.categoryId] || 0) + 1; });
  return m;
}

export function renderMovies(main) {
  if (!catalogGate(main)) return;
  var c = repo.catalog;
  var L = vodLayout(main);
  var cnt = counts(c.movies);
  var options = [{ id: ALL, name: t("Wszystkie filmy"), count: c.movies.length }, { id: FAV, name: "★ " + t("Ulubione") }]
    .concat(c.movieCategories.map(function (x) { return { id: x.id, name: x.name, count: cnt[x.id] || 0 }; }));
  function fill(id, focus) {
    selectedBy.movies = id;
    labelFind(L, options, id, t("Szukaj we wszystkich filmach…"));
    var list;
    if (id === ALL) list = c.movies;
    else if (id === FAV) {
      var keys = {};
      repo.favorites.forEach(function (f) { if (f.kind === "movie") keys[f.key.slice(6)] = 1; });
      list = c.movies.filter(function (m) { return keys[m.id]; });
    } else list = c.movies.filter(function (m) { return m.categoryId === id; });
    posterGrid(L, list.map(function (m) { return { type: "movie", obj: m }; }), id === FAV ? t("Brak ulubionych filmów.") : t("Brak filmów."));
    if (focus) nav.focus(L.grid.querySelector(".f"));
  }
  if (!options.some(function (o) { return o.id === selectedBy.movies; })) selectedBy.movies = ALL; // kategoria ukryta filtrem języków
  categoryColumn(L.cats, options, selectedBy.movies, fill);
  langBar(L.cats, "movies", function () { renderMovies(main); });
  fill(selectedBy.movies, false);
}

export function renderSeries(main) {
  if (!catalogGate(main)) return;
  var c = repo.catalog;
  var L = vodLayout(main);
  var cnt = counts(c.series);
  var options = [{ id: ALL, name: t("Wszystkie seriale"), count: c.series.length }, { id: FAV, name: "★ " + t("Ulubione") }]
    .concat(c.seriesCategories.map(function (x) { return { id: x.id, name: x.name, count: cnt[x.id] || 0 }; }));
  function fill(id, focus) {
    selectedBy.series = id;
    labelFind(L, options, id, t("Szukaj we wszystkich serialach…"));
    var list;
    if (id === ALL) list = c.series;
    else if (id === FAV) {
      var keys = {};
      repo.favorites.forEach(function (f) { if (f.kind === "series") keys[f.key.slice(7)] = 1; });
      list = c.series.filter(function (s) { return keys[s.id]; });
    } else list = c.series.filter(function (s) { return s.categoryId === id; });
    posterGrid(L, list.map(function (s) { return { type: "series", obj: s }; }), id === FAV ? t("Brak ulubionych seriali.") : t("Brak seriali."));
    if (focus) nav.focus(L.grid.querySelector(".f"));
  }
  if (!options.some(function (o) { return o.id === selectedBy.series; })) selectedBy.series = ALL; // kategoria ukryta filtrem języków
  categoryColumn(L.cats, options, selectedBy.series, fill);
  langBar(L.cats, "series", function () { renderSeries(main); });
  fill(selectedBy.series, false);
}

export function renderShow(main, openShowSettings) {
  if (!catalogGate(main)) return;
  var c = repo.catalog;
  var cats = repo.showCategories();
  if (!cats.length) {
    main.innerHTML = "";
    var box = el(
      '<div class="center-msg"><p>' + esc(t("Nie znaleziono automatycznie kategorii z programami typu show.")) + "<br>" +
      esc(t("Wybierz je z listy kategorii Twojej playlisty.")) + "</p>" +
      '<div class="row-btns"><div class="btn f">' + esc(t("Wybierz kategorie Show")) + "</div></div></div>"
    );
    box.querySelector(".btn").onEnter = openShowSettings;
    main.appendChild(box);
    return;
  }
  var L = vodLayout(main);
  var options = [{ id: ALL, name: t("Wszystkie") }].concat(cats.map(function (x) {
    return { id: x.key, name: x.name + (x.isSeries ? "" : " (" + t("filmy") + ")") };
  })).concat([{ id: "__edit", name: "✎ " + t("Zmień kategorie…") }]);
  function fill(id, focus) {
    if (id === "__edit") {
      if (focus) openShowSettings();
      return;
    }
    selectedBy.show = id;
    labelFind(L, options, id, t("Szukaj w programach show…"));
    var keys = id === ALL ? cats.map(function (x) { return x.key; }) : [id];
    var mc = {}, sc = {};
    keys.forEach(function (k) {
      if (k.indexOf("movie:") === 0) mc[k.slice(6)] = 1;
      else sc[k.slice(7)] = 1;
    });
    var entries = c.series.filter(function (s) { return sc[s.categoryId]; }).map(function (s) { return { type: "series", obj: s }; })
      .concat(c.movies.filter(function (m) { return mc[m.categoryId]; }).map(function (m) { return { type: "movie", obj: m }; }));
    posterGrid(L, entries, t("Brak pozycji w tej kategorii."));
    if (focus) nav.focus(L.grid.querySelector(".f"));
  }
  if (selectedBy.show !== ALL && !cats.some(function (x) { return x.key === selectedBy.show; })) selectedBy.show = ALL;
  categoryColumn(L.cats, options, selectedBy.show, fill);
  fill(selectedBy.show, false);
}

// ---------------- Szczegóły ----------------

function overlay() {
  var o = el('<div class="detail"><div class="detail-bg"></div><div class="detail-shade"></div><div class="detail-content scroll"></div></div>');
  document.getElementById("app").appendChild(o);
  function close() {
    nav.pop();
    if (o.parentNode) o.parentNode.removeChild(o);
  }
  nav.push(o, { onBack: close });
  return { root: o, content: o.querySelector(".detail-content"), bg: o.querySelector(".detail-bg"), close: close };
}

function setBg(bg, url) {
  if (url) bg.style.backgroundImage = 'url("' + url.replace(/"/g, "%22") + '")';
}

function header(o, meta) {
  return '<div class="d-head">' + img(o.poster, o.name, "poster d-poster") + '<div class="d-info"><h1>' + esc(o.name) + "</h1>" +
    '<div class="d-meta">' + meta.filter(Boolean).map(esc).join("<span class='dot'>·</span>") + "</div>" +
    '<div class="d-buttons row-btns"></div><div class="d-plot"></div><div class="d-extra"></div></div></div>';
}

/** Obsada ze zdjęciami: od razu inicjały, zdjęcia dochodzą po chwili. */
function castRow(box, cast) {
  var names = parseCast(cast, 7);
  if (!names.length) return;
  var row = el('<div class="cast"><b>' + esc(t("Obsada:")) + '</b><div class="cast-row"></div></div>');
  var list = row.querySelector(".cast-row");
  names.forEach(function (n) {
    var initials = n.split(" ").map(function (w) { return w.charAt(0); }).slice(0, 2).join("");
    list.appendChild(el('<div class="actor"><div class="ph"><span>' + esc(initials) + '</span></div><div class="actor-name">' + esc(n) + "</div></div>"));
  });
  box.appendChild(row);
  actorPhotos(names).then(function (photos) {
    if (!document.body.contains(row)) return;
    names.forEach(function (n, i) {
      if (!photos[n]) return;
      var ph = list.children[i].querySelector(".ph");
      var im = new Image();
      im.onload = function () { ph.className += " loaded"; };
      im.onerror = function () { if (im.parentNode) im.parentNode.removeChild(im); };
      ph.appendChild(im);
      im.src = photos[n];
    });
  });
}

function favButton(item) {
  var b = el('<div class="btn f">' + icon("star") + "<span></span></div>");
  function label() { b.querySelector("span").textContent = repo.isFavorite(item.key) ? t("W ulubionych") : t("Dodaj do ulubionych"); }
  label();
  b.onEnter = function () { repo.toggleFavorite(item); label(); };
  return b;
}

export function openMovie(movie, onChanged) {
  var ov = overlay();
  var item = movieItem(movie);
  var versions = repo.movieVersions(movie.id);
  var names = variantNames(versions, t("Standard"));
  ov.content.innerHTML = header(movie, [formatRating(movie.rating)]);
  var btns = ov.content.querySelector(".d-buttons");

  function renderButtons() {
    btns.innerHTML = "";
    var p = repo.movieProgress(movie.id);
    var resume = p && !p.finished && p.pos > 30000;
    var version = repo.movieVersionFor(movie.id);
    function start(from) {
      var it = version ? Object.assign(movieItem(version.movie), { q: version.q, fav: item }) : item;
      Player.play([it], 0, from, afterPlay);
    }
    var play = el('<div class="btn primary f">' + icon("play") + "<span>" + esc(resume ? t("Wznów od {time}", { time: formatClock(p.pos) }) : t("Odtwórz")) + "</span></div>");
    play.onEnter = function () { start(resume ? p.pos : 0); };
    btns.appendChild(play);
    if (resume) {
      var again = el('<div class="btn f">' + esc(t("Od początku")) + "</div>");
      again.onEnter = function () { start(0); };
      btns.appendChild(again);
    }
    btns.appendChild(favButton(item));
    if (versions.length > 1) {
      // każde OK włącza następną wersję
      var at = versions.map(function (v) { return v.id; }).indexOf(version.id);
      var qb = el('<div class="btn f d-quality">' + icon("quality") + "<span>" + esc(t("Jakość: {q}", { q: names[at] })) + "</span></div>");
      qb.onEnter = function () {
        repo.rememberVariant(versions[0].gk, versions[(at + 1) % versions.length].id);
        renderButtons();
        nav.focus(btns.querySelector(".d-quality"));
        details();
      };
      btns.appendChild(qb);
    }
  }
  function afterPlay() {
    renderButtons();
    nav.focusFirst(btns);
    details();
    if (onChanged) onChanged();
  }
  renderButtons();
  nav.focusFirst(btns);
  details();

  function details() { repo.movieDetail(movie).then(function (d) {
    if (!ov.root.parentNode) return;
    setBg(ov.bg, d.backdrop || movie.poster);
    var v = repo.movieVersionFor(movie.id);
    var meta = function (size) {
      ov.content.querySelector(".d-meta").innerHTML = [d.year, d.duration, formatRating(d.rating), d.genre, sizeText(size)]
        .filter(Boolean).map(esc).join("<span class='dot'>·</span>");
    };
    if (!v || v.id === movie.id) meta(d.size);
    else {
      meta(null);
      repo.movieDetail(v.movie).then(function (o) { if (ov.root.parentNode && repo.movieVersionFor(movie.id).id === v.id) meta(o.size); });
    }
    if (ov.filled) return;
    ov.filled = true;
    ov.content.querySelector(".d-plot").textContent = d.plot || "";
    ov.content.querySelector(".d-extra").innerHTML =
      (d.director ? "<p><b>" + esc(t("Reżyseria:")) + "</b> " + esc(d.director) + "</p>" : "");
    castRow(ov.content.querySelector(".d-extra"), d.cast);
  }); }
}

export function openSeries(series, onChanged) {
  var ov = overlay();
  ov.content.innerHTML = header(series, [series.year, formatRating(series.rating), series.genre]) +
    '<div class="seasons hscroll"></div><div class="episodes"></div>';
  var btns = ov.content.querySelector(".d-buttons");
  var seasonsBox = ov.content.querySelector(".seasons");
  var epsBox = ov.content.querySelector(".episodes");
  ov.content.querySelector(".d-plot").textContent = series.plot || "";
  setBg(ov.bg, series.poster);
  btns.appendChild(favButton(seriesItem(series)));
  nav.focusFirst(btns);
  epsBox.innerHTML = '<div class="spinner"></div>';

  var detail = null;
  var season = null;

  repo.seriesDetail(series).then(function (d) {
    if (!ov.root.parentNode) return;
    detail = d;
    if (d.backdrop) setBg(ov.bg, d.backdrop);
    if (d.plot) ov.content.querySelector(".d-plot").textContent = d.plot;
    castRow(ov.content.querySelector(".d-extra"), d.cast);
    var nums = Object.keys(d.seasons).map(Number).sort(function (a, b) { return a - b; });
    if (!nums.length) { epsBox.innerHTML = '<div class="empty">' + esc(t("Brak odcinków.")) + "</div>"; return; }
    var last = lastWatched();
    season = last ? last.ep.season : nums[0];
    renderContinue(last, nums);
    seasonsBox.innerHTML = "";
    nums.forEach(function (n) {
      var b = el('<div class="chip f" data-group="seasons">' + esc(t("Sezon {n}", { n: n })) + "</div>");
      if (n === season) b.classList.add("sel");
      b.onFocus = function () {
        if (season === n) return;
        season = n;
        var prev = seasonsBox.querySelector(".sel");
        if (prev) prev.classList.remove("sel");
        b.classList.add("sel");
        renderEpisodes();
      };
      seasonsBox.appendChild(b);
    });
    renderEpisodes();
    nav.focusFirst(btns);
  }, function () {
    epsBox.innerHTML = '<div class="empty">' + esc(t("Nie udało się pobrać odcinków.")) + "</div>";
  });

  function allEpisodes() {
    var out = [];
    Object.keys(detail.seasons).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
      out = out.concat(detail.seasons[k]);
    });
    return out;
  }

  function lastWatched() {
    var best = null;
    Object.keys(repo.progress).forEach(function (k) {
      var p = repo.progress[k];
      if (p.item && p.item.parentId === series.id && (!best || p.at > best.at)) best = p;
    });
    if (!best) return null;
    var ep = allEpisodes().filter(function (e) { return "episode:" + e.id === best.item.key; })[0];
    return ep ? { ep: ep, p: repo.progressOf(best.item.key) } : null;
  }

  function play(list, i, from) {
    Player.play(list.map(function (e) { return episodeItem(e, series); }), i, from === undefined ? -1 : from, function () {
      var last = lastWatched();
      renderContinue(last);
      renderEpisodes();
      if (onChanged) onChanged();
    });
  }

  function renderContinue(last) {
    var old = btns.querySelector(".cont");
    if (old) btns.removeChild(old);
    var target = null, label = t("Odtwórz");
    var all = allEpisodes();
    if (last) {
      if (!last.p.finished) {
        target = last.ep;
        label = t("Kontynuuj S{s}E{e}", { s: last.ep.season, e: last.ep.number });
      } else {
        var idx = all.indexOf(last.ep);
        target = all[idx + 1] || last.ep;
        label = t("Następny: S{s}E{e}", { s: target.season, e: target.number });
      }
    } else target = all[0];
    if (!target) return;
    var b = el('<div class="btn primary f cont">' + icon("play") + "<span>" + esc(label) + "</span></div>");
    b.onEnter = function () {
      var list = detail.seasons[target.season];
      play(list, list.indexOf(target));
    };
    btns.insertBefore(b, btns.firstChild);
  }

  function renderEpisodes() {
    var list = detail.seasons[season] || [];
    epsBox.innerHTML = "";
    list.forEach(function (ep, i) {
      var p = repo.progressOf("episode:" + ep.id);
      var n = el(
        '<div class="ep f" data-group="eps">' + img(ep.image || series.poster, String(ep.number), "ep-img") +
        '<div class="ep-text"><div class="ep-title">' + ep.number + ". " + esc(ep.title) + "</div>" +
        (ep.duration ? '<div class="muted">' + esc(ep.duration) + "</div>" : "") +
        (ep.plot ? '<div class="ep-plot">' + esc(ep.plot) + "</div>" : "") + "</div>" +
        (p ? '<div class="pbar"><div style="width:' + Math.round(p.fraction * 100) + '%"></div></div>' : "") + "</div>"
      );
      n.onEnter = function () { play(list, i); };
      epsBox.appendChild(n);
    });
  }
}
