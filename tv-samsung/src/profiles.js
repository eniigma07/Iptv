// Profile („Kto ogląda?”): każdy ma własny język aplikacji, ulubione, historię i filtr języków.
// Playlisty są wspólne dla wszystkich profili, ale każdy profil pamięta, z której korzysta.
// Ulubione, historia i filtr języków są osobne dla każdej pary profil + playlista.
// Celowo bez importów z util.js / i18n.js (żeby nie było zależności cyklicznych).

var PREFIX = "mojatv.";

function get(key, fallback) {
  try {
    var v = localStorage.getItem(PREFIX + key);
    return v == null ? fallback : JSON.parse(v);
  } catch (e) {
    return fallback;
  }
}
function set(key, value) {
  try {
    if (value === undefined || value === null) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (e) { /* pełna pamięć */ }
}

export var APP_LANGS = [
  { code: "pl", name: "Polski" },
  { code: "en", name: "English" },
  { code: "ar", name: "العربية" },
];
export var COLORS = ["#e5484d", "#3e8ed0", "#30a46c", "#f5b84a", "#8e4ec6", "#d6409f"];

/** Dane trzymane osobno dla każdego profilu. */
var PER_PROFILE = ["favorites", "recent", "progress", "langFilter", "quality", "videoFix"];

// Pierwsze uruchomienie po aktualizacji: obecne ulubione, historia i filtr przechodzą do „Profil 1”.
(function ensureProfiles() {
  var list = get("profiles", null);
  if (list && list.length) return;
  var id = "p1";
  set("profiles", [{ id: id, name: "", lang: "pl", color: COLORS[0] }]);
  set("activeProfile", id);
  ["favorites", "recent", "progress"].forEach(function (k) {
    var v = get(k, null);
    if (v != null) set(k + "@" + id, v);
  });
  var settings = get("settings", null);
  if (settings && settings.langFilter) set("langFilter@" + id, settings.langFilter);
})();

export function profiles() {
  return get("profiles", []);
}

export function activeProfile() {
  var list = profiles();
  var id = get("activeProfile", null);
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return list[0];
}

/** Klucz pamięci dla aktywnego profilu i playlisty, np. "favorites@p2" albo "favorites@p2@s3". */
export function pkey(key) {
  return PER_PROFILE.indexOf(key) >= 0 ? key + "@" + activeProfile().id + suffix(activePlaylistId()) : key;
}

/** Pierwsza playlista (s1) zachowuje klucze sprzed wprowadzenia wielu playlist. */
function suffix(playlistId) {
  return !playlistId || playlistId === "s1" ? "" : "@" + playlistId;
}

// ---------------- Playlisty ----------------

// Dotychczasowe jedno źródło staje się pierwszą playlistą.
(function ensurePlaylists() {
  var src = get("source", null);
  if (get("playlists", null) || !src) return;
  set("playlists", [{ id: "s1", name: "", source: src }]);
  set("source", null);
})();

export function playlists() {
  return get("playlists", null) || [];
}

/** Playlista wybrana w profilu (domyślnie: w aktywnym). */
export function activePlaylist(profileId) {
  var list = playlists();
  var id = get("playlist@" + (profileId || activeProfile().id), null);
  return list.filter(function (x) { return x.id === id; })[0] || list[0] || null;
}

export function activePlaylistId(profileId) {
  var p = activePlaylist(profileId);
  return p ? p.id : null;
}

export function setPlaylist(profileId, playlistId) {
  set("playlist@" + profileId, playlistId);
}

/** Zapisuje playlistę; bez id dodaje nową. Zwraca id. */
export function savePlaylist(p) {
  var list = playlists();
  if (!p.id) {
    var n = 1;
    while (list.some(function (x) { return x.id === "s" + n; })) n++;
    p.id = "s" + n;
  }
  var found = false;
  list = list.map(function (x) {
    if (x.id !== p.id) return x;
    found = true;
    return p;
  });
  if (!found) list.push(p);
  set("playlists", list);
  return p.id;
}

export function deletePlaylist(id) {
  // profile, które z niej nie korzystały, zostają przy swojej (także gdy miały tylko domyślną pierwszą)
  profiles().forEach(function (pr) {
    var cur = activePlaylistId(pr.id);
    set("playlist@" + pr.id, cur === id ? null : cur);
    PER_PROFILE.forEach(function (k) { set(k + "@" + pr.id + suffix(id), null); });
  });
  set("playlistSettings@" + id, null);
  set("playlists", playlists().filter(function (x) { return x.id !== id; }));
}

function host(url) {
  return String(url || "").replace(/^https?:\/\//i, "").replace(/[/:?].*$/, "");
}

/** Nazwa do wyświetlenia: własna albo adres serwera. */
export function playlistName(p) {
  if (!p) return "";
  return p.name || host(p.source.server || p.source.m3uUrl) || "IPTV";
}

/** Druga linia: typ i konto. */
export function playlistInfo(p) {
  var s = p.source;
  return s.type === "xtream" ? "Xtream · " + host(s.server) + " · " + s.username : "M3U · " + host(s.m3uUrl);
}

export function saveProfile(p) {
  var list = profiles();
  var found = false;
  list = list.map(function (x) {
    if (x.id === p.id) { found = true; return p; }
    return x;
  });
  if (!found) list.push(p);
  set("profiles", list);
}

export function newProfile(name, lang) {
  var list = profiles();
  var n = 1;
  while (list.some(function (x) { return x.id === "p" + n; })) n++;
  return { id: "p" + n, name: name || "", lang: lang || "pl", color: COLORS[(n - 1) % COLORS.length] };
}

export function deleteProfile(id) {
  var list = profiles().filter(function (x) { return x.id !== id; });
  if (!list.length) return false;
  set("profiles", list);
  PER_PROFILE.forEach(function (k) {
    set(k + "@" + id, null);
    playlists().forEach(function (pl) { set(k + "@" + id + suffix(pl.id), null); });
  });
  set("playlist@" + id, null);
  if (get("activeProfile", null) === id) set("activeProfile", list[0].id);
  return true;
}

export function setActive(id) {
  set("activeProfile", id);
}

/** Profil wybrany w tej sesji (po przeładowaniu aplikacji nie pytamy drugi raz). */
export function chosenThisSession() {
  try { return sessionStorage.getItem(PREFIX + "profileChosen") === "1"; } catch (e) { return false; }
}
export function markChosen(v) {
  try {
    if (v) sessionStorage.setItem(PREFIX + "profileChosen", "1");
    else sessionStorage.removeItem(PREFIX + "profileChosen");
  } catch (e) { /* */ }
}
