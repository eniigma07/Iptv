// Menu odtwarzacza (na udawanym AVPlay), wyszukiwarki w sekcjach i RDS. Wymaga mock-server.mjs.
// Użycie: PW_PATH=... node test/features-test.cjs <folder_na_zrzuty>
const { chromium } = require(process.env.PW_PATH || "playwright");
const path = require("path"), http = require("http"), assert = require("assert");
const OUT = process.argv[2] || "shots";

// stacja ICY: co 2000 bajtów metadane, tytuł zmienia się po 3 s
const t0 = Date.now();
http.createServer((req, res) => {
  const h = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Content-Type": "audio/mpeg" };
  if (req.method === "OPTIONS") { res.writeHead(204, h); return res.end(); }
  if (req.headers["icy-metadata"]) h["icy-metaint"] = "2000"; // bez Expose-Headers: aplikacja musi sobie poradzić
  res.writeHead(200, h);
  const iv = setInterval(() => {
    res.write(Buffer.alloc(2000, 0x55));
    const s = Buffer.from(`StreamTitle='${Date.now() - t0 > 60000 ? "Sanah - Szampan" : "Dawid Podsiadło - Małomiasteczkowy"}';`);
    const n = Math.ceil(s.length / 16);
    if (h["icy-metaint"]) res.write(Buffer.concat([Buffer.from([n]), s, Buffer.alloc(n * 16 - s.length)]));
  }, 200);
  req.on("close", () => clearInterval(iv));
}).listen(8002);

