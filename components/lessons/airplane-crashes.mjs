import {parseCsv} from "./csv-workbench.mjs";

const columns = ["Date", "Time", "Operator", "Type", "Aboard", "Fatalities", "Ground"];

function yearOf(value) {
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value);
  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  const [year, month, day] = us ? [us[3], us[1], us[2]].map(Number)
    : iso ? iso.slice(1).map(Number) : [];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() + 1 === month &&
    date.getUTCDate() === day ? year : null;
}

export function readCrashCsv(text) {
  const {headers, records} = parseCsv(text, {maxChars:8_000_000,maxRecords:50_000});
  const positions = columns.map(c => headers.findIndex(h => h.toLowerCase() === c.toLowerCase()));
  const missing = columns.filter((_, i) => positions[i] < 0);
  if (missing.length) throw Error("Missing columns / Thiếu cột: " + missing.join(", "));
  return records.map(row => {
    const [date,time,operator,type,aboard,fatalities,ground] = positions.map(i => row[i]);
    const hour = /^(\d{1,2}):([0-5]\d)$/.exec(time);
    const count = n => /^\d+(?:\.0+)?$/.test(n) && Number.isSafeInteger(Number(n)) ? Number(n) : null;
    return {year:yearOf(date),hour:hour && Number(hour[1])<24 ? Number(hour[1]) : null,
      operator:operator || null,type:type || null,aboard:count(aboard),fatalities:count(fatalities),ground:count(ground)};
  });
}

export function summarizeCrashes(events, {start,end,operator,timed,group,measure}) {
  const query=operator.trim().toLowerCase();
  const filtered=events.filter(e => (!start || (e.year!==null && e.year>=Number(start))) &&
    (!end || (e.year!==null && e.year<=Number(end))) && (!timed || e.hour!==null) &&
    (!query || e.operator?.toLowerCase().includes(query)));
  const groups=new Map();
  let known=0,total=0;
  for (const event of filtered) {
    const value=measure==="events" ? 1 : event[measure];
    if (value===null) continue;
    total+=value; known++;
    const key=event[group]??"Unknown / Không rõ";
    groups.set(key,(groups.get(key)??0)+value);
  }
  const chronological=group==="year" || group==="hour";
  const values=[...groups.entries()].sort(([a,av],[b,bv])=>chronological
    ? (typeof a==="number"?a:Infinity)-(typeof b==="number"?b:Infinity)
    : bv-av || String(a).localeCompare(String(b)));
  return {rows:filtered.length,known,total,values};
}
