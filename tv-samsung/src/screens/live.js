// Telewizja na żywo: kategorie | kanały | program wybranego kanału.
import { esc, formatTime, debounce } from "../util.js";
import { el, img, lazyList, toast, icon } from "../dom.js";
import { nav } from "../nav.js";
import { repo } from "../repo.js";
import { Player } from "../player.js";
import { liveItems, freshLive, qualityTags, catalogGate } from "../items.js";
import { langBar } from "./langs.js";
import { listEpg } from "../rowepg.js";
import { searchField, filterByName } from "./filter.js";
import { t } from "../i18n.js";

var FAV = "__fav", ALL = "__all", RECENT = "__recent";
var selected = ALL;

/** Kolumna kategorii używana na ekranach TV, Filmy, Seriale, Show i Radio. */
export function categoryColumn(container, options, selectedId, onSelect) {
  container.innerHTML = "";
  var change = debounce(function (id) { onSelect(id, false); }, 250);
  var selectedNode = null;
  options.forEach(function (o) {
    var n = el('<div class="cat f" data-group="cats"><span class="cat-name">' + esc(o.name) + "</span>" + (o.count != null ? '<span class="cnt">' + o.count + "</span>" : "") + "</div>");
    if (o.id === selectedId) { n.classList.add("sel"); selectedNode = n; }
    n.onFocus = function () {
      if (container.querySelector(".sel") !== n) {
        var prev = container.querySelector(".sel");
        if (prev) prev.classList.remove("sel");
        n.classList.add("sel");
        change(o.id);
      }
    };
    n.onEnter = function () { onSelect(o.id, true); };
    container.appendChild(n);
  });
  return selectedNode;
}

export function renderLive(main) {
  if (!catalogGate(main)) return;
  var c = repo.catalog;
  main.innerHTML = "";
  var root = el(
    '<div class="cols"><div class="cats scroll"></div>' +
    '<div class="lcol"><div class="chan-list scroll"></div></div>' +
    '<div class="epg-panel"></div></div>'
  );
  main.appendChild(root);
  var catsBox = root.querySelector(".cats");
  var listBox = root.querySelector(".chan-list");
  var panel = root.querySelector(".epg-panel");

  var counts = {};
  var grouped = repo.settings.groupQuality, once = {}, total = 0, all = {};
  c.live.forEach(function (ch) {
    var k = ch.categoryId + "\n" + ch.gk;
    if (!grouped || !all[ch.gk]) { all[ch.gk] = 1; total++; }
    if (grouped && once[k]) return;
    once[k] = 1;
    counts[ch.categoryId] = (counts[ch.categoryId] || 0) + 1;
  });
  var listCache = {};
  var options = [
    { id: FAV, name: "★ " + t("Ulubione") },
    { id: RECENT, name: t("Ostatnio oglądane") },
    { id: ALL, name: t("Wszystkie kanały"), count: total },
  ].concat(c.liveCategories.map(function (x) { return { id: x.id, name: x.name, count: counts[x.id] || 0 }; }));

  function itemsFor(id) {
    if (id === FAV) return repo.favorites.filter(function (f) { return f.kind === "live"; }).map(freshLive);
    if (id === RECENT) return repo.recent.filter(function (f) { return f.kind === "live"; }).map(freshLive);
    if (listCache[id]) return listCache[id];
    var src = id === ALL ? c.live : c.live.filter(function (ch) { return ch.categoryId === id; });
    return (listCache[id] = liveItems(src));
  }

  var showPanel = debounce(function (item) { renderPanel(panel, item); }, 350);

  var find = searchField(function () { show(false); }, function () { return listBox.querySelector(".f"); });
  root.querySelector(".lcol").insertBefore(find.node, listBox);

  function fill(id, focusList) {
    selected = id;
    var o = options.filter(function (x) { return x.id === id; })[0];
    find.label(id === ALL ? t("Szukaj we wszystkich kanałach…") : t("Szukaj w: {name}", { name: o ? o.name : "" }));
    show(focusList);
  }

  function show(focusList) {
    var id = selected;
    var items = filterByName(itemsFor(id), find.query(), function (x) { return x.title + " " + (x.quals || []).join(" "); });
    find.count(items.length);
    if (!items.length && find.query().trim()) {
      listBox.innerHTML = '<div class="empty">' + esc(t("Nic nie znaleziono.")) + "</div>";
      panel.innerHTML = "";
      return;
    }
    if (!items.length) {
      listBox.innerHTML = '<div class="empty">' + (id === FAV ? esc(t("Brak ulubionych kanałów.")) + "<br>" + esc(t("Na liście kanałów naciśnij czerwony przycisk, żeby dodać.")) : esc(t("Brak kanałów."))) + "</div>";
      panel.innerHTML = "";
      return;
    }
    listBox.scrollTop = 0;
    lazyList(listBox, items, function (item, i) {
      var n = el(
        '<div class="row f" data-group="list"><span class="num">' + (i + 1) + "</span>" + img(item.image, item.title, "logo-s") +
        '<div class="name"><span>' + esc(item.title) + '</span><div class="row-epg"></div></div>' + qualityTags(item) +
        (repo.isFavorite(item.key) ? icon("star", "fav") : "") + "</div>"
      );
      n.onFocus = function () { showPanel(item); };
      n.onEnter = function () { Player.play(items, i, -1); };
      n.onKey = function (k) {
        if (k === "back") return find.backFrom(i, 8);
        if (k !== "red") return false;
        var added = repo.toggleFavorite(item);
        var star = n.querySelector(".fav");
        if (added && !star) n.insertAdjacentHTML("beforeend", icon("star", "fav"));
        if (!added && star) star.parentNode.removeChild(star);
        toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
        return true;
      };
      return n;
    });
    listEpg(listBox, items);
    renderPanel(panel, items[0]);
    if (focusList) nav.focus(listBox.querySelector(".f"));
  }

  if (!options.some(function (o) { return o.id === selected; })) selected = ALL; // kategoria ukryta filtrem języków
  categoryColumn(catsBox, options, selected, fill);
  langBar(catsBox, "live", function () { renderLive(main); });
  fill(selected, false);
}

