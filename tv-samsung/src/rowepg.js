// „Teraz w TV” przy kanałach na listach: pobieramy program tylko dla widocznych pozycji, najwyżej 3 naraz.
import { esc, formatTime } from "./util.js";
import { repo } from "./repo.js";
import { t } from "./i18n.js";

var queue = [], running = 0;

function pump() {
  while (running < 3 && queue.length) {
    var job = queue.shift();
    if (!document.body.contains(job.box)) continue;
    running++;
    (function (j) {
      var done = function () { running--; pump(); };
      repo.programs(j.item).then(function (list) { draw(j.box, list); done(); }, done);
    })(job);
  }
}

export function nowNext(list) {
  var now = Date.now();
  return { cur: list.filter(function (p) { return p.start <= now && p.end > now; })[0], next: list.filter(function (p) { return p.start > now; })[0] };
}

function draw(box, list) {
  var x = nowNext(list), html = "";
  if (x.cur) {
    var pct = Math.round((Date.now() - x.cur.start) / (x.cur.end - x.cur.start) * 100);
    html = '<div class="re-now">' + formatTime(x.cur.start) + "  " + esc(x.cur.title) + '</div><div class="re-bar"><div style="width:' + pct + '%"></div></div>';
  } else if (x.next) html = '<div class="re-now">' + esc(t("Następnie")) + " " + formatTime(x.next.start) + "  " + esc(x.next.title) + "</div>";
  if (box._epg !== html) { box._epg = html; box.innerHTML = html; }
}

/** Prosi o program dla pojedynczego miejsca na ekranie (np. karta na Starcie). */
export function requestEpg(box, item) {
  if (repo.hasEpg() && item.kind === "live") { queue.push({ box: box, item: item }); pump(); }
}

/**
 * Lista z przewijaniem: elementy .row-epg w widocznych wierszach dostają program.
 * Wiersze mają stałą wysokość, więc widoczne wyliczamy z pozycji przewinięcia.
 */
export function listEpg(container, items) {
  var timer = null;
  container._epgItems = items;
  function update() {
    if (!document.body.contains(container) || container._epgItems !== items) { clearInterval(tick); return; }
    var a = container.children[0], b = container.children[1];
    if (!a || !repo.hasEpg()) return;
    var pitch = b ? b.offsetTop - a.offsetTop : 96;
    if (!(pitch > 10)) return;
    var from = Math.max(0, Math.floor((container.scrollTop - a.offsetTop + container.offsetTop) / pitch) - 1);
    var to = Math.min(container.children.length, from + Math.ceil(container.clientHeight / pitch) + 3);
    var wanted = [];
    for (var i = from; i < to; i++) {
      var box = container.children[i] && container.children[i].querySelector(".row-epg");
      if (box && items[i]) wanted.push({ box: box, item: items[i] });
    }
    // to, co zjechało z ekranu, już nie jest potrzebne
    queue = queue.filter(function (j) { return !container.contains(j.box); }).concat(wanted);
    pump();
  }
  function soon() { clearTimeout(timer); timer = setTimeout(update, 250); }
  if (container._epgScroll) container.removeEventListener("scroll", container._epgScroll);
  container._epgScroll = soon;
  container.addEventListener("scroll", soon);
  clearInterval(container._epgTick);
  var tick = container._epgTick = setInterval(update, 60000);
  container._epgUpdate = soon;
  soon();
}

// po wczytaniu XMLTV odśwież widoczne listy
repo.onChange(function (what) {
  if (what !== "epg") return;
  document.querySelectorAll(".chan-list, .p-list-items").forEach(function (c) { if (c._epgUpdate) c._epgUpdate(); });
});
