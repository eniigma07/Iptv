// Strażnik obrazu na Samsungu: zatrzymany obraz, brak odpowiedzi serwera, zakaz pytania AVPlay przed wczytaniem.
// Wymaga: MOCK_QUALITY=1 node test/mock-server.mjs
const { chromium } = require(process.env.PW_PATH || "playwright");
const assert = require("assert");
const fakeAv = () => {
  let at = 0, st = "NONE", frozen = 0; const log = (window.__av = { urls: [], early: 0, freeze: [], hang: [] });
  const guard = (fn) => (...a) => { if (st !== "PLAYING" && st !== "PAUSED") log.early++; return fn(...a); };
  const hit = (l) => l.some((b) => log.url.endsWith(b));
  window.webapis = { avplay: { open(u) { log.url = u; log.urls.push(u.split("/").pop()); st = "IDLE"; }, close() { st = "NONE"; }, stop() { st = "NONE"; }, setListener() {}, setDisplayRect() {}, setDisplayMethod() {},
    prepareAsync(ok) { if (!hit(log.hang)) setTimeout(ok, 50); }, play() { at = Date.now(); st = "PLAYING"; }, pause() { st = "PAUSED"; }, seekTo: guard((m, ok) => ok()),
    getCurrentTime: guard(() => (hit(log.freeze) ? 5 : Date.now() - at)), getDuration: guard(() => 0), getTotalTrackInfo: guard(() => []), getCurrentStreamInfo: guard(() => []), setSelectTrack() {}, suspend() {}, restore() {} } };
};
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = []; page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(fakeAv);
  await page.addInitScript(() => localStorage.setItem("mojatv.source", JSON.stringify({ type: "xtream", server: "http://localhost:8001", username: "demo", password: "demo" })));
  const ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
  await page.goto("http://localhost:8000/index.html"); await wait(300); await page.keyboard.press("Enter"); await wait(1500);
  await ev(() => document.querySelector('.mi[data-id="live"]').onEnter()); await wait(600);
  const open = async () => { await ev(() => { __av.urls = []; [...document.querySelectorAll(".row")].find((r) => /PL - TVP 1/.test(r.textContent)).onEnter(); }); };
  const urls = () => ev(() => __av.urls.join());
  const back = async () => { await page.keyboard.press("Escape"); await wait(200); if (await ev(() => document.body.classList.contains("playing"))) { await page.keyboard.press("Escape"); await wait(300); } };

  await ev(() => { __av.freeze = ["4000.ts"]; }); await open(); await wait(12500);
  assert.equal(await urls(), "4000.ts,4000.m3u8", "zatrzymany obraz → HLS"); console.log("ok zatrzymany obraz → HLS");
  await wait(21000); await back(); await open(); await wait(500);
  assert.equal(await urls(), "4000.m3u8", "tryb zapamiętany"); console.log("ok tryb zapamiętany dla kanału"); await back();

  await ev(() => { __av.freeze = ["4000.ts", "4000.m3u8", "4001.ts", "4001.m3u8"]; }); await open(); await wait(38000);
  assert((await urls()).endsWith("4002.ts"), await urls()); console.log("ok oba formaty stoją → niższa jakość:", await urls()); await back();

  await ev(() => { __av.freeze = []; __av.hang = ["4000.m3u8"]; }); await open(); await wait(22500);
  assert.equal(await urls(), "4000.m3u8,4000.ts"); console.log("ok serwer milczy 20 s → drugi format");
  await ev(() => { __av.urls = []; __av.hang = []; }); for (let i = 0; i < 6; i++) { await page.keyboard.press("ArrowDown"); await wait(90); } await wait(900);
  assert((await ev(() => __av.urls.length)) <= 2, "szybkie przełączanie: " + (await urls())); console.log("ok szybkie przełączanie nie otwiera każdego kanału");
  await page.keyboard.press("Enter"); await wait(300); await ev(() => document.querySelector('.p-btn[data-a="repair"]').onEnter()); await wait(300); assert(/m3u8$/.test(await urls())); console.log("ok przycisk Napraw obraz");
  assert.equal(await ev(() => __av.early), 0, "pytania do AVPlay przed wczytaniem"); console.log("ok żadnych pytań przed wczytaniem");
  console.log("BŁĘDY:", errors.length ? errors : "brak"); await browser.close(); process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
