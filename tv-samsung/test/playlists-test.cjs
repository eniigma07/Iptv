// Kilka playlist w profilu + jakość kanałów. Wymaga: MOCK_QUALITY=1 node test/mock-server.mjs
const { chromium } = require(process.env.PW_PATH || "playwright");
const path = require("path"), assert = require("assert");
const OUT = process.argv[2] || "shots";
const fakeAv = () => {
  let at = 0; const log = (window.__av = { urls: [], bad: [] });
  window.webapis = { avplay: { open(u) { log.url = u; log.urls.push(u); }, close() {}, stop() {}, setListener() {}, setDisplayRect() {}, setDisplayMethod() {},
    prepareAsync(ok, err) { const u = log.url; setTimeout(() => (log.bad.some((b) => u.includes("/" + b + ".")) ? err({ name: "PLAYER_ERROR_NOT_SUPPORTED_FILE" }) : ok()), 40); },
    play() { at = Date.now(); }, pause() {}, seekTo(m, ok) { ok(); }, getCurrentTime: () => Date.now() - at, getDuration: () => 0, getTotalTrackInfo: () => [],
    getCurrentStreamInfo: () => [{ type: "VIDEO", index: 0, extra_info: '{"Width":"1920","Height":"1080"}' }], setSelectTrack() {}, suspend() {}, restore() {} } };
};
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(fakeAv);
  await page.addInitScript(() => { // stara instalacja z jednym źródłem i ulubionym
    if (localStorage.getItem("mojatv.playlists") || localStorage.getItem("mojatv.test")) return;
    localStorage.setItem("mojatv.test", "1");
    localStorage.setItem("mojatv.source", JSON.stringify({ type: "xtream", server: "http://localhost:8001", username: "demo", password: "demo" }));
    localStorage.setItem("mojatv.profiles", JSON.stringify([{ id: "p1", name: "Marta", lang: "pl", color: "#e5484d" }]));
    localStorage.setItem("mojatv.favorites@p1", JSON.stringify([{ key: "live:4003", kind: "live", title: "PL - TVP 1 HD", url: "x" }]));
  });
  const key = async (k, n = 1, w = 150) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await page.waitForTimeout(w); } };
  const shot = (n) => page.screenshot({ path: path.join(OUT, "p-" + n + ".png") });
  const ev = (f, a) => page.evaluate(f, a);
  const enter = async (sel, text, w = 500) => { await ev(([s, t]) => { const n = [...document.querySelectorAll(s)].find((x) => !t || x.textContent.includes(t)); if (!n) throw new Error("brak " + s + " " + t); n.onEnter(); }, [sel, text]); await page.waitForTimeout(w); };
  const last = () => ev(() => __av.url.split("/").pop());
  const txt = (s) => ev((x) => document.querySelector(x).textContent, s);

  await page.goto("http://localhost:8000/index.html"); await page.waitForTimeout(300);
  await key("Enter", 1, 1500);
  assert.equal(await txt(".pc-name"), "Marta"); assert.equal(await txt(".pc-list"), "localhost");

  // --- jakość: jedna pozycja na kanał ---
  await enter('.mi[data-id="live"]'); await enter(".cat", "PL | HD");
  const rows = () => ev(() => [...document.querySelectorAll(".chan-list .row")].map((r) => r.querySelector(".name > span").textContent + " [" + [...r.querySelectorAll(".qtags i")].map((i) => i.textContent) + "]" + (r.querySelector(".fav") ? "*" : "")));
  console.log(await rows());
  assert.deepEqual((await rows()).sort(), ["PL - Bez wersji []", "PL - Kino [FHD,HD]", "PL - TVP 1 [FHD,HD,SD]*"]);
  await enter(".cat", "Wszystkie kanały"); await shot("znaczniki");
  assert((await rows()).includes("PL - TVP 1 [4K,RAW,FHD]*"));
  await enter(".row", "TVP 1", 600); assert.equal(await last(), "4000.ts", "najwyższa jakość");
  await key("Enter", 1, 300); await enter('.p-btn[data-a="quality"]', "", 300); await shot("menu-jakosci");
  assert.equal(await ev(() => [...document.querySelectorAll(".p-opt")].map((x) => x.querySelectorAll("span")[1].textContent).join()), "Automatycznie,4K,RAW,FHD,HD,SD");
  await enter(".p-opt", "FHD"); assert.equal(await last(), "4002.ts"); assert.equal(await txt(".p-q"), "FHD · 1920×1080"); await shot("odtwarzacz-jakosc");
  await key("Escape", 2, 300);
  await enter(".row", "TVP 1", 500); assert.equal(await last(), "4002.ts", "zapamiętany wybór"); await key("Escape", 1, 300);
  await ev(() => { __av.bad = ["4002"]; }); await enter(".row", "TVP 1", 5000); assert.equal(await last(), "4003.ts", "awaria → niższa jakość");
  await key("Escape", 1, 300); await ev(() => { __av.bad = []; });
  await enter('.mi[data-id="settings"]'); await enter(".opt", "Jakość kanałów"); await enter(".opt", "Jakość kanałów"); await shot("ustawienia");
  await enter('.mi[data-id="live"]'); await enter(".row", "Kino"); assert.equal(await last(), "4005.ts", "limit HD"); await key("Escape", 1, 300);

  // --- druga playlista ---
  await enter(".pcard", ""); await shot("playlisty-1"); await enter(".pl-add", ""); await enter(".tab", "Xtream"); await shot("dodawanie");
  await ev(() => { for (const [n, v] of [["server", "localhost:8001"], ["username", "drugi"], ["password", "zle"], ["plname", "Sport"]]) document.querySelector(`input[name=${n}]`).value = v; });
  await enter(".submit", "", 1000); assert(/login|hasło/i.test(await txt(".login-error"))); assert.equal(await ev(() => JSON.parse(localStorage["mojatv.playlists"]).length), 1);
  await ev(() => { document.querySelector("input[name=password]").value = "demo"; });
  await enter(".submit", "", 3000);
  assert.equal(await txt(".pc-list"), "Sport", "po dodaniu przełącza na nową, bez pytania o profil");
  await enter('.mi[data-id="live"]'); assert.deepEqual(await rows(), ["Kanał z drugiej playlisty []"]);
  assert.equal(await ev(() => localStorage["mojatv.favorites@p1@s2"] || "brak"), "brak");
  await ev(() => document.querySelector(".row").onKey("red")); assert(/live:1000/.test(await ev(() => localStorage["mojatv.favorites@p1@s2"])));

  // --- przełączanie strzałkami ---
  await ev(() => document.querySelector(".mi.active").onFocus); await key("Escape"); await key("ArrowUp", 2);
  assert(await ev(() => document.querySelector(".pcard").classList.contains("focused")), "karta profilu dostępna strzałką w górę");
  await key("Enter", 1, 300); await shot("playlisty-2"); await key("ArrowUp"); await key("Enter", 1, 2500);
  assert.equal(await txt(".pc-list"), "localhost"); assert(/4003/.test(await ev(() => localStorage["mojatv.favorites@p1"])), "ulubione pierwszej zostały");

  // --- inny profil z inną playlistą ---
  await enter(".pcard", ""); await enter(".btn", "Zmień profil"); await enter(".pf-add", "");
  await ev(() => { document.querySelector(".pf-input").value = "Kamil"; }); await enter(".pf-list-btn", "Sport"); await shot("profil-edycja"); await enter(".btn", "Zapisz"); await shot("profile");
  await enter(".pf-tile", "Kamil", 2500); assert.equal(await txt(".pc-name") + "/" + (await txt(".pc-list")), "Kamil/Sport");

  // --- zmiana nazwy i usunięcie aktywnej ---
  await enter(".pcard", ""); await ev(() => document.querySelectorAll(".pl-edit")[1].onEnter()); await page.waitForTimeout(200);
  await ev(() => { document.querySelectorAll(".modal input")[0].value = "Sport 2"; }); await enter(".btn", "Zapisz"); assert(/Sport 2/.test(await txt(".pl-list")));
  await ev(() => document.querySelectorAll(".pl-edit")[1].onEnter()); await enter(".pl-del", ""); await key("Enter", 1, 2500);
  assert.equal(await txt(".pc-list"), "localhost"); assert.equal(await ev(() => localStorage["mojatv.favorites@p1@s2"] || "brak"), "brak");
  console.log("BŁĘDY:", errors.length ? errors : "brak");
  await browser.close(); process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e.message.split("\n").slice(0, 8).join("\n"), e.stack.match(/playlists-test\.cjs:\d+/)); process.exit(1); });
