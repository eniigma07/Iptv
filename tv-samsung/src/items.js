// Zamiana pozycji z katalogu na elementy do odtwarzania / ulubionych.
import { esc } from "./util.js";
import { el } from "./dom.js";
import { repo } from "./repo.js";
import { nav } from "./nav.js";
import { t } from "./i18n.js";

export function liveItem(ch) {
  return { key: "live:" + ch.id, kind: "live", title: ch.name, url: ch.url, image: ch.logo, epgId: ch.epgId, quals: ch.q ? [ch.q] : [] };
}

/** Kanały → pozycje listy; wersje jakości (4K, FHD, HD…) jednego kanału łączymy w jedną pozycję. */
export function liveItems(channels) {
  if (!repo.settings.groupQuality) return channels.map(liveItem);
  var out = [], seen = {};
  channels.forEach(function (ch) {
    var it = seen[ch.gk];
    if (!it) {
      it = seen[ch.gk] = liveItem(ch);
      it.title = ch.base || ch.name;
      it.ids = [];
      it.found = [];
      out.push(it);
    }
    it.ids.push(ch.id);
    it.found.push(ch);
    if (!it.image && ch.logo) it.image = ch.logo;
  });
  out.forEach(function (it) {
    var quals = [];
    it.found.sort(function (a, b) { return b.rank - a.rank; }).forEach(function (c) { if (c.q && quals.indexOf(c.q) < 0) quals.push(c.q); });
    it.quals = quals;
    delete it.found;
  });
  return out;
}

/** Zapisany kanał (ulubione, ostatnie) z aktualnymi danymi z playlisty. */
export function freshLive(item) {
  var list = repo.variants(item);
  if (!list.length) return item;
  if (!repo.settings.groupQuality) return liveItem(repo.qIndex.byId[item.key.slice(5)]);
  var it = liveItems(list)[0];
  it.key = item.key;
  delete it.ids;
  return it;
}

/** Znaczniki jakości na liście kanałów (najwyżej 3). */
export function qualityTags(item) {
  var q = item.quals || [];
  return q.length ? '<span class="qtags">' + q.slice(0, 3).map(function (x) { return "<i" + (/4K|8K|RAW/.test(x) ? ' class="top"' : "") + ">" + esc(x) + "</i>"; }).join("") + "</span>" : "";
}
export function movieItem(m) {
  return { key: "movie:" + m.id, kind: "movie", title: m.name, url: m.url, image: m.poster };
}
export function seriesItem(s) {
  return { key: "series:" + s.id, kind: "series", title: s.name, url: "", image: s.poster };
}
export function episodeItem(ep, s) {
  var se = "S" + String(ep.season).padStart(2, "0") + "E" + String(ep.number).padStart(2, "0");
  return {
    key: "episode:" + ep.id, kind: "episode", title: s.name, url: ep.url,
    image: ep.image || s.poster, subtitle: se + " · " + ep.title, parentId: s.id,
  };
}
export function radioItem(st) {
  return { key: "radio:" + st.id, kind: "radio", title: st.name, url: st.url, image: st.logo, subtitle: st.tags, country: st.country };
}

/**
 * Pokazuje ekran dopiero po wczytaniu katalogu; w międzyczasie kółko ładowania albo błąd.
 * Zwraca true, jeśli katalog jest gotowy.
 */
export function catalogGate(main, onRetryFocus) {
  if (repo.catalog) return true;
  if (repo.error && !repo.loading) {
    main.innerHTML = "";
    var box = el(
      '<div class="center-msg"><p>' + esc(repo.error) + '</p><div class="row-btns">' +
      '<div class="btn f">' + t("Spróbuj ponownie") + "</div></div></div>"
    );
    box.querySelector(".btn").onEnter = function () { repo.load(true); };
    main.appendChild(box);
    if (onRetryFocus) nav.focusFirst(box);
    return false;
  }
  main.innerHTML = '<div class="center-msg"><div class="spinner"></div><p>' + t("Wczytywanie kanałów, filmów i seriali…") + "</p></div>";
  if (!repo.loading) repo.load();
  return false;
}
