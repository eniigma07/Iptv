// Język aplikacji (z aktywnego profilu): polski (domyślny), angielski, arabski (od prawej do lewej).
// Kluczem tłumaczenia jest polski tekst: t("Ustawienia") → "Settings" / "الإعدادات".
// Zmienne: t("Sezon {n}", { n: 2 }). Brak tłumaczenia → tekst polski.
import { activeProfile } from "./profiles.js";
import EN from "./i18n/en.js";
import AR from "./i18n/ar.js";

var p = activeProfile();
export var LANG = (p && p.lang) || "pl";
export var RTL = LANG === "ar";
/** Strzałka „dalej” w opcjach (po arabsku w lewo). */
export var NEXT = RTL ? "‹" : "›";
var DICT = LANG === "en" ? EN : LANG === "ar" ? AR : null;

export function t(pl, vars) {
  var s = (DICT && DICT[pl]) || pl;
  if (vars) {
    s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  return s;
}

/** Ustawia język i kierunek dokumentu (arabski: od prawej do lewej). */
export function applyDocumentLang() {
  var root = document.documentElement;
  root.setAttribute("lang", LANG);
  root.setAttribute("dir", RTL ? "rtl" : "ltr");
  if (RTL) root.classList.add("rtl");
}

/** Nazwa profilu do wyświetlenia (pierwszy profil bez nazwy → „Profil 1”). */
export function profileName(prof) {
  if (!prof) return "";
  return prof.name || t("Profil {n}", { n: String(prof.id).replace(/\D/g, "") || "1" });
}
