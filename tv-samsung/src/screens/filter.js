// Pole wyszukiwania nad listą: przeszukuje to, co wybrano po lewej (całą sekcję albo jedną kategorię).
import { esc, normalize, debounce } from "../util.js";
import { el } from "../dom.js";
import { nav } from "../nav.js";

var cache = typeof WeakMap === "function" ? new WeakMap() : null;

function key(obj, name) {
  if (!cache) return normalize(name);
  var k = cache.get(obj);
  if (k === undefined) { k = normalize(name); cache.set(obj, k); }
  return k;
}

/** Zostawia pozycje, których nazwa zawiera wszystkie wpisane słowa. */
export function filterByName(list, query, nameOf) {
  var words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.filter(function (o) {
    var n = key(o, nameOf ? nameOf(o) : o.name);
    return words.every(function (w) { return n.indexOf(w) >= 0; });
  });
}

/**
 * Pole wyszukiwania. onChange() — po zmianie tekstu; firstResult() → element, na który przejść po zatwierdzeniu.
 * Zwraca { node, query(), label(tekst) } — label ustawia podpowiedź i czyści pole.
 */
export function searchField(onChange, firstResult) {
  var node = el('<div class="list-search"><input class="f" data-group="find"><span class="ls-count"></span></div>');
  var input = node.querySelector("input");
  var last = "";
  function run() {
    if (input.value === last) return;
    last = input.value;
    onChange();
  }
  input.oninput = debounce(run, 350);
  input.onSubmit = function () {
    run();
    var f = input.value.trim() && firstResult();
    nav.focus(f || input);
  };
  // w dół zawsze na pierwszy wynik (a nie na zapamiętaną pozycję z głębi listy)
  input.onKey = function (k) {
    var f = k === "down" && firstResult();
    if (f) nav.focus(f);
    return !!f;
  };
  return {
    node: node,
    input: input,
    query: function () { return input.value; },
    count: function (n) { node.querySelector(".ls-count").textContent = input.value.trim() ? String(n) : ""; },
    label: function (text) {
      input.value = "";
      last = "";
      input.setAttribute("placeholder", text);
    },
    /** Wstecz głęboko na liście → najpierw do wyszukiwarki, dopiero potem do menu. */
    backFrom: function (i, limit) {
      if (i < limit) return false;
      nav.focus(input);
      return true;
    },
  };
}
