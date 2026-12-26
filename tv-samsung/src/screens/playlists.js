// Playlisty: przełączanie w ramach profilu, dodawanie, zmiana nazwy i danych, usuwanie.
import { esc } from "../util.js";
import { el, icon, confirmDialog } from "../dom.js";
import { nav } from "../nav.js";
import { repo } from "../repo.js";
import { t, profileName } from "../i18n.js";
import { avatarHtml } from "../avatars.js";
import { Player, Radio } from "../player.js";
import { renderLogin } from "./other.js";
import { activeProfile, playlists, playlistName, playlistInfo, savePlaylist, deletePlaylist, setPlaylist } from "../profiles.js";

/** Po zmianie playlisty aplikacja uruchamia się od nowa z jej danymi (bez pytania o profil). */
function restart() {
  Player.exit();
  Radio.stop();
  location.reload();
}

function modal(html) {
  var d = el('<div class="modal"><div class="modal-box pl-box">' + html + "</div></div>");
  document.getElementById("app").appendChild(d);
  return d;
}

/** onSwitchProfile() — przycisk „Zmień profil”; onClose() — po zamknięciu bez zmian. */
export function openPlaylists(onSwitchProfile, onClose) {
  var me = activeProfile();
  var d = modal('<div class="pl-head"><div class="pl-av"' + (me.avatar ? "" : ' style="background-color:' + esc(me.color || "#e5484d") + '"') + ">" +
    avatarHtml(me.avatar, esc(profileName(me).charAt(0).toUpperCase())) + "</div><div><h2>" + esc(profileName(me)) + '</h2><div class="muted">' + esc(t("Wybierz playlistę dla tego profilu")) +
    '</div></div></div><div class="pl-list scroll"></div><div class="row-btns pl-btns"></div>');
  var list = d.querySelector(".pl-list");
  var btns = d.querySelector(".pl-btns");

  function close() {
    nav.pop();
    d.parentNode.removeChild(d);
  }

  function render(focusId) {
    list.innerHTML = "";
    var target = null;
    playlists().forEach(function (p) {
      var on = p.id === repo.playlistId;
      var row = el('<div class="pl-row"><div class="pl-item f' + (on ? " on" : "") + '" data-id="' + esc(p.id) + '"><span class="dot"></span><div class="pl-txt"><div class="pl-name">' +
        esc(playlistName(p)) + '</div><div class="pl-info">' + esc(playlistInfo(p)) + "</div></div></div>" +
        '<div class="pl-edit f">' + esc(t("Edytuj")) + "</div></div>");
      row.querySelector(".pl-item").onEnter = function () {
        if (on) { close(); if (onClose) onClose(); return; }
        setPlaylist(me.id, p.id);
        restart();
      };
      row.querySelector(".pl-edit").onEnter = function () { editPlaylist(p, function () { render(p.id); }); };
      list.appendChild(row);
      if (p.id === (focusId || repo.playlistId)) target = row.querySelector(".pl-item");
    });
    nav.focus(target || list.querySelector(".f") || btns.querySelector(".f"));
  }

  function button(label, cls, fn) {
    var b = el('<div class="btn f ' + cls + '">' + esc(label) + "</div>");
    b.onEnter = fn;
    btns.appendChild(b);
  }
  button("+ " + t("Dodaj playlistę"), "pl-add", function () { openLogin({ add: true }); });
  if (onSwitchProfile) button(t("Zmień profil"), "", function () { close(); onSwitchProfile(); });
  button(t("Zamknij"), "", function () { close(); if (onClose) onClose(); });

  nav.push(d, { onBack: function () { close(); if (onClose) onClose(); } });
  render();
}

/** Formularz logowania nad bieżącym ekranem. */
function openLogin(opts) {
  var o = el('<div class="detail plain login-over"></div>');
  document.getElementById("app").appendChild(o);
  nav.push(o, { onBack: function () { nav.pop(); o.parentNode.removeChild(o); } });
  renderLogin(o, restart, opts);
}

function editPlaylist(p, done) {
  var d = modal("<h2>" + esc(t("Edytuj playlistę")) + '</h2><div class="muted">' + esc(playlistInfo(p)) + '</div><input class="f" placeholder="' +
    esc(t("Nazwa playlisty, np. Dom albo Sport (opcjonalnie)")) + '"><div class="row-btns"></div>');
  var input = d.querySelector("input");
  var btns = d.querySelector(".row-btns");
  input.value = p.name || "";
  input.onSubmit = function () { nav.focus(input); };
  function close() {
    nav.pop();
    d.parentNode.removeChild(d);
    done();
  }
  function button(label, cls, fn) {
    var b = el('<div class="btn f ' + cls + '">' + esc(label) + "</div>");
    b.onEnter = fn;
    btns.appendChild(b);
  }
  button(t("Zapisz"), "primary", function () {
    p.name = input.value.trim();
    savePlaylist(p);
    close();
  });
  button(t("Zmień dane logowania"), "", function () { openLogin({ edit: p }); });
  button(t("Usuń"), "pl-del", function () {
    confirmDialog(t("Usunąć playlistę {name}?", { name: playlistName(p) }), t("Znikną też ulubione i historia zapisane dla tej playlisty we wszystkich profilach."), t("Usuń")).then(function (ok) {
      if (!ok) return;
      var current = p.id === repo.playlistId;
      deletePlaylist(p.id);
      if (current) restart(); else close();
    });
  });
  button(t("Anuluj"), "", close);
  nav.push(d, { onBack: close });
  nav.focus(input);
}
