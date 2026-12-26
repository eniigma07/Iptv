// node test/xmltv-test.mjs
import assert from "node:assert";
import { xmltvParser, xmltvTime, nameKey } from "../src/xmltv.js";
assert.equal(xmltvTime("20261226160000 +0100"), Date.UTC(2026, 11, 26, 15)); assert.equal(xmltvTime("202612261600"), Date.UTC(2026, 11, 26, 16)); assert.equal(xmltvTime("20261226160000 -0330"), Date.UTC(2026, 11, 26, 19, 30));
assert.equal(nameKey("PL - TVP 1 HD"), "tvp1"); assert.equal(nameKey("TVP 1"), "tvp1"); assert.equal(nameKey("[PL] Canal+ Sport 4K"), "canal+sport"); assert.equal(nameKey("AR: قناة الجزيرة HD"), "قناةالجزيرة");
const now = Date.UTC(2026, 11, 26, 15, 30);
const xml = `<?xml version="1.0"?><tv><channel id="TVP1.pl"><display-name lang="pl">TVP 1 HD</display-name></channel><channel id='x&amp;y'><display-name>Polsat</display-name></channel>
<programme start="20261226150000 +0100" stop="20261226160000 +0100" channel="TVP1.pl"><title>Stare</title></programme>
<programme start="20261226160000 +0100" stop="20261226170000 +0100" channel="TVP1.pl"><title lang="pl">Kasia &amp; Tomek</title><desc>Opis</desc></programme>
<programme channel="TVP1.pl" start="20261226170000 +0100" stop="20261226180000 +0100"><title><![CDATA[Wiadomości]]></title></programme>
<programme start="20261228160000 +0100" stop="20261228170000 +0100" channel="TVP1.pl"><title>Za dwa dni</title></programme>
<programme start="20261226160000 +0100" stop="20261226170000 +0100" channel="x&amp;y"><title>Po nazwie</title></programme>
<programme start="20261226160000 +0100" stop="20261226170000 +0100" channel="obcy"><title>Nie</title></programme></tv>`;
for (const size of [1, 13, 200, 9999]) {
  const p = xmltvParser({ "tvp1.pl": 1 }, { polsat: 1, tvp1: 1 }, now);
  for (let i = 0; i < xml.length; i += size) p.feed(xml.slice(i, i + size));
  const r = p.result();
  assert.deepEqual(r["tvp1.pl"].map((x) => x.title), ["Kasia & Tomek", "Wiadomości"]);
  assert.equal(r["name:polsat"][0].title, "Po nazwie"); assert(!r.obcy);
}
// 60 MB: czas i pamięć
const p = xmltvParser({ "tvp1.pl": 1 }, {}, now); const big = xml.replace(/obcy/g, "inny").repeat(40); let t = Date.now(), n = 0;
while (n < 60e6) { p.feed(big); n += big.length; } console.log("60 MB w", Date.now() - t, "ms");
console.log("XMLTV: wszystko OK");
