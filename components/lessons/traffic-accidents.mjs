import {parseCsv} from "./csv-workbench.mjs";

export const trafficGroups = {
  Weather:"Weather / Thời tiết",Road_Type:"Road type / Loại đường",Time_of_Day:"Time of day / Buổi",
  Traffic_Density:"Traffic density code / Mã mật độ",Road_Condition:"Road condition / Mặt đường",
  Vehicle_Type:"Vehicle type / Loại xe",Road_Light_Condition:"Lighting / Ánh sáng",
  Speed_Limit:"Speed limit / Giới hạn tốc độ",Accident_Severity:"Recorded severity / Mức độ đã ghi",
};

export function readTrafficCsv(text){
  const {headers,records}=parseCsv(text,{maxChars:8_000_000,maxRecords:50_000});
  const norm=s=>s.trim().toLowerCase().replaceAll(" ","_");
  const keys=["Accident",...Object.keys(trafficGroups)];
  const indices=keys.map(key=>headers.findIndex(h=>norm(h)===key.toLowerCase()));
  const missing=keys.filter((_,i)=>indices[i]<0);
  if(missing.length)throw Error("Missing columns / Thiếu cột: "+missing.join(", "));
  return records.map(row=>{
    const event=Object.fromEntries(keys.map((k,i)=>[k,row[indices[i]]]));
    event.Accident=/^1(?:\.0+)?$/.test(event.Accident)?1:/^0(?:\.0+)?$/.test(event.Accident)?0:null;
    return event;
  });
}

export function trafficTotals(records,filter){
  const groups=new Map();
  let count=0,accidents=0,known=0;
  const key=filter.group;
  for(const row of records){
    if(["Weather","Road_Type","Vehicle_Type"].some(field=>filter[field] && row[field]!==filter[field]))continue;
    count++;
    const label=row[key];
    const g=groups.get(label)??{label,all:0,known:0,accidents:0};
    g.all++;
    if(row.Accident!==null){g.known++;known++;g.accidents+=row.Accident;accidents+=row.Accident;}
    groups.set(label,g);
  }
  return {count,known,accidents,groups:[...groups.values()].sort((a,b)=>b.all-a.all||a.label.localeCompare(b.label))};
}
