"use client";

import { useRef, useState } from "react";
import { parseCsv, summarize } from "./csv-workbench.mjs";

const sample="group,score\nA,4\nB,8\nA,\nB,8\nB,6\nA,10";
export default function CsvExplorer() {
  const [csv,setCsv]=useState(()=>parseCsv(sample));
  const [col,setCol]=useState(1),[query,setQuery]=useState("");
  const [dedupe,setDedupe]=useState(false),[policy,setPolicy]=useState("keep");
  const [group,setGroup]=useState("");
  const [status,setStatus]=useState("Example · Dữ liệu ví dụ"),[error,setError]=useState("");
  const sequence=useRef(0);
  const report=summarize(csv.records,col,query,dedupe,policy);
  const groups=new Map();
  if(group!=="") for(const row of report.clean) {
    const name=row[Number(group)]||"—";
    const totals=groups.get(name)??{rows:0,sum:0,n:0};
    totals.rows++;
    const v=Number(row[col]);
    if(row[col]!=="" && Number.isFinite(v) && Math.abs(v)<=1e100) {totals.sum+=v;totals.n++;}
    groups.set(name,totals);
  }
  async function open(file) {
    const id=++sequence.current;
    if(!file) return;
    setError(""); setStatus("Reading · Đang đọc…");
    try {
      if(file.size>300000) throw Error("Maximum 300 KB · Tối đa 300 KB.");
      const loaded=parseCsv(await file.text());
      if(sequence.current!==id) return;
      setCsv(loaded);setCol(0);setQuery("");setDedupe(false);setPolicy("keep");setGroup("");setStatus(file.name);
    } catch(err) {if(sequence.current===id){setError(err.message);setStatus("Previous table · Bảng trước đó");}}
  }
  const fmt=v=>Number(v.toPrecision(5)).toString();
  return <section className="lab-panel"><h2>Clean a CSV · Làm sạch bảng dữ liệu</h2>
    <p>Import a UTF-8 comma-separated file or explore the example. · Tệp được đọc ngay trên máy. Hãy so sánh kết quả trước và sau khi loại dòng trùng hoặc điền ô trống.</p>
    <label>Local CSV · Chọn tệp<input type="file" accept=".csv,text/csv" onChange={e=>open(e.target.files[0])}/></label>
    <p role="status">{status}</p>{error && <p role="alert">{error}</p>}
    <div className="lab-controls"><label>Column · Cột<select value={col} onChange={e=>setCol(Number(e.target.value))}>{csv.headers.map((h,i)=><option key={h} value={i}>{h}</option>)}</select></label>
    <label>Filter rows · Lọc dòng<input maxLength={100} value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <label>Empty cells · Ô trống<select value={policy} onChange={e=>setPolicy(e.target.value)}><option value="keep">Keep · Giữ</option><option value="drop">Drop row · Bỏ dòng</option><option value="mean">Fill with mean · Điền trung bình</option></select></label></div>
    <label><span><input type="checkbox" checked={dedupe} onChange={e=>setDedupe(e.target.checked)}/> Remove exact duplicates · Bỏ dòng trùng hoàn toàn</span></label>
    <output>{report.clean.length} rows · {report.missing} empty before cleaning · {report.invalid} non-numeric · Mean: {report.mean===null?"—":fmt(report.mean)}</output>
    <figure><figcaption>Numeric distribution · Phân bố sau xử lý</figcaption>
    {report.mean!==null?report.bins.map((n,i)=><div className="lab-bin" key={i}><span>{fmt(report.lo+(report.hi-report.lo)*i/5)} – {fmt(report.lo+(report.hi-report.lo)*(i+1)/5)}</span><meter min="0" max={Math.max(...report.bins,1)} value={n}/><strong>{n}</strong></div>):<p>No numeric values · Chưa có giá trị số.</p>}</figure>
    <div className="lab-scroll"><table className="lesson-table"><caption>Preview · 10 dòng đầu sau xử lý</caption><thead><tr>{csv.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{report.clean.slice(0,10).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v||"—"}</td>)}</tr>)}</tbody></table></div>
    <label>Group by · Gom nhóm<select value={group} onChange={e=>setGroup(e.target.value)}><option value="">None · Bỏ chọn</option>{csv.headers.map((h,i)=><option key={h} value={i}>{h}</option>)}</select></label>
    {group!=="" && <div className="lab-scroll"><table className="lesson-table"><caption>Group summary · 20 nhóm đầu</caption><thead><tr><th>{csv.headers[group]}</th><th>Rows · Số dòng</th><th>Mean · Trung bình</th></tr></thead><tbody>{[...groups].slice(0,20).map(([key,g])=><tr key={key}><th>{key}</th><td>{g.rows}</td><td>{g.n?fmt(g.sum/g.n):"—"}</td></tr>)}</tbody></table></div>}
    <p>Numeric summaries use the selected column. The mean uses observed values after filtering. · Khi xây dựng mô hình, chỉ tính giá trị điền khuyết trên tập huấn luyện để tránh rò rỉ dữ liệu.</p>
    <a className="back-link" href="/learning/clean-table.ipynb" download>Download practice notebook · Tải notebook thực hành</a>
  </section>;
}
