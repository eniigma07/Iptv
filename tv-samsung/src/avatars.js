// Awatary profili: własne rysunki (zwierzęta morskie i śmieszne postacie), SVG 100×100.
// Kolejność = kolejność w oknie wyboru. Nazwy przez t().

function svg(bg, body) {
  return '<svg class="av" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">' +
    '<rect width="100" height="100" fill="' + bg + '"/>' + body + "</svg>"; // zaokrąglenie robi kafelek
}
// oko: białko + źrenica + błysk
function eye(x, y, r, look) {
  var dx = look || 0;
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/>' +
    '<circle cx="' + (x + dx) + '" cy="' + (y + r * 0.1) + '" r="' + r * 0.55 + '" fill="#1b1f27"/>' +
    '<circle cx="' + (x + dx + r * 0.2) + '" cy="' + (y - r * 0.2) + '" r="' + r * 0.18 + '" fill="#fff"/>';
}
function cheek(x, y) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="3" fill="#ff7a8a" opacity=".55"/>'; }
function bubble(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>'; }

export var AVATARS = [
  { id: "fish", name: "Rybka", svg: function () {
    return svg("#3e8ed0",
      bubble(80, 22, 5) + bubble(88, 34, 3) +
      '<path d="M70 50 L90 34 L86 50 L90 66 Z" fill="#ffd34d"/>' +
      '<ellipse cx="46" cy="50" rx="30" ry="22" fill="#ff7eb6"/>' +
      '<path d="M40 30 Q50 18 60 30 Z" fill="#ffd34d"/>' +
      '<path d="M44 70 Q52 80 58 69 Z" fill="#ffd34d"/>' +
      '<circle cx="52" cy="42" r="3.5" fill="#ffc2dd"/><circle cx="62" cy="50" r="3.5" fill="#ffc2dd"/><circle cx="52" cy="58" r="3.5" fill="#ffc2dd"/>' +
      eye(32, 45, 8, -1) +
      '<path d="M22 58 Q27 62 32 58" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
  } },
  { id: "shark", name: "Rekin", svg: function () {
    return svg("#1f6f9f",
      '<path d="M8 82 Q30 74 50 82 T92 82 V100 H8 Z" fill="#2b8bc4" opacity=".6"/>' +
      '<path d="M80 52 L96 36 L93 56 L97 72 Z" fill="#7d93a8"/>' +
      '<path d="M46 32 L58 10 L64 34 Z" fill="#7d93a8"/>' +
      '<path d="M8 54 Q14 30 50 30 Q78 30 86 52 Q78 72 46 72 Q16 72 8 54 Z" fill="#9fb3c6"/>' +
      '<path d="M10 56 Q20 70 46 70 Q70 70 82 58 Q60 62 40 60 Q22 59 10 56 Z" fill="#eef3f7"/>' +
      '<path d="M16 58 L20 64 L24 58 L28 64 L32 58 L36 64 L40 59" fill="#fff" stroke="#5e7286" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M56 44 Q58 52 54 58 M62 44 Q64 52 60 58" fill="none" stroke="#7d93a8" stroke-width="2.5" stroke-linecap="round"/>' +
      eye(30, 44, 6.5, 1) +
      '<path d="M24 36 L36 39" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>');
  } },
  { id: "octopus", name: "Ośmiornica", svg: function () {
    var legs = "";
    [18, 31, 44, 57, 70, 83].forEach(function (x, i) {
      legs += '<path d="M' + x + ' 60 Q' + (x + (i % 2 ? 6 : -6)) + ' 78 ' + x + ' 90" fill="none" stroke="#a45ad6" stroke-width="9" stroke-linecap="round"/>';
    });
    return svg("#2bb3a3", bubble(84, 18, 4) + legs +
      '<ellipse cx="50" cy="44" rx="34" ry="30" fill="#b86ee8"/>' +
      '<circle cx="38" cy="24" r="4" fill="#d9a6ff"/><circle cx="62" cy="20" r="3" fill="#d9a6ff"/>' +
      eye(38, 46, 9, 1) + eye(62, 46, 9, -1) +
      cheek(28, 60) + cheek(72, 60) +
      '<path d="M44 62 Q50 68 56 62" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>');
  } },
  { id: "crab", name: "Krab", svg: function () {
    return svg("#f5c26b",
      '<path d="M8 92 Q50 80 92 92 V100 H8 Z" fill="#e9a94a"/>' +
      '<path d="M22 60 L8 72 M24 66 L12 82 M78 60 L92 72 M76 66 L88 82" stroke="#d63c3c" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M26 44 L14 28" stroke="#d63c3c" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M74 44 L86 28" stroke="#d63c3c" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M4 22 Q10 8 22 16 L16 24 L24 26 Q18 36 6 30 Z" fill="#e5484d"/>' +
      '<path d="M96 22 Q90 8 78 16 L84 24 L76 26 Q82 36 94 30 Z" fill="#e5484d"/>' +
      '<ellipse cx="50" cy="60" rx="30" ry="20" fill="#e5484d"/>' +
      '<path d="M40 42 L40 30 M60 42 L60 30" stroke="#d63c3c" stroke-width="4"/>' +
      eye(40, 28, 7, 0) + eye(60, 28, 7, 0) +
      '<path d="M40 64 Q50 72 60 64" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>' +
      cheek(32, 62) + cheek(68, 62));
  } },
  { id: "turtle", name: "Żółwik", svg: function () {
    return svg("#6cc6e8",
      '<ellipse cx="22" cy="74" rx="10" ry="6" fill="#7ccf6a"/><ellipse cx="68" cy="76" rx="10" ry="6" fill="#7ccf6a"/>' +
      '<path d="M86 58 L96 62 L86 64 Z" fill="#7ccf6a"/>' +
      '<path d="M20 64 Q22 30 54 30 Q86 30 88 64 Z" fill="#3f9a4a"/>' +
      '<path d="M38 36 L48 48 L60 48 L70 36 M48 48 L44 64 M60 48 L64 64" fill="none" stroke="#2f7a3a" stroke-width="3"/>' +
      '<rect x="18" y="60" width="72" height="8" rx="4" fill="#cfe58f"/>' +
      '<circle cx="16" cy="52" r="14" fill="#7ccf6a"/>' +
      eye(12, 48, 5, -1) +
      '<path d="M8 58 Q12 61 16 58" fill="none" stroke="#1b1f27" stroke-width="2" stroke-linecap="round"/>');
  } },
  { id: "whale", name: "Wieloryb", svg: function () {
    return svg("#8fd3f4",
      '<path d="M50 20 Q46 8 40 10 M50 20 Q54 8 60 10 M50 20 V30" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M76 56 Q92 40 96 50 Q90 56 96 66 Q88 70 76 64 Z" fill="#3a6fb0"/>' +
      '<path d="M8 60 Q8 32 44 32 Q80 32 80 60 Q80 80 44 80 Q8 80 8 60 Z" fill="#4a86c8"/>' +
      '<path d="M10 64 Q20 78 44 78 Q70 78 78 64 Z" fill="#cfe6f7"/>' +
      '<path d="M16 66 H74 M20 71 H70" stroke="#a8cbe6" stroke-width="2"/>' +
      eye(28, 54, 6, 1) + cheek(24, 64) +
      '<path d="M30 64 Q36 68 42 64" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
  } },
  { id: "puffer", name: "Rozdymka", svg: function () {
    var spikes = "";
    for (var i = 0; i < 16; i++) {
      var a = (i / 16) * Math.PI * 2;
      var x1 = 50 + Math.cos(a) * 28, y1 = 52 + Math.sin(a) * 28, x2 = 50 + Math.cos(a) * 38, y2 = 52 + Math.sin(a) * 38;
      spikes += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#e0a91a" stroke-width="4" stroke-linecap="round"/>';
    }
    return svg("#2a9d8f", spikes +
      '<circle cx="50" cy="52" r="30" fill="#ffd34d"/>' +
      '<ellipse cx="50" cy="64" rx="20" ry="12" fill="#fff4c2"/>' +
      eye(40, 46, 8, 1) + eye(60, 46, 8, -1) +
      '<circle cx="50" cy="64" r="5" fill="#e5484d"/>' +
      '<path d="M36 36 L44 40 M64 36 L56 40" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
  } },
  { id: "jelly", name: "Meduza", svg: function () {
    var t = "";
    [30, 40, 50, 60, 70].forEach(function (x, i) {
      t += '<path d="M' + x + ' 56 Q' + (x + (i % 2 ? 6 : -6)) + ' 70 ' + x + ' 80 T' + x + ' 94" fill="none" stroke="#ff9ed0" stroke-width="4" stroke-linecap="round"/>';
    });
    return svg("#3b3f8f", '<circle cx="18" cy="20" r="2" fill="#fff"/><circle cx="84" cy="30" r="2" fill="#fff"/><circle cx="76" cy="12" r="1.5" fill="#fff"/>' + t +
      '<path d="M18 58 Q18 18 50 18 Q82 18 82 58 Q74 52 66 58 Q58 52 50 58 Q42 52 34 58 Q26 52 18 58 Z" fill="#ff7ec0"/>' +
      '<path d="M30 30 Q36 24 44 24" fill="none" stroke="#ffc6e5" stroke-width="4" stroke-linecap="round"/>' +
      eye(40, 40, 7, 0) + eye(60, 40, 7, 0) +
      '<path d="M44 49 Q50 54 56 49" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
  } },
  { id: "robot", name: "Robot", svg: function () {
    return svg("#8e4ec6",
      '<line x1="50" y1="12" x2="50" y2="24" stroke="#cfd6df" stroke-width="4"/><circle cx="50" cy="10" r="5" fill="#ff5a5a"/>' +
      '<rect x="10" y="40" width="8" height="18" rx="3" fill="#9aa5b3"/><rect x="82" y="40" width="8" height="18" rx="3" fill="#9aa5b3"/>' +
      '<rect x="18" y="24" width="64" height="54" rx="14" fill="#cfd6df"/>' +
      '<rect x="26" y="34" width="48" height="26" rx="10" fill="#2a3240"/>' +
      '<circle cx="40" cy="47" r="7" fill="#5fe3ff"/><circle cx="60" cy="47" r="7" fill="#5fe3ff"/>' +
      '<circle cx="42" cy="45" r="2.5" fill="#fff"/><circle cx="62" cy="45" r="2.5" fill="#fff"/>' +
      '<rect x="36" y="66" width="28" height="6" rx="3" fill="#2a3240"/>' +
      '<path d="M40 66 V72 M46 66 V72 M52 66 V72 M58 66 V72" stroke="#cfd6df" stroke-width="2"/>' +
      '<rect x="30" y="82" width="40" height="10" rx="4" fill="#9aa5b3"/>');
  } },
  { id: "monster", name: "Potworek", svg: function () {
    return svg("#f5b84a",
      '<path d="M26 26 L20 8 L36 22 Z M74 26 L80 8 L64 22 Z" fill="#fff6d6"/>' +
      '<path d="M16 90 Q12 30 50 22 Q88 30 84 90 Z" fill="#46c46a"/>' +
      '<circle cx="30" cy="70" r="4" fill="#38a457"/><circle cx="74" cy="56" r="5" fill="#38a457"/><circle cx="68" cy="80" r="3" fill="#38a457"/>' +
      eye(50, 46, 15, 2) +
      '<path d="M32 70 Q50 86 68 70 Z" fill="#7a1f2b"/>' +
      '<path d="M40 71 L43 77 L46 72 M54 72 L57 77 L60 71" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>');
  } },
  { id: "alien", name: "Kosmita", svg: function () {
    return svg("#1d2440",
      '<circle cx="14" cy="16" r="1.8" fill="#fff"/><circle cx="86" cy="22" r="1.5" fill="#fff"/><circle cx="80" cy="84" r="1.8" fill="#fff"/><circle cx="12" cy="76" r="1.4" fill="#fff"/>' +
      '<path d="M34 22 L26 8 M66 22 L74 8" stroke="#8ef06a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="26" cy="8" r="4" fill="#ffe14d"/><circle cx="74" cy="8" r="4" fill="#ffe14d"/>' +
      '<path d="M50 18 Q84 18 82 52 Q80 82 50 88 Q20 82 18 52 Q16 18 50 18 Z" fill="#8ef06a"/>' +
      '<ellipse cx="36" cy="50" rx="10" ry="13" fill="#1b1f27" transform="rotate(-20 36 50)"/>' +
      '<ellipse cx="64" cy="50" rx="10" ry="13" fill="#1b1f27" transform="rotate(20 64 50)"/>' +
      '<circle cx="39" cy="45" r="3" fill="#fff"/><circle cx="67" cy="45" r="3" fill="#fff"/>' +
      '<path d="M42 72 Q50 78 58 72" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>');
  } },
  { id: "cat", name: "Kotek", svg: function () {
    return svg("#d6409f",
      '<path d="M20 40 L22 12 L42 28 Z M80 40 L78 12 L58 28 Z" fill="#ff9e3d"/>' +
      '<path d="M25 34 L26 20 L36 28 Z M75 34 L74 20 L64 28 Z" fill="#ffc2d6"/>' +
      '<ellipse cx="50" cy="54" rx="34" ry="30" fill="#ffae4d"/>' +
      '<path d="M40 26 L42 36 M50 24 V35 M60 26 L58 36" stroke="#e8832a" stroke-width="4" stroke-linecap="round"/>' +
      eye(38, 50, 8, 1) + eye(62, 50, 8, -1) +
      '<path d="M47 62 L53 62 L50 66 Z" fill="#ff6f91"/>' +
      '<path d="M50 66 Q46 72 41 69 M50 66 Q54 72 59 69" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M22 62 L6 60 M22 67 L8 70 M78 62 L94 60 M78 67 L92 70" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' +
      cheek(28, 64) + cheek(72, 64));
  } },
  { id: "ghost", name: "Duszek", svg: function () {
    return svg("#4b3f72",
      '<circle cx="80" cy="20" r="9" fill="#fff6c2"/><circle cx="76" cy="17" r="8" fill="#4b3f72"/>' +
      '<path d="M20 90 V46 Q20 14 50 14 Q80 14 80 46 V90 L70 82 L60 90 L50 82 L40 90 L30 82 Z" fill="#f4f6fb"/>' +
      '<ellipse cx="38" cy="44" rx="6" ry="8" fill="#1b1f27"/><ellipse cx="62" cy="44" rx="6" ry="8" fill="#1b1f27"/>' +
      '<circle cx="40" cy="41" r="2" fill="#fff"/><circle cx="64" cy="41" r="2" fill="#fff"/>' +
      '<ellipse cx="50" cy="62" rx="6" ry="8" fill="#1b1f27"/>' + cheek(30, 56) + cheek(70, 56));
  } },
  { id: "dino", name: "Dinozaur", svg: function () {
    return svg("#ffd9a0",
      '<path d="M30 24 L36 14 L42 24 L48 14 L54 24 L60 16 L64 26" fill="#2f9e8f"/>' +
      '<path d="M20 92 V52 Q20 22 52 22 Q86 22 88 50 Q90 66 70 66 H48 V92 Z" fill="#46c6b4"/>' +
      '<path d="M48 66 H70 Q82 66 86 58" fill="none" stroke="#2f9e8f" stroke-width="3"/>' +
      '<circle cx="78" cy="40" r="2.5" fill="#2f9e8f"/>' +
      eye(46, 40, 9, 2) +
      '<path d="M56 56 Q66 60 76 56" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M60 66 L63 71 L66 66 M70 66 L73 71 L76 66" fill="#fff"/>' +
      '<circle cx="30" cy="70" r="4" fill="#2f9e8f"/><circle cx="36" cy="82" r="3" fill="#2f9e8f"/>');
  } },
  { id: "frog", name: "Żabka", svg: function () {
    return svg("#6cc6e8",
      '<ellipse cx="50" cy="88" rx="44" ry="10" fill="#3f9a4a"/>' +
      '<circle cx="32" cy="34" r="14" fill="#7ccf6a"/><circle cx="68" cy="34" r="14" fill="#7ccf6a"/>' +
      '<ellipse cx="50" cy="60" rx="36" ry="26" fill="#7ccf6a"/>' +
      eye(32, 32, 9, 1) + eye(68, 32, 9, -1) +
      '<path d="M28 62 Q50 82 72 62" fill="#d6405a" stroke="#1b1f27" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M44 72 Q50 66 56 72 Q50 78 44 72 Z" fill="#ff8aa0"/>' + cheek(22, 58) + cheek(78, 58));
  } },
  { id: "owl", name: "Sówka", svg: function () {
    return svg("#2b3a67",
      '<circle cx="89" cy="12" r="6" fill="#fff6c2"/>' +
      '<path d="M20 30 L26 12 L38 26 Z M80 30 L74 12 L62 26 Z" fill="#8a5a3c"/>' +
      '<path d="M18 50 Q18 22 50 22 Q82 22 82 50 V74 Q82 92 50 92 Q18 92 18 74 Z" fill="#a8704a"/>' +
      '<ellipse cx="50" cy="72" rx="20" ry="16" fill="#e8c39e"/>' +
      '<path d="M42 68 Q46 72 50 68 Q54 72 58 68 M40 78 Q45 82 50 78 Q55 82 60 78" fill="none" stroke="#a8704a" stroke-width="2"/>' +
      '<circle cx="36" cy="44" r="13" fill="#f5e6d3"/><circle cx="64" cy="44" r="13" fill="#f5e6d3"/>' +
      eye(36, 44, 8, 1) + eye(64, 44, 8, -1) +
      '<path d="M46 52 L54 52 L50 60 Z" fill="#f5b84a"/>');
  } },
];

export function avatarById(id) {
  for (var i = 0; i < AVATARS.length; i++) if (AVATARS[i].id === id) return AVATARS[i];
  return null;
}

/** Zawartość kafelka profilu: rysunek albo pierwsza litera nazwy. */
export function avatarHtml(avatarId, letter) {
  var a = avatarById(avatarId);
  return a ? a.svg() : "<span>" + letter + "</span>";
}
