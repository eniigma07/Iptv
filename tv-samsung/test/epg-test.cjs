// Program przy kanałach. Tryb: xtream (zwykły mock), noepg (MOCK_NOEPG=1), m3u (MOCK_GZ=1).
const { chromium } = require(process.env.PW_PATH || "playwright");
const assert = require("assert"), path = require("path");
const MODE = process.argv[2], OUT = process.argv[3] || "shots";
(async () => {
  const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [], api = []; page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => { if (/get_short_epg|xmltv|epg\.xml/.test(r.url())) api.push(r.url().replace(/.*(get_short_epg|xmltv|epg\.xml)/, "$1")); });
  await page.addInitScript((m) => localStorage.setItem("mojatv.source", JSON.stringify(m === "m3u" ? { type: "m3u", m3uUrl: "http://localhost:8001/playlist.m3u" } : { type: "xtream", server: "http://localhost:8001", username: "demo", password: "demo" })), MODE);
  const ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
  await page.goto("http://localhost:8000/index.html"); await wait(300); await page.keyboard.press("Enter"); await wait(1500);
  await ev(() => document.querySelector('.mi[data-id="live"]').onEnter()); await wait(2500);
  const rows = () => ev(() => [...document.querySelectorAll(".chan-list .row")].map((r) => (r.querySelector(".re-now") || {}).textContent || ""));
  let r = await rows(); console.log(MODE, r.slice(0, 5), "zapytania:", api.length); await page.screenshot({ path: path.join(OUT, "epg-" + MODE + ".png") });
  if (MODE === "xtream") {
    assert(r.slice(0, 9).every((x) => /Wiadomości/.test(x))); assert(r.slice(30).every((x) => !x), "tylko widoczne"); assert(api.length < 22, "liczba zapytań " + api.length);
    await ev(() => { document.querySelector(".chan-list").scrollTop = 96 * 40; }); await wait(1500); r = await rows(); assert(r.slice(41, 48).every(Boolean), "po przewinięciu");
    await ev(() => document.querySelectorAll(".chan-list .row")[41].onEnter()); await wait(800); await page.keyboard.press("ArrowLeft"); await wait(1500);
    assert(await ev(() => !!document.querySelector(".p-list-row.current .re-now")), "lista w odtwarzaczu"); await page.screenshot({ path: path.join(OUT, "epg-lista.png") });
  } else assert(/Teleexpress/.test(r[0]) || r.some((x) => /Teleexpress/.test(x)));
  if (MODE === "m3u") assert(/Teleexpress/.test(r[1]), "dopasowanie po nazwie");
  if (MODE === "noepg") assert(api.filter((x) => /short/.test(x)).length <= 12, "nie pyta bez końca: " + api.length);
  console.log("BŁĘDY:", errors.length ? errors : "brak"); await browser.close(); process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(1); });