const fakeAv = () => {
  let pos = 0, playing = false, cb = {}, at = 0;
  const log = (window.__av = { calls: [] });
  const now = () => pos + (playing ? Date.now() - at : 0);
  window.webapis = { avplay: {
    open(u) { log.url = u; pos = 0; playing = false; }, close() {}, stop() { playing = false; }, setListener(l) { cb = l; log.cb = l; },
    setDisplayRect() {}, setDisplayMethod(m) { log.method = m; }, prepareAsync(ok) { setTimeout(ok, 60); },
    play() { at = Date.now(); playing = true; }, pause() { pos = now(); playing = false; },
    seekTo(ms, ok) { log.calls.push(ms); pos = ms; at = Date.now(); setTimeout(ok, 30); },
    getCurrentTime: now, getDuration: () => (/\/live\//.test(log.url) ? 0 : 6353000),
    getTotalTrackInfo: () => [{ index: 0, type: "VIDEO", extra_info: "{}" }, { index: 1, type: "AUDIO", extra_info: '{"language":"pol"}' }, { index: 2, type: "AUDIO", extra_info: '{"language":"eng"}' }, { index: 3, type: "TEXT", extra_info: '{"track_lang":"pol"}' }],
    getCurrentStreamInfo: () => [{ index: log.audio || 1, type: "AUDIO" }], setSelectTrack(t, i) { log[t === "AUDIO" ? "audio" : "text"] = i; }, suspend() {}, restore() {},
  } };
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(fakeAv);
  await page.route(/radio-browser\.info/, (r) => r.fulfill({ json: [
    { stationuuid: "a", name: "Radio Testowe", url_resolved: "http://localhost:8002/radio", tags: "pop,polska", countrycode: "PL" },
    { stationuuid: "b", name: "Radio Drugie", url_resolved: "http://localhost:8002/radio2", tags: "rock", countrycode: "PL" }] }));
  const key = async (k, n = 1, wait = 120) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await page.waitForTimeout(wait); } };
  const shot = (n) => page.screenshot({ path: path.join(OUT, "f-" + n + ".png") });
  const focus = () => page.evaluate(() => { const f = document.querySelector(".focused"); return f ? (f.getAttribute("data-a") || f.getAttribute("placeholder") || f.className + "|" + f.textContent.trim()) : ""; });
  const is = async (want, label) => { const f = await focus(); console.log((f.includes(want) ? "ok   " : "BŁĄD ") + label + " → " + f); assert(f.includes(want), label + ": " + f); };
  const cls = (c) => page.evaluate((x) => document.getElementById("player").classList.contains(x), c);
  const menu = async (id) => { await page.evaluate((x) => { const m = document.querySelector('.mi[data-id="' + x + '"]'); m.onEnter(); }, id); await page.waitForTimeout(700); };

  await page.addInitScript(() => localStorage.setItem("x", "1"));
  await page.goto("http://localhost:8000/index.html");
  await key("Enter", 1, 500);
  await key("ArrowRight"); await key("Enter");
  await page.evaluate(() => { for (const [n, v] of [["server", "localhost:8001"], ["username", "demo"], ["password", "demo"]]) document.querySelector(`input[name=${n}]`).value = v; });
  await key("ArrowDown", 4); await key("Enter", 1, 2500);

  // --- kanały: wyszukiwarka całej sekcji i kategorii ---
  await menu("live");
  await page.evaluate(() => document.querySelector(".cat.sel").classList.contains("focused"));
  await key("ArrowRight"); await is("row", "z kategorii na listę");
  await key("ArrowUp", 4); await is("Szukaj we wszystkich kanałach", "w górę do wyszukiwarki");
  await key("Enter"); await page.keyboard.type("tvp"); await page.waitForTimeout(600);
  await shot("kanaly-szukaj");
  assert.equal(await page.evaluate(() => document.querySelectorAll(".chan-list .row").length), 3);
  await key("Enter", 1, 300); await is("TVP 1 HD", "po zatwierdzeniu pierwszy wynik");
  await key("Escape"); await page.waitForTimeout(100);
  await key("ArrowRight"); await key("ArrowLeft").catch(() => {});
  await page.evaluate(() => { const c = [...document.querySelectorAll(".cat")].find((x) => /^Sport/.test(x.textContent)); c.onFocus(); c.onEnter(); });
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => document.querySelector(".list-search input").placeholder), "Szukaj w: Sport");
  assert.equal(await page.evaluate(() => document.querySelectorAll(".chan-list .row").length), 40);
  await key("ArrowDown", 15, 40); await key("Escape"); await is("Szukaj w: Sport", "Wstecz z głębi listy");
  await key("ArrowDown"); await is("row f focused|1K", "z wyszukiwarki w dół");

  // --- odtwarzacz: kanał ---
  await key("Enter", 1, 500);
  await key("Enter", 1, 200); await is("list", "OK na kanale pokazuje przyciski");
  await shot("menu-kanal");
  await key("ArrowRight"); await is("prev", "przycisk w prawo");
  await key("Escape", 1, 300); assert(!(await cls("osd")), "Wstecz chowa menu");
  const u1 = await page.evaluate(() => __av.url); await key("ArrowDown", 1, 300);
  assert.notEqual(u1, await page.evaluate(() => __av.url), "strzałka zmienia kanał");
  await key("ArrowLeft", 1, 300); await is("p-list-row", "lista kanałów"); await key("Escape", 1, 200);
  await key("Escape", 1, 300); await is("row", "wyjście z odtwarzacza");

  // --- filmy ---
  await menu("movies");
  await page.evaluate(() => document.querySelector(".cat.sel").onEnter()); await page.waitForTimeout(300);
  await key("ArrowUp"); await is("Szukaj we wszystkich filmach", "filmy: wyszukiwarka");
  await key("Enter"); await page.keyboard.type("incep"); await page.waitForTimeout(500); await shot("filmy-szukaj");
  assert.equal(await page.evaluate(() => document.querySelectorAll(".grid .card").length), 1);
  await key("Enter", 1, 300); await key("Enter", 1, 700); await key("Enter", 1, 500);
  await key("ArrowRight", 3, 80); await page.waitForTimeout(700);
  const seeks = await page.evaluate(() => __av.calls); console.log("skoki:", seeks); assert.equal(seeks.length, 1); assert(seeks[0] > 30000 && seeks[0] < 33000);
  await key("ArrowDown", 1, 200); await is("pause", "film: menu"); await shot("menu-film");
  await key("Enter", 1, 200); assert(await cls("paused")); await page.waitForTimeout(7500); assert(await cls("osd"), "na pauzie menu zostaje");
  await key("Enter", 1, 200); assert(!(await cls("paused")));
  await key("ArrowUp"); await is("p-bar", "w górę na pasek"); await key("ArrowRight", 4, 80); await shot("pasek"); await key("ArrowDown"); await is("pause", "z paska na przyciski");
  await key("ArrowRight", 3); await is("audio", "dźwięk"); await key("Enter", 1, 300); await is("Polski", "menu dźwięku"); await shot("menu-dzwiek");
  await key("ArrowDown"); await key("Enter", 1, 300); assert.equal(await page.evaluate(() => __av.audio), 2); await is("audio", "powrót do przycisku");
  await key("ArrowRight"); await key("Enter", 1, 200); await key("ArrowDown"); await key("Enter", 1, 200);
  await page.evaluate(() => __av.cb.onsubtitlechange("4000", "Przykładowe napisy<br>w dwóch liniach")); await page.waitForTimeout(200); await shot("napisy");
  assert(/Przykładowe/.test(await page.evaluate(() => document.querySelector(".p-subs").textContent)));
  await key("Escape", 1, 200); await key("Escape", 1, 400);
  await key("Escape", 1, 300);

  // --- serial ---
  await menu("series");
  await page.evaluate(() => document.querySelector(".card").onEnter()); await page.waitForTimeout(800);
  await key("Enter", 1, 500); await key("ArrowDown", 1, 300); await shot("menu-serial");
  await page.evaluate(() => document.querySelector('.p-btn[data-a="list"]').onEnter()); await page.waitForTimeout(300); await is("S01E01", "lista odcinków"); await shot("odcinki");
  await key("ArrowDown"); await key("Enter", 1, 400);
  assert(/E02/.test(await page.evaluate(() => document.querySelector(".p-sub").textContent)));
  await page.evaluate(() => document.querySelector('.p-btn[data-a="fav"]').onEnter());
  assert(await page.evaluate(() => Object.keys(localStorage).some((k) => /favorites/.test(k) && /"series:7000"/.test(localStorage[k]))), "odcinek → ulubiony serial");
  await key("Escape", 1, 300); await key("Escape", 1, 300);

  // --- radio ---
  await menu("radio"); await page.waitForTimeout(500);
  await page.evaluate(() => document.querySelector(".cat.sel").onEnter()); await page.waitForTimeout(300);
  await key("Enter", 1, 3000); await shot("radio-rds");
  assert.equal(await page.evaluate(() => document.querySelector(".rn-text").textContent), "Dawid Podsiadło – Małomiasteczkowy");
  await key("ArrowRight"); await is("rn-", "przyciski radia"); await page.evaluate(() => document.querySelector(".rn-stop").onEnter()); await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => document.querySelectorAll(".rn-text").length), 0);

  console.log("BŁĘDY:", errors.length ? errors : "brak");
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