function renderPanel(panel, item) {
  if (!item) { panel.innerHTML = ""; return; }
  panel.innerHTML =
    '<div class="epg-head">' + img(item.image, item.title, "logo-l") + '<div class="epg-name">' + esc(item.title) + "</div></div>" +
    '<div class="epg-body"><div class="muted">' + esc(repo.hasEpg() ? t("Wczytywanie programu…") : t("Ta playlista nie ma programu TV.")) + "</div></div>" +
    '<div class="hint">' + esc(t("OK – oglądaj · czerwony – ulubione")) + "</div>";
  if (!repo.hasEpg()) return;
  repo.programs(item).then(function (list) {
    if (!panel.isConnected && !document.body.contains(panel)) return;
    var body = panel.querySelector(".epg-body");
    if (!body) return;
    if (!list.length) { body.innerHTML = '<div class="muted">' + esc(t("Brak programu dla tego kanału.")) + "</div>"; return; }
    var now = Date.now();
    body.innerHTML = list.slice(0, 5).map(function (p, i) {
      var isNow = p.start <= now && p.end > now;
      var frac = isNow ? Math.round(((now - p.start) / (p.end - p.start)) * 100) : 0;
      return '<div class="prog' + (isNow ? " now" : "") + '"><div class="prog-time">' + formatTime(p.start) + " – " + formatTime(p.end) + "</div>" +
        '<div class="prog-title">' + esc(p.title) + "</div>" +
        (isNow ? '<div class="bar"><div style="width:' + frac + '%"></div></div>' : "") +
        (i === 0 && p.description ? '<div class="prog-desc">' + esc(p.description) + "</div>" : "") + "</div>";
    }).join("");
  });
}
