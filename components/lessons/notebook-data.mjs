import {parseCsv} from "./csv-workbench.mjs";

const required = {
  coffee:["coffee_name","money","date","datetime","cash_type"],
  advertising:["Advertising Cost (USD)","Sales Revenue (USD)"],
  hockey:["birthplace"]
};
export function loadNotebookCsv(raw,kind) {
  const table=parseCsv(raw,{maxChars:8*1024*1024,maxRecords:50000});
  const columns=required[kind].map(key=>table.headers.indexOf(key));
  const absent=required[kind].filter((_,i)=>columns[i]<0);
  if (absent.length) throw Error("Missing columns / Thiếu cột: "+absent.join(", "));
  if (kind==="hockey") return table;
  const rows=table.records.map((row,i)=>{
    const values=columns.map(col=>row[col]);
    const numeric=value=>value!=="" && Number.isFinite(Number(value)) && Math.abs(Number(value))<=1e12;
    if (kind==="advertising" && values.every(v=>numeric(v) && Number(v)>=0)) return values.map(Number);
    if (kind==="coffee") {
      const [drink,money,date,time,payment]=values;
      const day=/^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date+"T00:00:00Z") : null;
      const hour=time.match(/^(?:\d{4}-\d{2}-\d{2}[ T])?([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?$/);
      if (drink && payment && numeric(money) && day && Number.isFinite(+day) && day.toISOString().slice(0,10)===date && hour)
        return {drink,money:Number(money),month:date.slice(0,7),hour:hour[1],payment};
    }
    throw Error("Invalid values / Dữ liệu không hợp lệ ở dòng "+(i+2));
  });
  return kind==="coffee" ? rows : fitAdvertising(rows);
}

export function coffeeReport(rows,month,group,measure) {
  const groups=new Map(), drinks=new Map(), prices=new Map();
  const filtered=month ? rows.filter(r=>r.month===month) : rows;
  for(const row of filtered) {
    const key=row[group];
    groups.set(key,(groups.get(key)||0)+(measure==="revenue"?row.money:1));
    drinks.set(row.drink,(drinks.get(row.drink)||0)+1);
    if (!prices.has(row.drink)) prices.set(row.drink,new Set());
    prices.get(row.drink).add(row.money);
  }
  const ranked=[...drinks].sort((a,b)=>b[1]-a[1]);
  const ordered=[...groups].sort((a,b)=>group==="month"||group==="hour"?a[0].localeCompare(b[0]):b[1]-a[1]);
  return {ordered, sales:filtered.length, total:filtered.reduce((n,r)=>n+r.money,0),
    best:ranked.filter(([,v])=>v===ranked[0][1]).map(([name])=>name),
    menu:[...prices].map(([name,set])=>[name,[...set].reduce((a,b)=>a+b,0)/set.size])};
}

function fitAdvertising(rows) {
  if(rows.length<5) throw Error("At least five observations / Cần ít nhất năm quan sát.");
  const shuffled=[...rows];
  let state=42;
  for(let i=shuffled.length-1;i>0;i--) {
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    const j=Math.floor(state/2**32*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  const n=Math.ceil(rows.length*.2), test=shuffled.slice(0,n), train=shuffled.slice(n);
  const mean=(data,col)=>data.reduce((s,row)=>s+row[col],0)/data.length;
  const mx=mean(train,0), my=mean(train,1);
  const variance=train.reduce((s,[x])=>s+(x-mx)**2,0);
  if(variance===0) throw Error("Training costs have no variation / Chi phí trong tập huấn luyện phải khác nhau.");
  const slope=train.reduce((s,[x,y])=>s+(x-mx)*(y-my),0)/variance;
  const intercept=my-slope*mx;
  const errors=test.map(([x,y])=>intercept+slope*x-y);
  const testMean=mean(test,1), total=test.reduce((s,[,y])=>s+(y-testMean)**2,0);
  return {slope,intercept,train:train.length,test:n,min:Math.min(...train.map(r=>r[0])),max:Math.max(...train.map(r=>r[0])),
    mae:errors.reduce((s,e)=>s+Math.abs(e),0)/n,r2:total>0?1-errors.reduce((s,e)=>s+e*e,0)/total:null};
}

const missing = value => /^(?:|na|n\/a|nan|null)$/i.test(value);
export function hockeyReport({headers,records},policy,dedupe,dropBirthplace) {
  const gaps=headers.map((_,i)=>records.reduce((n,row)=>n+Number(missing(row[i])),0));
  const seen=new Set();
  let duplicates=0;
  const unique=records.filter(row=>{
    const key=JSON.stringify(row);
    if(seen.has(key)) {duplicates++;return !dedupe;}
    seen.add(key);return true;
  });
  const indices=headers.flatMap((h,i)=>(dropBirthplace&&h==="birthplace")||(policy==="columns"&&gaps[i])?[]:[i]);
  if (!indices.length) return {headers:[],records:[],duplicates,gaps};
  const cleaned=unique.filter(row=>policy!=="rows"||indices.every(i=>!missing(row[i]))).map(row=>indices.map(i=>row[i]));
  return {headers:indices.map(i=>headers[i]),records:cleaned,duplicates,gaps};
}

export function downloadTable(name,rows) {
  const csv=rows.map(row=>row.map(value=>{
    let text=String(value);
    if (/^[=+@\-]/.test(text) && !/^-?\d+(?:\.\d+)?$/.test(text)) text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  }).join(",")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a"); a.href=url; a.download=name; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
