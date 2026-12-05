"use client";

import {useState,useMemo,useRef} from "react";
import {readTrafficCsv,trafficGroups,trafficTotals} from "./traffic-accidents.mjs";
import styles from "./AirplaneCrashes.module.css";

const dimensions=["Weather","Road_Type","Vehicle_Type"];
const initial={Weather:"",Road_Type:"",Vehicle_Type:"",group:"Time_of_Day"};
const percent=(n,d)=>d?(100*n/d).toFixed(1)+"%":"—";

export default function TrafficAccidents(){
  const [rows,setRows]=useState([]),[filters,setFilters]=useState(initial),[message,setMessage]=useState(""),[page,setPage]=useState(0);
  const input=useRef(null),generation=useRef(0);
  const options=useMemo(()=>Object.fromEntries(dimensions.map(k=>[k,[...new Set(rows.map(r=>r[k]).filter(Boolean))].sort()])),[rows]);
  const summary=useMemo(()=>trafficTotals(rows,filters),[rows,filters]);
  const pages=Math.ceil(summary.groups.length/12);
  function filter(key,value){setFilters(f=>({...f,[key]:value}));setPage(0);}
  function reset(){generation.current++;setRows([]);setFilters(initial);setMessage("");setPage(0);}
  async function upload(event){
    const file=event.target.files[0];reset();
    if(!file)return;
    const token=generation.current;setMessage("Reading / Đang đọc…");
    try{
      if(file.size>8_000_000)throw Error("Maximum 8 MB / Tối đa 8 MB.");
      const data=readTrafficCsv(await file.text());
      if(token===generation.current){setRows(data);setMessage("");}
    }catch(error){if(token===generation.current)setMessage(error.message);}
  }
  return <section className="detail-section">
    <h2 className="detail-section-title">Compare road conditions / So sánh điều kiện giao thông</h2>
    <p className="detail-text">Choose a local CSV to compare recorded accidents by weather, road and vehicle. Dữ liệu được đọc trong trình duyệt. Tỷ lệ mô tả các hàng có kết quả 0 hoặc 1 trong tệp của bạn.</p>
    <label className={styles.file}>Traffic CSV / Tệp CSV giao thông<input ref={input} type="file" accept=".csv,text/csv" onChange={upload}/></label>
    <details><summary>CSV columns / Các cột cần có</summary><p>Accident, {Object.keys(trafficGroups).join(", ")}. Use 1 for an accident and 0 for no accident. Ô trống hoặc mã khác được tính là chưa biết. Tối đa 8 MB và 50.000 dòng.</p></details>
    <p role="status">{message}</p>
    {rows.length>0 && <>
      <div className={styles.filters}>{dimensions.map(key=><label key={key}>{trafficGroups[key]}<select value={filters[key]} onChange={e=>filter(key,e.target.value)}>
        <option value="">All / Tất cả</option>{options[key].map(v=><option key={v} value={v}>{v}</option>)}
      </select></label>)}
      <label>Group by / Nhóm theo<select value={filters.group} onChange={e=>filter("group",e.target.value)}>{Object.entries(trafficGroups).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label></div>
      <p aria-live="polite"><strong>{summary.count} / {rows.length}</strong> selected records · dòng trong bộ lọc</p>
      <p>Recorded accidents / Có tai nạn: <strong>{summary.accidents}</strong>. Known outcomes / Có kết quả: <strong>{summary.known}</strong>. Unknown / Chưa biết: <strong>{summary.count-summary.known}</strong>.</p>
      {summary.groups.length>0 && <table className={styles.chart}><caption>Accidents among known outcomes / Tỷ lệ trên các dòng có kết quả</caption><thead><tr><th>{trafficGroups[filters.group]}</th><th>Accidents / known</th><th>Share / Tỷ lệ</th></tr></thead><tbody>
        {summary.groups.slice(12*page,12*(page+1)).map(g=><tr key={g.label}><th scope="row">{g.label||"Unknown / Không rõ"}</th><td>{g.accidents} / {g.known}</td><td><span className={styles.bar} style={{width:g.known?100*g.accidents/g.known+"%":"0"}} aria-hidden="true"/>{percent(g.accidents,g.known)}</td></tr>)}
      </tbody></table>}
      {pages>1 && <div className="detail-links"><button type="button" className="btn btn-secondary" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous / Trước</button><span>{page+1}/{pages}</span><button type="button" className="btn btn-secondary" disabled={page+1>=pages} onClick={()=>setPage(p=>p+1)}>Next / Sau</button></div>}
      <button type="button" className="btn btn-secondary" onClick={()=>{reset();input.current.value="";}}>Close file / Đóng tệp</button>
    </>}
  </section>;
}
