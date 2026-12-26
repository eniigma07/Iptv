// Film: języki ścieżek z pliku, przewijanie długiej listy napisów, wersje jakości, prawdziwa rozdzielczość, zdjęcia aktorów.
// Wymaga: bash test/media.sh; MOCK_QUALITY=1 node test/mock-server.mjs · Użycie: node test/film-test.cjs <folder_na_zrzuty>
const { chromium } = require(process.env.PW_PATH || "playwright");
const assert = require("assert"); const OUT = process.argv[2] || "shots";
const fakeAv = () => {
  let at = 0, pos = 0, on = false; const log = (window.__av = { urls: [], seeks: [], sel: [], bad: [], lang: false }); let cb;
  const T = (i, type, e) => ({ index: i, type, extra_info: JSON.stringify(e) });
  window.webapis = { avplay: { open(u) { log.url = u; log.urls.push(u.split("/").pop()); pos = 0; on = false; }, close() {}, stop() { on = false; }, setListener(l) { cb = l; }, setDisplayRect() {}, setDisplayMethod() {},
    prepareAsync(ok, no) { setTimeout(() => (log.bad.some((b) => log.url.includes(b)) ? no({ name: "PLAYER_ERROR_NOT_SUPPORTED_FORMAT" }) : ok()), 60); },
    play() { at = Date.now(); on = true; }, pause() { on = false; }, seekTo(m, ok) { log.seeks.push(m); pos = m; at = Date.now(); setTimeout(ok, 20); },
    getCurrentTime: () => pos + (on ? Date.now() - at : 0), getDuration: () => 6353000,
    getTotalTrackInfo: () => [T(0, "VIDEO", {}), T(1, "AUDIO", { language: "", channels: "6" }), T(2, "AUDIO", { language: "und", channels: "2" })].concat(Array.from({ length: 24 }, (_, i) => T(3 + i, "TEXT", { track_lang: log.lang ? "eng" : "" }))),
    getCurrentStreamInfo: () => [T(0, "VIDEO", log.url.includes("6102") ? { Width: "3840", Height: "1604" } : {}), T(1, "AUDIO", {})], setSelectTrack(t, i) { log.sel.push(t + i); }, suspend() {}, restore() {} } };
};
(async () => {
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  // portrety 2:3 z „głową” przy samej górze
  await page.route(/wikipedia\.org/, (r) => { const t = new URL(r.request().url()).searchParams.get("titles").split("|"); r.fulfill({ json: { query: { pages: t.map((x) => ({ title: x, description: "American actor polski aktor ممثل", thumbnail: { source: "http://localhost:8001/portret/" + x.length } })) } }, headers: { "Access-Control-Allow-Origin": "*" } }); });
  await page.route(/portret/, (r) => r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="330" height="560"><rect width="330" height="560" fill="#456"/><circle cx="165" cy="95" r="85" fill="#fc9"/><rect x="40" y="190" width="250" height="370" fill="#933"/></svg>' }));
  await page.addInitScript(fakeAv);
  await page.addInitScript(() => localStorage.setItem("mojatv.source", JSON.stringify({ type: "xtream", server: "http://localhost:8001", username: "demo", password: "demo" })));
  const ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms), key = async (k, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await wait(60); } };
  const shot = (n) => page.screenshot({ path: OUT + "/v-" + n + ".png" }), txt = (s) => ev((x) => { const e = document.querySelector(x); return e ? e.textContent : null; }, s);
  const rows = () => ev(() => [...document.querySelectorAll(".p-opt")].map((r) => [...r.querySelectorAll(".name,small")].map((x) => x.textContent).join("|")));
  const press = (a) => ev((x) => document.querySelector('.p-btn[data-a="' + x + '"]').onEnter(), a);
  const eq = (a, c, m) => { assert.deepEqual(a, c, m); console.log("ok", m); };
  await page.goto("http://localhost:8000/index.html"); await wait(300); await key("Enter"); await wait(1500);
  await ev(() => document.querySelector('.mi[data-id="movies"]').onEnter()); await wait(700);
  await ev(() => [...document.querySelectorAll(".card")].find((c) => /Diuna SD/.test(c.textContent)).onEnter()); await wait(1500); await shot("opis");
  eq(await txt(".d-quality span"), "Jakość: SD", "przycisk jakości w opisie");
  await ev(() => document.querySelector(".d-quality").onEnter()); await wait(400);
  eq([await txt(".d-quality span"), /3840×1604/.test(await txt(".d-meta"))], ["Jakość: 4K", true], "OK → następna wersja z rozdzielczością");
  await ev(() => document.querySelector(".d-buttons .primary").onEnter()); await wait(1300);
  eq([await ev(() => __av.urls.join()), await txt(".p-q")], ["6102.mkv", "4K · 3840×1604"], "gra 4K, prawdziwa rozdzielczość z telewizora");
  await key("ArrowUp"); await press("subs"); await wait(200); eq((await rows()).slice(0, 3), ["Wyłączone", "Napisy 1|język nieoznaczony", "Napisy 2|język nieoznaczony"], "telewizor nie podał języków"); await key("ArrowDown", 2);
  await wait(3000); const r = await rows(); eq([r.length, r[1], r[2], r[3], r[24]], [25, "Polski", "Angielski", "Arabski", "Polski · Dla niesłyszących"], "języki odczytane z pliku, menu odświeżone");
  eq(await ev(() => document.querySelector(".p-menu .focused .name").textContent), "Angielski", "podświetlenie zostało na miejscu"); await shot("napisy");
  await key("ArrowDown", 22);
  const v = await ev(() => { const f = document.querySelector(".focused").getBoundingClientRect(), o = document.querySelector(".p-opts").getBoundingClientRect(); return [document.querySelector(".focused .name").textContent, f.top >= o.top - 1 && f.bottom <= o.bottom + 1, document.querySelector(".p-menu h3 small").textContent]; });
  eq(v, ["Polski · Dla niesłyszących", true, "25 / 25"], "ostatnie napisy widoczne po przewinięciu"); await shot("napisy-dol");
  await key("Enter"); eq(await ev(() => __av.sel.join()), "TEXT26", "wybrane właściwe napisy");
  await press("subs"); await wait(100); eq(await ev(() => document.querySelector(".p-opt.sel .name").textContent), "Polski · Dla niesłyszących", "zaznaczone wybrane"); await key("Escape");
  await press("audio"); await wait(100); eq(await rows(), ["Polski|5.1", "Angielski|stereo"], "dźwięk z językami"); await shot("dzwiek"); await key("Escape");
  await press("ff"); await press("ff"); await wait(1500);
  await press("quality"); await wait(500); eq(await rows(), ["4K|teraz · 3840×1604", "FHD", "Standard|1280×534", "SD"], "wersje filmu"); await shot("jakosc");
  await ev(() => document.querySelectorAll(".p-opt")[1].onEnter()); await wait(3500);
  eq([await ev(() => __av.urls.slice(-1)[0]), await ev(() => __av.seeks.slice(-1)[0] > 20000), await txt(".p-q")], ["6101.mkv", true, "FHD · 1920×804"], "FHD od tego samego miejsca, rozdzielczość z pliku");
  await ev(() => { __av.bad = ["6103"]; }); await key("ArrowUp"); await press("quality"); await wait(200); await ev(() => document.querySelectorAll(".p-opt")[3].onEnter()); await wait(700);
  eq(await ev(() => __av.urls.slice(-2).join()), "6103.mkv,6101.mkv", "zepsuta wersja → powrót do poprzedniej");
  await wait(300); await ev(() => { __av.urls = []; }); await key("ArrowUp"); await press("quality"); await wait(200); await ev(() => document.querySelectorAll(".p-opt")[2].onEnter()); await wait(4500); await key("ArrowUp"); await press("subs"); await wait(100);
  eq([await ev(() => __av.urls[0]), (await rows())[3], await txt(".p-q")], ["6100.mp4", "Arabski", "FHD · 1920×804"], "mp4 ze spisem ścieżek na końcu pliku");
  await key("Escape"); await key("Escape", 1); await wait(200); if (await ev(() => document.body.classList.contains("playing"))) await key("Escape"); await wait(400);
  const p = await ev(() => { const x = Object.keys(localStorage).filter((k) => /progress/.test(k)).map((k) => Object.keys(JSON.parse(localStorage[k]))); return [x.join(), document.querySelector(".d-buttons .primary").textContent, document.querySelector(".d-quality").textContent]; });
  console.log(p); assert(p[0] === "movie:6100" && /Wznów|Odtwórz/.test(p[1]) && /Standard/.test(p[2])); console.log("ok jeden wpis postępu, wybór zapamiętany");
  await key("Escape"); await wait(300); await ev(() => [...document.querySelectorAll(".card")].find((c) => /Incepcja|Film \d/.test(c.textContent)).onEnter()); await wait(800);
  eq(await txt(".d-quality"), null, "jedna wersja → bez przycisku w opisie");
  await ev(() => document.querySelector(".d-buttons .primary").onEnter()); await wait(600); await key("ArrowUp"); await press("quality"); await wait(200); eq([(await rows()).length, /tylko w tej wersji/.test(await txt(".p-menu"))], [1, true], "w odtwarzaczu informacja o jednej wersji"); await shot("jedna");
  console.log("BŁĘDY:", errors.length ? errors : "brak"); await b.close(); process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error("BŁĄD", e.message, JSON.stringify(e.actual)); process.exit(1); });
