// „Kto ogląda?” — wybór, dodawanie i edycja profili.
import { esc } from "../util.js";
import { el, icon, confirmDialog } from "../dom.js";
import { nav } from "../nav.js";
import { t, profileName } from "../i18n.js";
import { profiles, activeProfile, saveProfile, newProfile, deleteProfile, APP_LANGS, playlists, activePlaylist, setPlaylist, playlistName } from "../profiles.js";
import { AVATARS, avatarHtml } from "../avatars.js";

function langLabel(code) {
  var l = APP_LANGS.filter(function (x) { return x.code === code; })[0];
  return l ? l.name : "Polski";
}

/** onChoose(profile) — wybrany profil. */
export function renderProfiles(container, onChoose) {
  var managing = false;
  container.innerHTML = "";
  var root = el(
    '<div class="profiles"><div class="pf-brand">' + icon("live") + "<span>MojaTV</span></div>" +
    '<h1 class="pf-title"></h1><div class="pf-row"></div>' +
    '<div class="row-btns pf-actions"><div class="btn f pf-manage"></div></div></div>'
  );
  container.appendChild(root);
  var row = root.querySelector(".pf-row");
  var manageBtn = root.querySelector(".pf-manage");

  function render(focusId) {
    root.querySelector(".pf-title").textContent = managing ? t("Zarządzaj profilami") : t("Kto ogląda?");
    manageBtn.textContent = managing ? t("Gotowe") : t("Zarządzaj profilami");
    row.innerHTML = "";
    var list = profiles();
    list.forEach(function (p) {
      var name = profileName(p);
      var n = el(
        '<div class="pf-tile f" data-group="profiles" data-id="' + esc(p.id) + '">' +
          '<div class="pf-avatar"' + (p.avatar ? "" : ' style="background-color:' + esc(p.color || "#e5484d") + '"') + ">" + avatarHtml(p.avatar, esc(name.charAt(0).toUpperCase())) +
          (managing ? '<div class="pf-edit">✎</div>' : "") + "</div>" +
          '<div class="pf-name">' + esc(name) + '</div><div class="pf-lang">' + esc(langLabel(p.lang)) + "</div>" +
          (playlists().length > 1 ? '<div class="pf-lang pf-plist">' + esc(playlistName(activePlaylist(p.id))) + "</div>" : "") + "</div>"
      );
      n.onEnter = function () {
        if (managing) editProfile(p, function (savedId) { render(savedId || p.id); });
        else onChoose(p);
      };
      row.appendChild(n);
    });
    if (list.length < 6) {
      var add = el(
        '<div class="pf-tile pf-add f" data-group="profiles"><div class="pf-avatar"><span>+</span></div>' +
        '<div class="pf-name">' + esc(t("Dodaj profil")) + "</div><div class=\"pf-lang\">&nbsp;</div></div>"
      );
      add.onEnter = function () {
        editProfile(null, function (savedId) { render(savedId); });
      };
      row.appendChild(add);
    }
    var target = focusId && row.querySelector('.pf-tile[data-id="' + focusId + '"]');
    nav.focus(target || row.querySelector(".pf-tile"));
  }

  manageBtn.onEnter = function () {
    managing = !managing;
    render(activeProfile() && activeProfile().id);
    nav.focus(manageBtn);
  };

  render(activeProfile() && activeProfile().id);
}

