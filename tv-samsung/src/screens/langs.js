// Filtr języków: szybkie przyciski nad kategoriami + ekran „Języki i kategorie”.
import { esc } from "../util.js";
import { el, lazyList, toast } from "../dom.js";
import { nav } from "../nav.js";
import { repo } from "../repo.js";
import { FEATURED, NONE, langName } from "../lang.js";
import { t } from "../i18n.js";

var SECTIONS = [
  { id: "live", name: "Kanały" }, // nazwy przez t()
  { id: "movies", name: "Filmy" },
  { id: "series", name: "Seriale" },
];

/**
 * Przyciski „Wszystkie · Arabski · Polski · Więcej…” na górze kolumny kategorii.
 * rerender() — ponowne narysowanie ekranu po zmianie filtra.
 */
export function langBar(catsBox, section, rerender) {
  var filter = repo.langFilter(section) || [];
  var others = filter.filter(function (c) { return FEATURED.indexOf(c) < 0; });
  var chips = [{ code: "all", name: t("Wszystkie"), on: !filter.length }]
    .concat(FEATURED.map(function (c) { return { code: c, name: langName(c), on: filter.indexOf(c) >= 0 }; }))
    .concat([{ code: "more", name: others.length ? t("Więcej (+{n})", { n: others.length }) : t("Więcej…"), on: others.length > 0 }]);
  var bar = el('<div class="lang-bar"><div class="lang-title">' + esc(t("Języki")) + '</div><div class="lang-chips"></div></div>');
  var box = bar.querySelector(".lang-chips");
  chips.forEach(function (c) {
    var n = el('<div class="lang-chip f' + (c.on ? " on" : "") + '" data-group="langs" data-code="' + c.code + '">' + esc(c.name) + "</div>");
    n.onEnter = function () {
      if (c.code === "more") {
        openLanguages(section, function () { redraw("more"); });
        return;
      }
      var next;
      if (c.code === "all") next = null;
      else {
        var cur = (repo.langFilter(section) || []).slice();
        var i = cur.indexOf(c.code);
        if (i >= 0) cur.splice(i, 1); else cur.push(c.code);
        next = cur;
      }
      repo.setLangFilter(section, next, true);
      redraw(c.code);
    };
    box.appendChild(n);
  });
  function redraw(code) {
    rerender();
    var target = document.querySelector('.lang-chip[data-code="' + code + '"]');
    if (target) nav.focus(target);
  }
  catsBox.insertBefore(bar, catsBox.firstChild);

  // menu po lewej leży „wyżej” niż przyciski — kierunki góra/dół między przyciskami a kategoriami ustawiamy wprost
  var chipNodes = box.querySelectorAll(".lang-chip");
  var firstCat = catsBox.querySelector(".cat");
  for (var i = 2; i < chipNodes.length; i++) {
    chipNodes[i].onKey = function (k) {
      if (k !== "down" || !firstCat) return false;
      nav.focus(catsBox.querySelector(".cat.sel") || firstCat);
      return true;
    };
  }
  if (firstCat) {
    firstCat.onKey = function (k) {
      if (k !== "up") return false;
      nav.focus(chipNodes[2]);
      return true;
    };
  }
  return bar;
}

/** Krótki opis filtra, np. „Arabski, Polski” albo „Wszystkie”. */
export function filterLabel(section) {
  var f = repo.langFilter(section);
  if (!f) return t("Wszystkie");
  return f.map(langName).join(", ");
}

