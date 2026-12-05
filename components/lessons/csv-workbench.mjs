// RFC-style quoting; delimiters inside quoted fields are data.
export function parseCsv(raw, {maxChars = 300000, maxRecords = 2000} = {}) {
  if (raw.length > maxChars) throw Error("CSV exceeds the size limit · Tệp quá lớn.");
  const text=raw.replace(/^\uFEFF/,"");
  const rows=[];
  let row=[], field="", quoted=false, closed=false;
  function finishField() {
    row.push(field.trim());
    if(row.length>60) throw Error("Maximum 60 columns · Tối đa 60 cột.");
    field=""; closed=false;
  }
  function finishRow() {
    finishField();
    if(row.length!==1 || row[0]!=="") rows.push(row);
    row=[];
    if(rows.length>maxRecords+1) throw Error(`Maximum ${maxRecords} records · Tối đa ${maxRecords} bản ghi.`);
  }
  for(let i=0;i<text.length;i++) {
    const c=text[i];
    if(quoted) {
      if(c!=='"') field+=c;
      else if(text[i+1]==='"') {field+='"'; i++;}
      else {quoted=false;closed=true;}
    } else if(c===",") finishField();
    else if(c==="\n" || c==="\r") {
      if(c==="\r" && text[i+1]==="\n") i++;
      finishRow();
    } else if(c==='"' && !field && !closed) quoted=true;
    else {
      if(c==='"' || closed) throw Error("Invalid quotes · Kiểm tra dấu ngoặc kép.");
      field+=c;
    }
  }
  if(quoted) throw Error("Unclosed quote · Thiếu dấu ngoặc kép đóng.");
  if(field || closed || row.length) finishRow();
  const [headers,...records]=rows;
  if(!headers?.length || !records.length || headers.some(h=>!h) || new Set(headers).size!==headers.length)
    throw Error("CSV needs unique headers and data · Cần tiêu đề riêng cho mỗi cột và ít nhất một dòng.");
  if(records.some(r=>r.length!==headers.length)) throw Error("Unequal row widths · Số cột các dòng khác nhau.");
  return {headers,records};
}

export function summarize(records,col,query,dedupe,policy) {
  const seen=new Set();
  const filtered=records.filter(row=>{
    if(!row.some(v=>v.toLowerCase().includes(query.toLowerCase()))) return false;
    const key=JSON.stringify(row);
    if(dedupe && seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  const numeric=s=>s!=="" && Number.isFinite(Number(s)) && Math.abs(Number(s))<=1e100;
  const values=filtered.map(r=>r[col]).filter(numeric).map(Number);
  const missing=filtered.filter(r=>r[col]==="").length;
  const invalid=filtered.length-values.length-missing;
  const mean=values.length ? values.reduce((s,n)=>s+n,0)/values.length : null;
  const clean=filtered.flatMap(row=>{
    if(row[col]!=="") return [row];
    if(policy==="drop") return [];
    if(policy==="mean" && mean!==null) return [row.map((s,i)=>i===col?String(mean):s)];
    return [row];
  });
  const numbers=clean.map(r=>r[col]).filter(numeric).map(Number);
  const bins=Array(5).fill(0);
  const lo=numbers.length?Math.min(...numbers):0,hi=numbers.length?Math.max(...numbers):0;
  for(const n of numbers) bins[hi===lo?0:Math.min(4,Math.floor((n-lo)/(hi-lo)*5))]++;
  return {clean,bins,lo,hi,mean,missing,invalid};
}