/** Okno dodawania / edycji profilu. done(id) po zapisaniu albo usunięciu. */
function editProfile(p, done) {
  var isNew = !p;
  var prof = p ? Object.assign({}, p) : newProfile("", "pl");
  var d = el(
    '<div class="modal"><div class="modal-box pf-editor"><h2></h2>' +
      '<input class="f pf-input" data-group="pf-name">' +
      '<div class="pf-label pf-label-av"></div><div class="pf-avatars"></div>' +
      '<div class="pf-label pf-label-lang"></div><div class="row-btns pf-langs"></div>' +
      (playlists().length > 1 ? '<div class="pf-label">' + esc(t("Playlista")) + '</div><div class="row-btns pf-lists"></div>' : "") +
      '<div class="row-btns pf-buttons"></div></div></div>'
  );
  d.querySelector("h2").textContent = isNew ? t("Nowy profil") : t("Edytuj profil");
  var input = d.querySelector("input");
  input.placeholder = t("Nazwa profilu");
  input.value = p ? p.name || "" : "";
  input.onSubmit = function () {
    nav.focus(input);
    var l = avBox.querySelector('.pf-av[data-i="0"] span');
    if (l) l.textContent = (input.value.trim().charAt(0) || "?").toUpperCase();
  };
  d.querySelector(".pf-label-lang").textContent = t("Język aplikacji");
  d.querySelector(".pf-label-av").textContent = t("Awatar");

  // awatary: pierwsza litera nazwy (kolor profilu) + rysunki
  var avBox = d.querySelector(".pf-avatars");
  var PER_ROW = 9;
  var choices = [{ id: null, name: t("Litera") }].concat(AVATARS);
  choices.forEach(function (a, i) {
    var letter = esc(((input.value || "").trim().charAt(0) || (p ? profileName(p).charAt(0) : "") || "?").toUpperCase());
    var n = el('<div class="pf-av f" data-i="' + i + '"' + (a.id ? "" : ' style="background-color:' + esc(prof.color || "#e5484d") + '"') + ">" + avatarHtml(a.id, letter) + "</div>");
    if ((prof.avatar || null) === a.id) n.classList.add("sel");
    n.onEnter = function () {
      prof.avatar = a.id;
      avBox.querySelectorAll(".pf-av").forEach(function (x) { x.classList.toggle("sel", x === n); });
    };
    n.onKey = function (k) {
      if (k === "up" && i < PER_ROW) { nav.focus(input); return true; }
      if (k === "down" && i >= choices.length - (choices.length % PER_ROW || PER_ROW)) {
        nav.focus(langs.querySelector(".sel") || langs.querySelector(".btn"));
        return true;
      }
      return false;
    };
    avBox.appendChild(n);
  });
  var langs = d.querySelector(".pf-langs");
  APP_LANGS.forEach(function (l) {
    var b = el('<div class="btn f pf-lang-btn" data-code="' + l.code + '">' + esc(l.name) + "</div>");
    b.onEnter = function () {
      prof.lang = l.code;
      langs.querySelectorAll(".pf-lang-btn").forEach(function (x) { x.classList.toggle("sel", x.getAttribute("data-code") === l.code); });
    };
    if (l.code === (prof.lang || "pl")) b.classList.add("sel");
    langs.appendChild(b);
  });
  var buttons = d.querySelector(".pf-buttons");
  var lists = d.querySelector(".pf-lists");
  var chosenList = isNew ? activePlaylist() : activePlaylist(p.id);
  if (lists) playlists().forEach(function (pl) {
    var b = el('<div class="btn f pf-list-btn' + (pl.id === chosenList.id ? " sel" : "") + '">' + esc(playlistName(pl)) + "</div>");
    b.onEnter = function () {
      chosenList = pl;
      lists.querySelectorAll(".btn").forEach(function (x) { x.classList.toggle("sel", x === b); });
    };
    lists.appendChild(b);
  });
  function button(label, cls, fn) {
    var b = el('<div class="btn f ' + cls + '">' + esc(label) + "</div>");
    b.onEnter = fn;
    buttons.appendChild(b);
    return b;
  }
  document.getElementById("app").appendChild(d);
  function close(id) {
    nav.pop();
    if (d.parentNode) d.parentNode.removeChild(d);
    done(id);
  }
  nav.push(d, { onBack: function () { close(null); } });

  button(t("Zapisz"), "primary", function () {
    prof.name = input.value.trim();
    saveProfile(prof);
    if (chosenList) setPlaylist(prof.id, chosenList.id);
    close(prof.id);
  });
  if (!isNew && profiles().length > 1) {
    button(t("Usuń profil"), "", function () {
      confirmDialog(t("Usunąć profil {name}?", { name: profileName(p) }), t("Ulubione i historia tego profilu zostaną usunięte."), t("Usuń"))
        .then(function (ok) {
          if (ok) {
            deleteProfile(p.id);
            close(null);
          }
        });
    });
  }
  button(t("Anuluj"), "", function () { close(null); });
  // w dół: nazwa → wybrany awatar → wybrany język → Zapisz
  function selectedAvatar() { return avBox.querySelector(".pf-av.sel") || avBox.querySelector(".pf-av"); }
  input.onKey = function (k) {
    if (k !== "down") return false;
    nav.focus(selectedAvatar());
    return true;
  };
  langs.querySelectorAll(".btn").forEach(function (b) {
    b.onKey = function (k) {
      if (k === "down") { nav.focus((lists && lists.querySelector(".sel")) || buttons.querySelector(".btn")); return true; }
      if (k === "up") { nav.focus(selectedAvatar()); return true; }
      return false;
    };
  });
  nav.focus(input);
}
