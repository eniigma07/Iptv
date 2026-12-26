// Stan aplikacji: źródło, katalog, ulubione, historia, ustawienia.
import { store, normalize, httpText } from "./util.js";
import { Xtream, normalizeServer, fetchM3u, catalogFromM3u, isRadioName } from "./api.js";
import { tagSection, languageCounts, passes } from "./lang.js";
import { pkey, activePlaylist, activeProfile, savePlaylist, setPlaylist } from "./profiles.js";
import { indexQuality, pickVariant, movieVersions } from "./quality.js";
import { loadXmltv, nameKey } from "./xmltv.js";
import { t } from "./i18n.js";

var listeners = [];
var PLAYLIST = activePlaylist();

/** Ustawienia zależne od kategorii playlisty — osobno dla każdej playlisty. */
function playlistSettings() {
  var id = PLAYLIST ? PLAYLIST.id : "s1";
  var old = id === "s1" ? store.get("settings", {}) : {};
  return store.get("playlistSettings@" + id, null) || { showCategories: old.showCategories || null, langOverrides: old.langOverrides || {} };
}

export const repo = {
  source: PLAYLIST ? PLAYLIST.source : null,
  playlistId: PLAYLIST ? PLAYLIST.id : null,
  settings: Object.assign({
    liveFormat: "ts", hideAdult: true, radioCountry: "PL", liveQuality: "best", groupQuality: true, showCategories: null,
    // filtr języków na sekcję (null = wszystko) i ręczne poprawki języka kategorii ("movie:12": "pl")
    langFilter: { live: null, movies: null, series: null }, langOverrides: {},
  }, store.get("settings", {}), migrateAdult(), playlistSettings(), { langFilter: store.get(pkey("langFilter"), null) || { live: null, movies: null, series: null } }),
  // ulubione, historia, postęp oglądania i filtr języków — osobno dla każdego profilu (profiles.js)
  favorites: store.get(pkey("favorites"), []),
  recent: store.get(pkey("recent"), []),
  progress: store.get(pkey("progress"), {}),
  /** Jakość wybrana ręcznie w odtwarzaczu: klucz grupy → id kanału. */
  quality: store.get(pkey("quality"), {}),
  /** Kanały, którym pomógł drugi format strumienia (HLS zamiast TS): id → 1. */
  videoFix: store.get(pkey("videoFix"), {}),
  setVideoFix: function (id, on) {
    if (!!this.videoFix[id] === !!on) return;
    if (on) this.videoFix[id] = 1; else delete this.videoFix[id];
    store.set(pkey("videoFix"), this.videoFix);
  },
  /** Kanały pogrupowane w wersje jakości (quality.js). */
  qIndex: { groups: {}, byId: {} },
  account: null,
  catalog: null,
  /** Pełny katalog (przed filtrem języków). */
  fullCatalog: null,
  loading: false,
  error: null,
  epgCache: {},
  detailCache: {},

  onChange: function (fn) { listeners.push(fn); },
  emit: function (what) { listeners.forEach(function (fn) { fn(what); }); },

  saveSettings: function () {
    var shared = Object.assign({}, this.settings);
    delete shared.langFilter;
    delete shared.showCategories;
    delete shared.langOverrides;
    store.set("playlistSettings@" + (this.playlistId || "s1"), { showCategories: this.settings.showCategories, langOverrides: this.settings.langOverrides });
    store.set("settings", shared);
    store.set(pkey("langFilter"), this.settings.langFilter);
  },

  api: function () {
    return this.source && this.source.type === "xtream" ? Xtream(this.source) : null;
  },

  // ---------------- Logowanie ----------------

  /**
   * Sprawdza dane (z automatycznymi próbami http i M3U) i zapisuje playlistę.
   * opts: { add: true } — kolejna playlista, { id } — zmiana danych istniejącej; wtedy aplikację trzeba uruchomić od nowa.
   * Bez opts (pierwsze logowanie) od razu wczytuje katalog.
   */
  signIn: function (input, opts) {
    opts = opts || {};
    var self = this;
    var p;
    if (input.type === "xtream") {
      if (!input.server || !input.username) return Promise.reject(new Error(t("Uzupełnij adres serwera i login.")));
      p = connectXtream(Object.assign({}, input, { server: normalizeServer(input.server) }), self);
    } else {
      if (!/^https?:\/\//i.test(input.m3uUrl || "")) return Promise.reject(new Error(t("Podaj pełny link do playlisty (http…).")));
      p = Promise.resolve(input);
    }
    if (opts.add || opts.id) {
      return p.then(function (cfg) {
        if (cfg.type !== "m3u") return cfg;
        return fetchM3u(cfg.m3uUrl).then(function (pl) {
          if (!pl.entries.length) throw new Error(t("Playlista jest pusta."));
          return cfg;
        }, function (e) { throw new Error(friendlyError(e)); });
      }).then(function (cfg) {
        setPlaylist(activeProfile().id, savePlaylist({ id: opts.id, name: opts.name || "", source: cfg }));
      });
    }
    return p.then(function (cfg) {
      self.source = cfg;
      self.playlistId = savePlaylist({ id: self.playlistId, name: opts.name || "", source: cfg });
      return self.load(true);
    }).then(function () {
      if (self.error) throw new Error(self.error);
    });
  },

  // ---------------- Katalog ----------------

  load: function (force) {
    var self = this;
    if (!self.source) return Promise.resolve();
    if (self.catalog && !force) return Promise.resolve();
    if (self._loading) return self._loading;
    self.loading = true;
    self.error = null;
    self.emit("loading");
    var cfg = self.source;
    var job;
    if (cfg.type === "xtream") {
      var api = Xtream(cfg);
      job = Promise.all([
        api.login().catch(function () { return null; }),
        api.categories("get_live_categories"),
        api.live(self.settings.liveFormat),
        api.categories("get_vod_categories"),
        api.movies(),
        api.categories("get_series_categories"),
        api.series(),
      ]).then(function (r) {
        if (r[0]) self.account = r[0];
        return {
          liveCategories: r[1],
          live: r[2],
          movieCategories: r[3],
          movies: r[4].sort(function (a, b) { return b.added - a.added; }),
          seriesCategories: r[5],
          series: r[6],
          m3uEpisodes: {},
          epgUrl: null,
        };
      });
    } else {
      job = fetchM3u(cfg.m3uUrl).then(function (pl) {
        if (!pl.entries.length) throw new Error(t("Playlista jest pusta."));
        return catalogFromM3u(pl);
      });
    }
    self._loading = job.then(function (cat) {
      if (self.settings.hideAdult) cat = withoutAdult(cat);
      var radioCats = {};
      cat.liveCategories.forEach(function (c) { if (isRadioName(c.name)) radioCats[c.id] = 1; });
      cat.radioChannels = cat.live.filter(function (ch) { return radioCats[ch.categoryId]; });
      self.fullCatalog = cat;
      self.qIndex = indexQuality(cat.live);
      self.xmltv = null;
      self._xmltvAt = self._shortEmpty = 0;
      self._shortOk = false;
      self.epgCache = {};
      if (cfg.type !== "xtream") self.loadXmltv();
      self.catalog = self.filteredCatalog();
      self.detailCache = {};
    }).catch(function (e) {
      self.error = friendlyError(e);
    }).then(function () {
      self.loading = false;
      self._loading = null;
      self.emit("catalog");
    });
    return self._loading;
  },

  findMovie: function (id) {
    return this.catalog ? this.catalog.movies.find(function (m) { return m.id === id; }) : null;
  },
  findSeries: function (id) {
    return this.catalog ? this.catalog.series.find(function (s) { return s.id === id; }) : null;
  },

  movieDetail: function (movie) {
    var key = "m" + movie.id;
    var self = this;
    if (self.detailCache[key]) return Promise.resolve(self.detailCache[key]);
    var api = self.api();
    var empty = { rating: movie.rating };
    var p = api ? api.movieDetail(movie).catch(function () { return empty; }) : Promise.resolve(empty);
    return p.then(function (d) { self.detailCache[key] = d; return d; });
  },

  seriesDetail: function (series) {
    var key = "s" + series.id;
    var self = this;
    if (self.detailCache[key]) return Promise.resolve(self.detailCache[key]);
    var api = self.api();
    var p;
    if (api) {
      p = api.seriesDetail(series);
    } else {
      var eps = (self.catalog && self.catalog.m3uEpisodes[series.id]) || [];
      var seasons = {};
      eps.forEach(function (e) { (seasons[e.season] || (seasons[e.season] = [])).push(e); });
      Object.keys(seasons).forEach(function (k) { seasons[k].sort(function (a, b) { return a.number - b.number; }); });
      p = Promise.resolve({ seasons: seasons });
    }
    return p.then(function (d) { self.detailCache[key] = d; return d; });
  },

  // ---------------- Program TV ----------------

  /** Program z XMLTV: identyfikator kanału albo "name:nazwa" → lista audycji. */
  xmltv: null,
  _xmltvAt: 0,
  _shortEmpty: 0,
  _shortOk: false,

  hasEpg: function () { return !!(this.api() || this.xmltv || this.xmltvUrl()); },
  xmltvUrl: function () {
    var s = this.source;
    if (!s) return null;
    return s.epgUrl || (s.type === "xtream" ? Xtream(s).xmltvUrl() : this.fullCatalog && this.fullCatalog.epgUrl) || null;
  },

  /** Wczytuje XMLTV w tle (najwyżej raz na 3 godziny). */
  loadXmltv: function () {
    var self = this;
    var url = self.xmltvUrl();
    if (!url || !self.fullCatalog || Date.now() - self._xmltvAt < 3 * 3600000) return;
    self._xmltvAt = Date.now();
    var ids = {}, names = {};
    self.fullCatalog.live.forEach(function (ch) {
      if (ch.epgId) ids[ch.epgId.toLowerCase()] = 1;
      names[nameKey(ch.name)] = 1;
    });
    delete names[""];
    self._xmltvJob = loadXmltv(url, ids, names).then(function (map) {
      self._xmltvJob = null;
      self.xmltv = map;
      self.epgCache = {};
      self.emit("epg");
    }, function () { self._xmltvJob = null; /* serwer nie daje programu */ });
  },

  fromXmltv: function (item) {
    var m = this.xmltv;
    if (!m) return [];
    var list = item.epgId && m[item.epgId.toLowerCase()];
    if (!list) this.variants(item).some(function (v) { list = v.epgId && m[v.epgId.toLowerCase()]; return list; });
    return (list || m["name:" + nameKey(item.title)] || []).filter(function (p) { return p.end > Date.now(); });
  },

  /** Program dla kanału: krótkie EPG z serwera Xtream, a gdy go nie ma — XMLTV. Pamiętane 10 minut. */
  programs: function (item) {
    var self = this;
    if (!item || item.kind !== "live") return Promise.resolve([]);
    var api = self.api();
    if (!api) return (self._xmltvJob || Promise.resolve()).then(function () { return self.fromXmltv(item); });
    var id = item.key.slice(5);
    var c = self.epgCache[id];
    var now = Date.now();
    var fresh = function (list) { return list.filter(function (p) { return p.end > Date.now(); }); };
    if (c && now - c.at < 600000 && (!c.list.length || fresh(c.list).length)) return Promise.resolve(fresh(c.list));
    if (self.epgWait[id]) return self.epgWait[id];
    // serwer uparcie nie podaje programu dla kanałów — nie pytaj o każdy z osobna
    var ask = self._shortEmpty >= 6 && !self._shortOk ? Promise.resolve([]) : api.shortEpg(id, 6).then(fresh).then(function (list) {
      if (list.length) { self._shortOk = true; return list; }
      // ta wersja kanału nie ma programu — sprawdź jedną inną (np. HD zamiast RAW)
      var other = self.variants(item).filter(function (v) { return v.id !== id && v.epgId; })[0];
      return other ? api.shortEpg(other.id, 6).then(fresh, function () { return []; }) : list;
    }).catch(function () { return []; });
    return (self.epgWait[id] = ask.then(function (list) {
      delete self.epgWait[id];
      if (!list.length) {
        if (++self._shortEmpty >= 3) self.loadXmltv();
        list = self.fromXmltv(item);
      } else self._shortOk = true;
      self.epgCache[id] = { at: Date.now(), list: list };
      return list;
    }));
  },
  epgWait: {},

  // ---------------- Ulubione / historia / postęp ----------------

  /** Ten sam kanał w innej jakości to wciąż ten sam ulubiony. */
  sameKey: function (a, b) {
    if (a === b) return true;
    if (!this.settings.groupQuality || a.indexOf("live:") !== 0 || b.indexOf("live:") !== 0) return false;
    var x = this.qIndex.byId[a.slice(5)], y = this.qIndex.byId[b.slice(5)];
    return !!(x && y && x.gk === y.gk);
  },
  isFavorite: function (key) {
    var self = this;
    return this.favorites.some(function (f) { return self.sameKey(f.key, key); });
  },
  toggleFavorite: function (item) {
    var self = this;
    var rest = this.favorites.filter(function (f) { return !self.sameKey(f.key, item.key); });
    var added = rest.length === this.favorites.length;
    this.favorites = added ? [item].concat(rest) : rest;
    store.set(pkey("favorites"), this.favorites);
    return added;
  },
  addRecent: function (item) {
    if (item.kind !== "live" && item.kind !== "radio") return;
    var self = this;
    this.recent = [item].concat(this.recent.filter(function (r) { return !self.sameKey(r.key, item.key); })).slice(0, 30);
    store.set(pkey("recent"), this.recent);
  },
  saveProgress: function (item, pos, dur) {
    if (item.kind === "live" || item.kind === "radio" || !(dur > 0)) return;
    this.progress[item.key] = { item: item, pos: pos, dur: dur, at: Date.now() };
    var keys = Object.keys(this.progress);
    if (keys.length > 300) {
      var self = this;
      keys.sort(function (a, b) { return self.progress[a].at - self.progress[b].at; });
      keys.slice(0, keys.length - 300).forEach(function (k) { delete self.progress[k]; });
    }
    store.set(pkey("progress"), this.progress);
  },
  progressOf: function (key) {
    var p = this.progress[key];
    if (!p) return null;
    return { pos: p.pos, dur: p.dur, at: p.at, item: p.item, fraction: p.dur > 0 ? Math.min(1, p.pos / p.dur) : 0, finished: p.dur > 0 && p.pos >= p.dur * 0.95 };
  },
  clearHistory: function () {
    this.progress = {};
    this.recent = [];
    store.set(pkey("progress"), {});
    store.set(pkey("recent"), []);
  },

  // ---------------- Jakość kanałów ----------------

  /** Wszystkie wersje kanału, od najlepszej. */
  variants: function (item) {
    var ch = item && item.kind === "live" ? this.qIndex.byId[item.key.slice(5)] : null;
    return ch ? this.qIndex.groups[ch.gk] : [];
  },
  /** Wersja do odtworzenia: wybrana ręcznie, a jak nie — według ustawienia jakości. */
  variantFor: function (item) {
    var list = this.variants(item);
    if (!list.length) return null;
    var picked = this.quality[list[0].gk];
    if (!this.settings.groupQuality) return this.qIndex.byId[item.key.slice(5)];
    return pickVariant(list, this.settings.liveQuality, item.ids, picked);
  },
  /** id = null → z powrotem automatycznie. */
  rememberVariant: function (gk, id) {
    if (id) this.quality[gk] = id; else delete this.quality[gk];
    store.set(pkey("quality"), this.quality);
  },

  // ---------------- Jakość filmów ----------------

  /** Wersje tego samego filmu (4K, FHD…), od najlepszej. */
  movieVersions: function (id) {
    var c = this.fullCatalog;
    var m = c && c.movies.find(function (x) { return x.id === id; });
    if (!m) return [];
    if (this._mv && this._mv.cat === this.catalog && this._mv.id === id) return this._mv.list;
    var names = {};
    c.movieCategories.forEach(function (x) { names[x.id] = x.name; });
    this._mv = { cat: this.catalog, id: id, list: movieVersions(m, c.movies, names) };
    return this._mv.list;
  },
  /** Wersja do odtworzenia: wybrana wcześniej, a jak nie — ta, którą otwarto. */
  movieVersionFor: function (id) {
    var list = this.movieVersions(id);
    var picked = list.length ? this.quality[list[0].gk] : null;
    return list.filter(function (v) { return v.id === picked; })[0] || list.filter(function (v) { return v.id === id; })[0] || null;
  },
  /** Miejsce oglądania filmu, niezależnie od wersji. */
  movieProgress: function (id) {
    var self = this, best = this.progressOf("movie:" + id);
    this.movieVersions(id).forEach(function (v) {
      var p = self.progressOf("movie:" + v.id);
      if (p && (!best || p.at > best.at)) best = p;
    });
    return best;
  },
  dropProgress: function (key) {
    if (!this.progress[key]) return;
    delete this.progress[key];
    store.set(pkey("progress"), this.progress);
  },

  // ---------------- Języki ----------------

  /** Katalog po filtrze języków (pozycje dostają pole .lang). */
  filteredCatalog: function () {
    var c = this.fullCatalog;
    if (!c) return null;
    var ov = this.settings.langOverrides || {};
    tagSection("live", c.liveCategories, c.live, ov);
    tagSection("movie", c.movieCategories, c.movies, ov);
    tagSection("series", c.seriesCategories, c.series, ov);
    var f = this.settings.langFilter || {};
    function sect(cats, items, filter) {
      if (!filter || !filter.length) return { cats: cats, items: items };
      var kept = items.filter(function (x) { return passes(filter, x.lang); });
      var used = {};
      kept.forEach(function (x) { used[x.categoryId] = 1; });
      return { cats: cats.filter(function (x) { return used[x.id]; }), items: kept };
    }
    var l = sect(c.liveCategories, c.live, f.live);
    var m = sect(c.movieCategories, c.movies, f.movies);
    var s = sect(c.seriesCategories, c.series, f.series);
    return Object.assign({}, c, {
      liveCategories: l.cats, live: l.items,
      movieCategories: m.cats, movies: m.items,
      seriesCategories: s.cats, series: s.items,
    });
  },

  /** Ponowne przefiltrowanie (bez pobierania playlisty). silent = bez odświeżania ekranu. */
  applyLanguages: function (silent) {
    this.saveSettings();
    if (!this.fullCatalog) return;
    this.catalog = this.filteredCatalog();
    if (!silent) this.emit("catalog");
  },

  /** section: "live" | "movies" | "series" */
  langFilter: function (section) {
    var f = (this.settings.langFilter || {})[section];
    return f && f.length ? f : null;
  },
  setLangFilter: function (section, codes, silent) {
    if (!this.settings.langFilter) this.settings.langFilter = {};
    this.settings.langFilter[section] = codes && codes.length ? codes.slice() : null;
    this.applyLanguages(silent);
  },
  /** Ręczny język kategorii (code = null → automatycznie). */
  setCategoryLang: function (section, catId, code, silent) {
    var ov = this.settings.langOverrides || (this.settings.langOverrides = {});
    var key = sectionPrefix(section) + ":" + catId;
    if (code) ov[key] = code; else delete ov[key];
    this.applyLanguages(silent);
  },
  /** Kategorie i pozycje sekcji przed filtrem. */
  sectionAll: function (section) {
    var c = this.fullCatalog;
    if (!c) return { cats: [], items: [] };
    if (section === "live") return { cats: c.liveCategories, items: c.live };
    if (section === "movies") return { cats: c.movieCategories, items: c.movies };
    return { cats: c.seriesCategories, items: c.series };
  },
  langStats: function (section) {
    return languageCounts(this.sectionAll(section).items);
  },

  // ---------------- Show ----------------

  allShowCandidates: function () {
    var c = this.catalog;
    if (!c) return [];
    return c.movieCategories.map(function (x) { return { key: "movie:" + x.id, id: x.id, name: x.name, isSeries: false }; })
      .concat(c.seriesCategories.map(function (x) { return { key: "series:" + x.id, id: x.id, name: x.name, isSeries: true }; }));
  },
  autoShowKeys: function () {
    return this.allShowCandidates().filter(function (cat) {
      var n = normalize(cat.name);
      return SHOW_WORDS.some(function (w) { return n.indexOf(w) >= 0; });
    }).map(function (c) { return c.key; });
  },
  showCategories: function () {
    var keys = this.settings.showCategories || this.autoShowKeys();
    return this.allShowCandidates().filter(function (c) { return keys.indexOf(c.key) >= 0; });
  },

  // ---------------- Wyszukiwanie ----------------

  search: function (q) {
    var c = this.catalog;
    var n = normalize(q.trim());
    if (!c || n.length < 2) return { live: [], movies: [], series: [] };
    function pick(arr) {
      var out = [];
      for (var i = 0; i < arr.length && out.length < 40; i++) if (normalize(arr[i].name).indexOf(n) >= 0) out.push(arr[i]);
      return out;
    }
    return { live: pick(c.live), movies: pick(c.movies), series: pick(c.series) };
  },
};

function sectionPrefix(section) {
  return section === "movies" ? "movie" : section;
}

var SHOW_WORDS = [
  "show", "program", "reality", "talk", "rozrywk", "entertain", "dokument", "documentar",
  "kabaret", "stand-up", "stand up", "standup", "teleturniej", "quiz", "magazyn", "lifestyle",
  "kulinar", "cooking", "travel", "podroz", "variety", "برامج", "منوعات", "وثائقي", "عروض",
];

// to samo co adultWords w aplikacji na telefon (Repository.kt)
var ADULT = [
  "xxx", "adult", "18+", "+18", "18 +", "+ 18", "(18)", "[18]", "porn", "erotic", "erotik", "erotyk",
  "dla doroslych", "doroslych", "for adults", "playboy", "hustler", "brazzers", "dorcel", "redlight",
  "red light", "private tv", "vivid", "penthouse", "babes", "blue hustler", "xxl tv", "nsfw", "للكبار",
];

/** Treści dla dorosłych są domyślnie ukryte — także w starszych instalacjach (jednorazowo, potem decyduje Ustawienie). */
function migrateAdult() {
  var saved = store.get("settings", {});
  if (saved.adultHiddenByDefault) return {};
  saved.hideAdult = true;
  saved.adultHiddenByDefault = true;
  store.set("settings", saved);
  return { hideAdult: true, adultHiddenByDefault: true };
}

function isAdult(name) {
  var n = normalize(name);
  return ADULT.some(function (w) { return n.indexOf(w) >= 0; });
}

function withoutAdult(c) {
  function split(cats) {
    var blocked = {};
    var kept = cats.filter(function (x) {
      if (isAdult(x.name)) { blocked[x.id] = 1; return false; }
      return true;
    });
    return { kept: kept, blocked: blocked };
  }
  var l = split(c.liveCategories), m = split(c.movieCategories), s = split(c.seriesCategories);
  return Object.assign({}, c, {
    liveCategories: l.kept,
    live: c.live.filter(function (x) { return !l.blocked[x.categoryId] && !isAdult(x.name); }),
    movieCategories: m.kept,
    movies: c.movies.filter(function (x) { return !m.blocked[x.categoryId] && !isAdult(x.name); }),
    seriesCategories: s.kept,
    series: c.series.filter(function (x) { return !s.blocked[x.categoryId] && !isAdult(x.name); }),
  });
}

export function friendlyError(e) {
  if (!e) return t("Wystąpił nieznany błąd.");
  if (e.isHttp && e.status === 0) return e.message === t("Brak połączenia z serwerem")
    ? t("Nie można połączyć się z serwerem. Sprawdź adres (http/https, port) i internet.")
    : e.message;
  return e.message || t("Wystąpił nieznany błąd.");
}

/**
 * Logowanie Xtream z próbami:
 * 1) https:// → http:// (gdy serwer nie obsługuje szyfrowania),
 * 2) gdy logowanie Xtream jest niedostępne — playlista get.php z tymi samymi danymi.
 */
function connectXtream(cfg, self) {
  var servers = [cfg.server];
  if (/^https:\/\//i.test(cfg.server)) servers.push("http://" + cfg.server.slice(8));
  var reachable = null;
  var lastError = null;

  function tryServer(i) {
    if (i >= servers.length) return fallbackM3u();
    var candidate = Object.assign({}, cfg, { server: servers[i] });
    return Xtream(candidate).login().then(function (acc) {
      self.account = acc;
      return candidate;
    }, function (e) {
      lastError = e;
      if (e.auth) throw e;
      if ((e.isHttp && e.status > 0) || e.notXtream || e.notJson) reachable = reachable || servers[i];
      return tryServer(i + 1);
    });
  }

  function fallbackM3u() {
    if (!reachable) throw new Error(friendlyError(lastError));
    var api = Xtream(Object.assign({}, cfg, { server: reachable }));
    var url = api.m3uUrl(self.settings.liveFormat);
    return httpText(url, 60000).then(function (txt) {
      if (txt.replace(/^﻿/, "").trim().indexOf("#EXTM3U") !== 0) throw new Error("x");
      return Object.assign({}, cfg, { type: "m3u", server: reachable, m3uUrl: url, epgUrl: cfg.epgUrl || api.xmltvUrl() });
    }).catch(function () {
      var code = lastError && lastError.isHttp && lastError.status ? " (HTTP " + lastError.status + ")" : "";
      throw new Error(t("Serwer odpowiada, ale nie przyjmuje logowania pod tym adresem{code}. Sprawdź dane i adres serwera albo użyj linku M3U.", { code: code }));
    });
  }

  return tryServer(0);
}
