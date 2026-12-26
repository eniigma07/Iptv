// Języki ścieżek, nagłówki MKV/MP4 (prawdziwe pliki z ffmpeg) i wersje filmów: node test/tracks-test.mjs
import assert from "node:assert"; import fs from "node:fs"; import { execSync } from "node:child_process";
globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.navigator ??= { language: "pl" };
const { trackLang, parseExtra, field, trackRows, readTracks, sizeClass, LANGS } = await import("../src/tracks.js");
const { parseMovie, movieVersions } = await import("../src/quality.js");
const EN = (await import("../src/i18n/en.js")).default, AR = (await import("../src/i18n/ar.js")).default;
for (const n of Object.keys(LANGS)) assert(EN[n] && AR[n], "tłumaczenie: " + n);
assert.equal(trackLang("pol"), "Polski"); assert.equal(trackLang("pt-BR"), "Portugalski (BR)"); assert.equal(trackLang("und"), ""); assert.equal(trackLang("ENG "), "Angielski"); assert.equal(trackLang("xyz"), "XYZ");
assert.equal(field(parseExtra('{"track_lang":"ger","track_num":"4",}'), /lang/i), "ger"); // uszkodzony JSON
assert.equal(field(parseExtra('{"Width":"1920","Height":"804"}'), /^height$/i), "804");
assert.equal(sizeClass({ w: 1920, h: 804 }), "FHD"); assert.equal(sizeClass({ w: 3840, h: 1600 }), "4K"); assert.equal(sizeClass({ w: 1280, h: 536 }), "HD"); assert.equal(sizeClass({ w: 720, h: 576 }), "SD");

const D = "/tmp/tracks-test"; fs.mkdirSync(D, { recursive: true });
fs.writeFileSync(D + "/a.srt", "1\n00:00:00,000 --> 00:00:02,000\nTest\n");
const src = "-f lavfi -i testsrc2=s=640x272:d=3:r=10 -f lavfi -i sine=d=3 -f lavfi -i sine=d=3 -i a.srt -i a.srt -i a.srt -map 0 -map 1 -map 2 -map 3 -map 4 -map 5";
const meta = '-metadata:s:a:0 language=pol -metadata:s:a:1 language=eng -metadata:s:s:0 language=pol -metadata:s:s:1 language=ara -metadata:s:s:2 language=ger';
execSync(`ffmpeg -loglevel error -y ${src} ${meta} -metadata:s:a:0 title="Lektor" -metadata:s:s:0 title="Pełne" -disposition:s:2 forced -c:v mpeg4 -c:a aac -ac:a:1 2 -c:s srt a.mkv && ffmpeg -loglevel error -y ${src} ${meta} -c:v mpeg4 -c:a aac -c:s mov_text late.mp4 && ffmpeg -loglevel error -y -i late.mp4 -map 0 -c copy -movflags +faststart fast.mp4`, { cwd: D });
{ // mp4 ze spisem ścieżek na końcu, za 40 MB obrazu
  const d = fs.readFileSync(D + "/late.mp4"), b = {}; for (let p = 0; p < d.length;) { const k = d.readUInt32BE(p); b[d.toString("latin1", p + 4, p + 8)] = d.subarray(p, p + k); p += k; }
  const h = Buffer.alloc(8); h.writeUInt32BE(40e6 + 8); h.write("mdat", 4); fs.writeFileSync(D + "/late.mp4", Buffer.concat([b.ftyp, h, Buffer.alloc(40e6), b.moov]));
}
let n = 0; const get = async (f, from, len) => { n++; return new Uint8Array(fs.readFileSync(f).subarray(from, from + Math.min(len, 9000))); };
const slice = async (f, from, len) => { n++; return new Uint8Array(fs.readFileSync(f).subarray(from, from + len)); };
for (const f of ["a.mkv", "late.mp4", "fast.mp4"]) for (const g of [slice, get]) {
  n = 0; const x = await readTracks(D + "/" + f, g);
  assert.deepEqual(x.audio.map((a) => a.lang), ["pol", "eng"], f); assert.deepEqual(x.text.map((a) => a.lang), ["pol", "ara", "ger"], f); assert.deepEqual(x.video, { w: 640, h: 272 }, f);
  console.log("ok", f, "zapytań:", n);
}
const mkv = await readTracks(D + "/a.mkv", slice);
const bez = [0, 1, 2].map((i) => ({ index: i + 3, lang: "" }));
assert.deepEqual(trackRows("TEXT", bez, mkv).map((r) => r.name), ["Polski · Pełne", "Arabski", "Niemiecki · wymuszone"]);
assert.deepEqual(trackRows("TEXT", bez.slice(1), mkv).map((r) => r.name + "|" + r.note), ["Napisy 1|język nieoznaczony", "Napisy 2|język nieoznaczony"]);
assert.deepEqual(trackRows("AUDIO", [{ index: 1, lang: "pol", channels: "6" }, { index: 2, lang: "pol" }], null).map((r) => r.name + "|" + r.note), ["Polski|5.1", "Polski (2)|"]);
await assert.rejects(readTracks("x", async () => new Uint8Array(20)));

const M = (id, name, categoryId = "1", lang = "pl") => ({ id: String(id), name, categoryId, lang });
const cats = { 1: "Filmy", 2: "Filmy 4K UHD", 3: "VOD HD" };
const all = [M(1, "PL - Diuna (2021)"), M(2, "PL 4K - Diuna (2021)"), M(3, "PL - Diuna (2021)", "2"), M(4, "PL - Diuna 1080p HEVC (2021)"), M(5, "PL - Diuna (1984)"), M(6, "EN - Diuna (2021)", "1", "en"), M(7, "PL - Diuna: Część druga (2024)"), M(8, "Raw (2016)"), M(9, "UHD (2016)"), M(10, "PL - Raw (2016)")];
const v = (i) => movieVersions(all.find((m) => m.id == i), all, cats).map((x) => x.id + ":" + x.q);
assert.deepEqual(v(1), ["2:4K", "3:4K", "4:FHD HEVC", "1:"]); assert.deepEqual(v(4), v(1)); assert.deepEqual(v(5), ["5:"]); assert.deepEqual(v(7), ["7:"]); assert.deepEqual(v(8), ["8:"]); assert.deepEqual(v(9), ["9:"]);
all.push(M(20, "Łowca (2020)", "1", "pl"), M(21, "Łowca (2020)", "2", "?"), M(22, "Joker (2019)", "1", "pl"), M(23, "Joker (2019)", "1", "ar"), M(24, "Joker 4K (2019)", "2", "?"), M(25, "فيلم الرسالة", "1", "ar"), M(26, "فيلم الرسالة 4K", "2", "ar"));
assert.deepEqual(v(20), ["21:4K", "20:"]); assert.deepEqual(v(21), v(20)); assert.deepEqual(v(22), ["24:4K", "22:"]); assert.deepEqual(v(24), ["24:4K"]); assert.deepEqual(v(25), ["26:4K", "25:"]);
assert.equal(parseMovie("Film ⁴ᴷ HDR").label, "4K HDR");
const big = []; for (let i = 0; i < 100000; i++) big.push(M(100 + i, `PL - Film numer ${i} (20${10 + (i % 15)})`)); const t = Date.now(); movieVersions(big[5], big, cats); console.log("100 tys. filmów:", Date.now() - t, "ms");
console.log("ścieżki i wersje filmów: wszystko OK");
