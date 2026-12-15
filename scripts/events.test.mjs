import { getEventState, getEventStateForDay, getEventStateWithOverride, getUpcomingEvents, dayNumber, eventPrePaintScript } from "../src/lib/events.ts";
let fails = 0;
const check = (label, cond) => { console.log((cond ? "PASS" : "FAIL") + " " + label); if (!cond) fails++; };
const at = (y,m,d) => getEventStateForDay(dayNumber(y,m,d));

// 25 Dec 2026: Christmas peak primary, Quaid strip secondary
let s = at(2026,12,25);
check("25Dec primary christmas peak", s.primary?.def.id==="christmas" && s.primary.phase==="peak");
check("25Dec secondary quaid", s.secondary?.def.id==="quaid-e-azam-day");
// 20 Dec: Christmas lead, Quaid lead strip
s = at(2026,12,20);
check("20Dec christmas lead 5d", s.primary?.def.id==="christmas" && s.primary.phase==="lead" && s.primary.daysUntil===5);
check("20Dec quaid strip", s.secondary?.def.id==="quaid-e-azam-day");
// 16 Dec (today-ish): Christmas lead 9d, no strip yet (Quaid lead starts 18th)
s = at(2026,12,16);
check("16Dec christmas lead 9d", s.primary?.def.id==="christmas" && s.primary.daysUntil===9);
check("16Dec no secondary", s.secondary===null);
// 26 Dec: New Year lead primary
s = at(2026,12,26);
check("26Dec new-year lead", s.primary?.def.id==="new-year" && s.primary.phase==="lead" && s.primary.daysUntil===6);
// 1 Jan 2027: New Year peak
s = at(2027,1,1);
check("1Jan new-year peak", s.primary?.def.id==="new-year" && s.primary.phase==="peak");
// 10 Jan: quiet
s = at(2027,1,10);
check("10Jan no event", s.primary===null);
// Eid ul-Fitr 2026-03-20 peak; Pakistan Day 23 Mar lead secondary? Eid tail (21,22) vs Pak lead (16-22): lead rank > tail => Pakistan primary 22nd? check 20th
s = at(2026,3,20);
check("20Mar eid peak", s.primary?.def.id==="eid-ul-fitr" && s.primary.phase==="peak");
// Ramadan start 2026-02-18 peak, 1 Mar sustained tail, Valentine lead overlap check 10 Feb
s = at(2026,2,18);
check("18Feb ramadan peak", s.primary?.def.id==="ramadan" && s.primary.phase==="peak");
s = at(2026,3,1);
check("1Mar ramadan tail (sustained)", s.primary?.def.id==="ramadan" && s.primary.phase==="tail");
// Diwali 2026-11-08 vs Iqbal 9 Nov: diwali peak 8th, iqbal strip
s = at(2026,11,8);
check("8Nov diwali peak + iqbal strip", s.primary?.def.id==="diwali" && s.secondary?.def.id==="iqbal-day");
// Easter 2026 = Apr 5; Mothers (mothering Mar 15, US May 10)
s = at(2026,4,5);
check("5Apr easter peak", s.primary?.def.id==="easter" && s.primary.phase==="peak");
// Thanksgiving 2026 = Nov 26
s = at(2026,11,26);
check("26Nov thanksgiving peak", s.primary?.def.id==="thanksgiving");
// Regression 2026-12-16: real date must read lead/countdown, never peak,
// and must not be flagged preview; the peak copy Abdul saw came from the
// ?event=christmas&phase=peak preview link, which must carry preview=true
// so the UI labels it "Preview — simulated date, not today".
s = getEventState(new Date(2026,11,16));
check("16Dec real state lead 9d, no preview flag", s.primary?.phase==="lead" && s.primary.daysUntil===9 && !s.preview && s.secondary===null);
s = getEventStateWithOverride(new Date(2026,11,16), "christmas", "peak");
check("16Dec christmas peak override is preview", s.preview===true && s.primary?.phase==="peak" && s.secondary?.def.id==="quaid-e-azam-day");
s = getEventStateWithOverride(new Date(2026,11,16), null, null);
check("16Dec no override = real state", !s.preview && s.primary?.phase==="lead" && s.primary.daysUntil===9);
// Override from a quiet date
s = getEventStateWithOverride(new Date(2027,5,15), "christmas", "peak");
check("override christmas peak + quaid strip", s.primary?.def.id==="christmas" && s.primary.phase==="peak" && s.secondary?.def.id==="quaid-e-azam-day");
s = getEventStateWithOverride(new Date(2027,5,15), "new-year", "lead");
check("override new-year lead", s.primary?.def.id==="new-year" && s.primary.phase==="lead");
s = getEventStateWithOverride(new Date(2027,5,15), "bogus", "peak");
check("override bogus falls back to real calendar", s.primary?.def.id==="fathers-day");
// Upcoming from 16 Dec 2026: christmas & quaid same day, christmas first by priority
const up = getUpcomingEvents(new Date(2026,11,16));
check("upcoming[0] christmas 9d", up[0].def.id==="christmas" && up[0].daysUntil===9);
check("upcoming includes eid", up.some(e=>e.def.id==="eid-ul-fitr"));
// Pre-paint script sanity
const script = eventPrePaintScript();
check("prepaint script mentions christmas", script.includes("christmas") && script.length < 6000);
console.log("script bytes:", script.length);

// Simulate pre-paint script against fake DOM for key dates
import vm from "node:vm";
function runPrePaint(date, search="") {
  const attrs = {};
  const sandbox = {
    URLSearchParams,
    location: { search },
    document: { documentElement: { setAttribute: (k,v)=>{attrs[k]=v;} } },
    Date: class extends Date { constructor(...a){ super(...(a.length?a:[date.getTime()])); } },
  };
  vm.createContext(sandbox);
  vm.runInContext(eventPrePaintScript(), sandbox);
  return attrs;
}
let a = runPrePaint(new Date(2026,11,25));
check("prepaint 25Dec christmas peak", a["data-event"]==="christmas" && a["data-event-phase"]==="peak");
a = runPrePaint(new Date(2026,11,16));
check("prepaint 16Dec christmas lead", a["data-event"]==="christmas" && a["data-event-phase"]==="lead");
a = runPrePaint(new Date(2027,0,10));
check("prepaint quiet day no attrs", a["data-event"]===undefined);
a = runPrePaint(new Date(2027,5,15), "?event=new-year&phase=peak");
check("prepaint override new-year peak", a["data-event"]==="new-year" && a["data-event-phase"]==="peak");
console.log("prepaint sim done");

console.log(fails === 0 ? "ALL PASS" : fails + " FAILURES");
process.exit(fails ? 1 : 0);
