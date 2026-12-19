// Test rozpoznawania języków: node test/lang-test.mjs
import { taggedLang, hintedLang, tagSection } from "../src/lang.js";
const cases = [
 ["AR - MBC 1","ar"],["PL - TVP 1 HD","pl"],["|AR| Rotana Cinema","ar"],["[PL] Polsat","pl"],["PL: TVN","pl"],["AR| beIN Sports 1","ar"],
 ["VIP PL | Canal+","pl"],["AR 4K - MBC","ar"],["PL HD: TVP Sport","pl"],["PL TVP 1","pl"],["TVP 1 (PL)","pl"],["MBC [AR]","ar"],["Sport | PL","pl"],
 ["ARABIC - Movies","ar"],["Polska | Informacje","pl"],["KSA: SBC","ar"],["EG - Nile TV","ar"],["UK: BBC One","en"],["DE - ARD","de"],
 ["IN TIME - 2011",null],["It - Chapter Two",null],["Spider-Man: No Way Home",null],["Mission: Impossible - Fallout",null],["THE IT CROWD - S01",null],
 ["Avatar (2009)",null],["Fast & Furious 9",null],["UP (2009)",null],["ٌMBC مصر",null],["Zielona Mila (Lektor PL)",null],
 ["AR-Netflix Movies","ar"],["★ PL ★ Kino","pl"],["#AR# Series","ar"],["ar - mbc",null],["Ar - mbc",null],["ARA | Shahid","ar"],
];
let bad=0;
for (const [n,exp] of cases){ const t=taggedLang(n); const ok = t===exp; if(!ok){bad++; console.log("TAG ✗", JSON.stringify(n), "→", t, "expected", exp);} }
const hints=[["قناة الجزيرة","ar"],["Wiadomości","pl"],["MBC 1","ar"],["Rotana Cinema","ar"],["TVP Info","pl"],["Polsat Sport","pl"],["Avatar",null],["Lektor","pl"],["Arabica Coffee",null],["Tvn24","pl"]];
for (const [n,exp] of hints){ const t=hintedLang(n); if(t!==exp){bad++; console.log("HINT ✗",n,t,exp);} }
const cats=[{id:"1",name:"AR | Movies"},{id:"2",name:"PL | Filmy"},{id:"3",name:"VOD Mix"},{id:"4",name:"Netflix"}];
const items=[{name:"IT (2017)",categoryId:"2"},{name:"Batman",categoryId:"1"},{name:"PL - Joker",categoryId:"3"},{name:"AR - Joker",categoryId:"3"},{name:"Joker",categoryId:"3"},{name:"Wiedźmin",categoryId:"4"},{name:"Batman",categoryId:"4"}];
tagSection("movie",cats,items,{"movie:4":"pl"});
console.log(items.map(i=>i.name+"="+i.lang).join(", "), "| cats:", cats.map(c=>c.name+"="+c.lang).join(", "));
for (const [n,e] of [["Radio PL","pl"],["Filmy PL","pl"],["Sport AR","ar"],["Kanał testowy 11",null],["Rocky IV",null],["HBO HD",null],["Canal+ Sport PL","pl"]]) { const t=taggedLang(n); if(t!==e){bad++; console.log("TAG ✗", n, t, e);} }
for (const [n,e] of [["IT (2017)",null],["AR (4K) - MBC","ar"],["US (2019)",null],["PL TVP 1","pl"],["UK BBC One",null],["(AR) MBC","ar"]]) { const t=taggedLang(n); if(t!==e){bad++; console.log("TAG ✗", n, t, e);} }
console.log(bad ? bad + " błędów" : "wszystko OK");
process.exit(bad ? 1 : 0);
