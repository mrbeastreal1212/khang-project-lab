"use client";

import {useMemo,useRef,useState} from "react";
import {readCrashCsv,summarizeCrashes} from "./airplane-crashes.mjs";
import styles from "./AirplaneCrashes.module.css";

const groups={hour:"Hour / Giờ",year:"Year / Năm",operator:"Operator / Hãng",type:"Aircraft type / Loại máy bay"};
const measures={events:"Events / Sự kiện",fatalities:"Fatalities aboard / Tử vong trên máy bay",aboard:"People aboard / Người trên máy bay",ground:"Ground fatalities / Tử vong dưới mặt đất"};
const initial={start:"",end:"",operator:"",timed:true,group:"hour",measure:"events"};

export default function AirplaneCrashes(){
  const [events,setEvents]=useState([]),[filter,setFilter]=useState(initial),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [page,setPage]=useState(0);
  const fileRef=useRef(null),generation=useRef(0);
  const summary=useMemo(()=>summarizeCrashes(events,filter),[events,filter]);
  const pages=Math.ceil(summary.values.length/12);
  const visible=summary.values.slice(page*12,(page+1)*12);
  const max=summary.values.reduce((n,[,v])=>Math.max(n,v),0);
  function change(key,value){setFilter(f=>({...f,[key]:value}));setPage(0);}
  async function openFile(event){
    const token=++generation.current,file=event.target.files[0];
    setEvents([]);setError("");setPage(0);setFilter(initial);
    if(!file){setBusy(false);return;}
    setBusy(true);
    try{
      if(file.size>8_000_000)throw Error("Maximum 8 MB / Tối đa 8 MB.");
      const parsed=readCrashCsv(await file.text());if(token===generation.current)setEvents(parsed);
    }catch(err){if(token===generation.current)setError(err.message);}
    finally{if(token===generation.current)setBusy(false);}
  }
  function clear(){generation.current++;fileRef.current.value="";setEvents([]);setBusy(false);setError("");setFilter(initial);setPage(0);}
  const invalidYears=filter.start && filter.end && Number(filter.start)>Number(filter.end);
  return <section className="detail-section">
    <h2 className="detail-section-title">Explore crash records / Khám phá hồ sơ tai nạn</h2>
    <p className="detail-text">Select a local event CSV to compare years, times, operators and aircraft. Tệp được đọc ngay trong trình duyệt. Biểu đồ đếm các sự kiện được ghi lại. Việc so sánh rủi ro bay còn cần số chuyến bay.</p>
    <label className={styles.file}>Local CSV / Tệp CSV trên máy<input type="file" ref={fileRef} accept=".csv,text/csv" onChange={openFile}/></label>
    <details><summary>CSV columns / Các cột cần có</summary><p>Date, Time, Operator, Type, Aboard, Fatalities, Ground. Date uses M/D/YYYY or YYYY-MM-DD. Time uses H:MM or HH:MM. Mỗi hàng là một sự kiện; giới hạn 8 MB và 50.000 hàng.</p></details>
    <p role="status">{busy?"Reading / Đang đọc…":error}</p>
    {events.length>0 && <>
      <div className={styles.filters}>
        <label>From year / Từ năm<input type="number" value={filter.start} onChange={e=>change("start",e.target.value)}/></label>
        <label>To year / Đến năm<input type="number" value={filter.end} onChange={e=>change("end",e.target.value)}/></label>
        <label>Operator / Tìm hãng<input type="search" value={filter.operator} onChange={e=>change("operator",e.target.value)}/></label>
        <label>Group by / Nhóm theo<select value={filter.group} onChange={e=>change("group",e.target.value)}>{Object.entries(groups).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
        <label>Measure / Đại lượng<select value={filter.measure} onChange={e=>change("measure",e.target.value)}>{Object.entries(measures).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
      </div>
      <label><input type="checkbox" checked={filter.timed} onChange={e=>change("timed",e.target.checked)}/> Exact times only / Chỉ lấy sự kiện có giờ hợp lệ</label>
      {invalidYears ? <p role="alert">Check the year range / Năm bắt đầu phải nhỏ hơn hoặc bằng năm kết thúc.</p> : <>
        <p aria-live="polite"><strong>{summary.rows} / {events.length}</strong> events selected · sự kiện trong bộ lọc</p>
        {summary.rows>0 && <p>{measures[filter.measure]}: <strong>{summary.known?summary.total.toLocaleString():"—"}</strong>. Records with a known value / Số hàng có số liệu: {summary.known}.</p>}
        {visible.length>0 && <table className={styles.chart}><caption>{measures[filter.measure]} × {groups[filter.group]}</caption><thead><tr><th>{groups[filter.group]}</th><th>{measures[filter.measure]}</th></tr></thead><tbody>{visible.map(([k,v])=><tr key={k}><th scope="row">{k}</th><td><span className={styles.bar} style={{width:Math.max(0,100*v/(max||1))+"%"}} aria-hidden="true"/><span>{v.toLocaleString()}</span></td></tr>)}</tbody></table>}
        {pages>1 && <div className="detail-links"><button type="button" className="btn btn-secondary" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous / Trước</button><span>{page+1}/{pages}</span><button type="button" className="btn btn-secondary" disabled={page+1>=pages} onClick={()=>setPage(p=>p+1)}>Next / Sau</button></div>}
      </>}
      <button type="button" className="btn btn-secondary" onClick={clear}>Close file / Đóng tệp</button>
    </>}
  </section>;
}
