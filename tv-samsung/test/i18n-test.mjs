// Sprawdza, czy każdy tekst t("…") ma tłumaczenie angielskie i arabskie: node test/i18n-test.mjs
import fs from "node:fs";
import path from "node:path";
import EN from "../src/i18n/en.js";
import AR from "../src/i18n/ar.js";

const dir = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "src");
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== "i18n") walk(p); } else if (f.endsWith(".js")) files.push(p);
  }
})(dir);
const keys = new Set();
for (const f of files) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) keys.add(m[1]);
}
let bad = 0;
for (const k of keys) {
  for (const [name, d] of [["EN", EN], ["AR", AR]]) {
    if (!d[k]) { bad++; console.log(name + " brak:", k); }
    else {
      const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
      if (vars(k) !== vars(d[k])) { bad++; console.log(name + " zmienne różne:", k, "→", d[k]); }
    }
  }
}
console.log(keys.size + " tekstów, " + (bad ? bad + " problemów" : "tłumaczenia kompletne"));
process.exit(bad ? 1 : 0);
