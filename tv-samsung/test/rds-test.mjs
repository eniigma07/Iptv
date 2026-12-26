// Test RDS bez sieci: node test/rds-test.mjs
import assert from "node:assert";
import { icyReader, parseIcy, cleanTitle, hlsTitle, statusTitle, decodeBytes } from "../src/rds.js";

const meta = (s, enc = "utf8") => { const b = Buffer.from(s, enc); const n = Math.ceil(b.length / 16); return Buffer.concat([Buffer.from([n]), b, Buffer.alloc(n * 16 - b.length)]); };
const audio = (n) => Buffer.alloc(n, 0x55);
const stream = Buffer.concat([audio(1000), meta("StreamTitle='Dawid Podsiadło - Małomiasteczkowy';StreamUrl='';"), audio(1000), Buffer.from([0]), audio(1000), meta("StreamTitle='Guns N' Roses - Don't Cry';"), audio(500)]);
for (const metaint of [1000, 0]) for (const size of [1, 7, 333, 99999]) {
  const got = [];
  const feed = icyReader(metaint, (b) => got.push(parseIcy(decodeBytes(b))));
  for (let i = 0; i < stream.length; i += size) feed(new Uint8Array(stream.subarray(i, i + size)));
  assert.deepEqual(got, ["Dawid Podsiadło – Małomiasteczkowy", "Guns N' Roses – Don't Cry"], `metaint=${metaint} fragment=${size}`);
}
assert.equal(decodeBytes(Uint8Array.from([0x9c, 0x77, 0x69, 0x61, 0x74])), "świat");
assert.equal(cleanTitle(" - "), "");
assert.equal(cleanTitle("https://stacja.pl"), "");
assert.equal(hlsTitle('#EXTM3U\n#EXTINF:10,title="Halo",artist="Beyoncé"\na.ts'), "Beyoncé – Halo");
assert.equal(statusTitle({ icestats: { source: { listenurl: "http://x:80/a", title: "Sanah - Szampan" } } }, "/a"), "Sanah – Szampan");
assert.equal(statusTitle({ songtitle: "A - B" }, "/;"), "A – B");
console.log("RDS: wszystko OK");
