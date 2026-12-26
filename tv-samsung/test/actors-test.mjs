// Zdjęcia aktorów. Bez sieci: node test/actors-test.mjs · z Wikipedią: node test/actors-test.mjs siec
import assert from "node:assert";
import { parseCast, findPhotos } from "../src/actors.js";
assert.deepEqual(parseCast("Jan Kowalski (Adam), Anna Nowak,Jan Kowalski, , X / Tom Hanks;عادل إمام"), ["Jan Kowalski", "Anna Nowak", "Tom Hanks", "عادل إمام"]);
const reply = (pages, extra = {}) => ({ query: { pages, ...extra } });
const img = (n) => ({ source: "https://upload.wikimedia.org/" + n + ".jpg" });
const urls = [];
const fake = async (url) => {
  urls.push(url); const u = new URL(url), t = u.searchParams.get("titles");
  if (u.host[0] === "e" && !t.includes("(actor)")) return reply([
    { title: "Leonardo DiCaprio", description: "American actor (born 1974)", thumbnail: img("leo") },
    { title: "Elliot Page", description: "Canadian actor", thumbnail: img("page") },
    { title: "Tom Holland", description: "Topics referred to by the same term", pageprops: { disambiguation: "" } },
    { title: "John Smith", description: "English explorer", thumbnail: img("zly") },
    { title: "Selena", description: "1997 film by Gregory Nava", thumbnail: img("plakat") }, { title: "Cezary Pazura", missing: true }],
    { normalized: [{ from: "elliot page", to: "Elliot page" }], redirects: [{ from: "Elliot page", to: "Elliot Page" }] });
  if (u.host[0] === "e") return reply([{ title: "Tom Holland (actor)", description: "English actor", thumbnail: img("tom") }]);
  if (u.host[0] === "p") return reply([{ title: "Cezary Pazura", description: "polski aktor", thumbnail: img("cezary") }]);
  return reply([{ title: "عادل إمام", description: "ممثل مصري", thumbnail: img("adel") }]);
};
const r = await findPhotos(["Leonardo DiCaprio", "elliot page", "Tom Holland", "John Smith", "Selena", "Cezary Pazura", "عادل إمام"], fake);
assert.deepEqual(Object.keys(r).sort(), ["Cezary Pazura", "Leonardo DiCaprio", "Tom Holland", "elliot page", "عادل إمام"].sort());
assert.equal(urls.length, 4); assert(!decodeURIComponent(urls[2]).includes("Tom Holland"));
console.log("aktorzy: wszystko OK");
if (process.argv[2]) {
  const get = async (u) => { const x = await fetch(u, { headers: { "User-Agent": "MojaTV/1.5 (https://github.com/eniigma07/Iptv)" } }); if (!x.ok) throw new Error("HTTP " + x.status); return x.json(); };
  const names = ["Leonardo DiCaprio", "Tom Holland", "Elliot Page", "Zendaya", "Chris Evans", "Millie Bobby Brown", "Cezary Pazura", "Małgorzata Kożuchowska", "Tomasz Kot", "Agnieszka Dygant", "Piotr Adamczyk", "Bogusław Linda", "Danuta Stenka", "Mohamed Henedi", "Mona Zaki", "عادل إمام", "منى زكي", "أحمد حلمي", "Louis Hofmann", "Úrsula Corberó", "Haluk Bilginer", "Nieznany Aktorski"];
  const p = await findPhotos(names, get);
  for (const n of names) console.log((p[n] ? "jest " : "brak ") + n + "  " + (p[n] || ""));
  const first = await fetch(p["Leonardo DiCaprio"], { headers: { "User-Agent": "MojaTV/1.5 (https://github.com/eniigma07/Iptv)" } });
  console.log("obrazek:", first.status, first.headers.get("content-type"), first.headers.get("content-length"));
  assert(Object.keys(p).length >= 15 && first.ok);
}
