// Test rozpoznawania jakości: node test/quality-test.mjs
import assert from "node:assert";
import { parseQuality, indexQuality, pickVariant, variantNames } from "../src/quality.js";
const T = [
  ["PL - TVP 1 HD", "PL - TVP 1", "HD"], ["PL: TVP 1 FHD", "PL: TVP 1", "FHD"], ["PL| TVP 1 4K", "PL| TVP 1", "4K"], ["TVP 1 ᴿᴬᵂ", "TVP 1", "RAW"],
  ["TVP 1ᴴᴰ", "TVP 1", "HD"], ["PL 4K - Canal+ Sport", "PL - Canal+ Sport", "4K"], ["TVN [FHD] HEVC", "TVN", "FHD HEVC"], ["TVN (1080p)", "TVN", "FHD"],
  ["beIN Sports 1 ⁴ᴷ", "beIN Sports 1", "4K"], ["TVP 1 HD RAW", "TVP 1", "RAW"], ["TVP 1 UHD RAW", "TVP 1", "4K RAW"], ["TVN Full HD", "TVN", "FHD"], ["Polsat SD", "Polsat", "SD"],
  ["SD: Sudan TV", "SD: Sudan TV", ""], ["WWE RAW", "WWE RAW", ""], ["TVN 24", "TVN 24", ""], ["4K", "4K", ""], ["HDTV Show", "HDTV Show", ""], ["قناة الجزيرة HD", "قناة الجزيرة", "HD"],
  ["TVN HD 60FPS", "TVN", "HD 60fps"], ["AR | MBC 1 | FHD |", "AR | MBC 1", "FHD"],
];
for (const [n, name, q] of T) { const p = parseQuality(n); assert.equal(p.name, name, n + " → " + p.name); assert.equal(p.label, q, n + " → " + p.label); }
const ch = ["PL - TVP 1 HD", "PL: TVP 1 FHD", "PL| TVP 1 4K", "PL - TVP 1 RAW", "PL - TVP 1 FHD", "PL - TVP 1", "PL - TVP 2 HD", "TVN", "TVN +1"].map((name, i) => ({ id: String(i), name }));
const ix = indexQuality(ch);
assert.equal(Object.keys(ix.groups).length, 4);
const g = ix.groups["pl tvp 1"];
assert.deepEqual(variantNames(g, "Std"), ["4K", "RAW", "FHD", "FHD (2)", "HD", "Std"]);
assert.equal(pickVariant(g, "best").q, "4K"); assert.equal(pickVariant(g, "fhd").q, "FHD"); assert.equal(pickVariant(g, "hd").q, "HD"); assert.equal(pickVariant(g, "sd").q, "");
assert.equal(pickVariant(g, "best", ["0", "1"]).q, "FHD"); assert.equal(pickVariant(g, "best", null, "0").q, "HD"); assert.equal(pickVariant(ix.groups["pl tvp 2"], "sd").q, "HD");
console.log("jakość: wszystko OK");
