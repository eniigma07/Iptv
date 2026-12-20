// Profile („Kto ogląda?”): każdy ma własny język aplikacji, ulubione, historię i filtr języków.
// Playlista (źródło) i pozostałe ustawienia są wspólne.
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
var PER_PROFILE = ["favorites", "recent", "progress", "langFilter"];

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

/** Klucz pamięci dla aktywnego profilu, np. "favorites@p2". */
export function pkey(key) {
  return PER_PROFILE.indexOf(key) >= 0 ? key + "@" + activeProfile().id : key;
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
  PER_PROFILE.forEach(function (k) { set(k + "@" + id, null); });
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