/** Ekran „Języki i kategorie”: które języki widać + ręczna poprawka języka kategorii. */
export function openLanguages(section, onDone) {
  if (!repo.fullCatalog) { toast(t("Playlista jeszcze się wczytuje…")); return; }
  section = section || "live";
  var o = el(
    '<div class="detail plain"><div class="detail-content scroll langs-screen"><h1>' + esc(t("Języki i kategorie")) + "</h1>" +
      '<div class="row-btns sect-tabs"></div>' +
      "<h2>" + esc(t("Pokazuj języki")) + "</h2>" +
      '<p class="muted small">' + esc(t("OK zaznacza lub odznacza język. Gdy nic nie jest zaznaczone, widać wszystko.")) + "</p>" +
      '<div class="checks langs-list"></div>' +
      "<h2>" + esc(t("Język kategorii")) + "</h2>" +
      '<p class="muted small">' + esc(t("Gdy kategoria ma zły język (albo żaden), wybierz ją i naciskaj OK: Automatycznie → Arabski → Polski → Bez oznaczenia.")) + " " +
        esc(t("Filmy, seriale i kanały bez własnego oznaczenia w nazwie dostają język swojej kategorii.")) + "</p>" +
      '<div class="checks cats-list"></div>' +
    "</div></div>"
  );
  document.getElementById("app").appendChild(o);
  var changed = false;
  function close() {
    nav.pop();
    if (o.parentNode) o.parentNode.removeChild(o);
    if (changed) repo.applyLanguages(true);
    if (onDone) onDone(changed);
  }
  nav.push(o, { onBack: close });

  var tabs = o.querySelector(".sect-tabs");
  var langsBox = o.querySelector(".langs-list");
  var catsBox = o.querySelector(".cats-list");

  SECTIONS.forEach(function (sct) {
    var b = el('<div class="btn f tab" data-s="' + sct.id + '">' + esc(t(sct.name)) + "</div>");
    b.onEnter = function () { section = sct.id; render(); };
    tabs.appendChild(b);
  });

  function render() {
    tabs.querySelectorAll(".tab").forEach(function (b) { b.classList.toggle("sel", b.getAttribute("data-s") === section); });
    renderLangs();
    renderCats();
  }

  function renderLangs() {
    var filter = (repo.langFilter(section) || []).slice();
    langsBox.innerHTML = "";
    repo.langStats(section).forEach(function (l) {
      if (!l.count && FEATURED.indexOf(l.code) < 0) return;
      var on = filter.indexOf(l.code) >= 0;
      var featured = FEATURED.indexOf(l.code) >= 0;
      var n = el(
        '<div class="check f' + (on ? " on" : "") + (featured ? " featured" : "") + '"><span class="box"></span><span>' + esc(l.name) +
        (featured ? ' <em class="star">★</em>' : "") + (l.code === NONE ? ' <em class="hint-txt">(' + esc(t("nie rozpoznano języka")) + ")</em>" : "") +
        "</span><small>" + l.count + "</small></div>"
      );
      n.onEnter = function () {
        var f = (repo.langFilter(section) || []).slice();
        var i = f.indexOf(l.code);
        if (i >= 0) f.splice(i, 1); else f.push(l.code);
        repo.setLangFilter(section, f, true);
        changed = true;
        n.classList.toggle("on", i < 0);
      };
      langsBox.appendChild(n);
    });
  }

  function renderCats() {
    var all = repo.sectionAll(section);
    var counts = {};
    all.items.forEach(function (x) { counts[x.categoryId] = (counts[x.categoryId] || 0) + 1; });
    var prefix = section === "movies" ? "movie:" : section + ":";
    lazyList(catsBox, all.cats, function (cat) {
      var n = el('<div class="check cat-lang f"><span class="cl-name"></span><small class="cl-count"></small><b class="cl-lang"></b></div>');
      n.querySelector(".cl-name").textContent = cat.name;
      n.querySelector(".cl-count").textContent = counts[cat.id] || 0;
      function label() {
        var manual = (repo.settings.langOverrides || {})[prefix + cat.id];
        var lang = manual || cat.autoLang || NONE;
        var b = n.querySelector(".cl-lang");
        b.textContent = langName(lang) + (manual ? " ✎" : " · " + t("auto"));
        b.className = "cl-lang" + (manual ? " manual" : "") + (lang === "ar" || lang === "pl" ? " hl" : "");
      }
      label();
      n.onEnter = function () {
        var cycle = [null, "ar", "pl", NONE];
        var cur = (repo.settings.langOverrides || {})[prefix + cat.id] || null;
        var next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
        repo.setCategoryLang(section, cat.id, next, true);
        changed = true;
        label();
        renderLangs(); // liczby języków się zmieniły
      };
      return n;
    }, 40);
  }

  render();
  nav.focus(tabs.querySelector('.tab[data-s="' + section + '"]'));
}
