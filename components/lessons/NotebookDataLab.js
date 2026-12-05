"use client";

import {useMemo,useRef,useState} from "react";
import {coffeeReport,downloadTable,hockeyReport,loadNotebookCsv} from "./notebook-data.mjs";
import styles from "./AirplaneCrashes.module.css";

const formats={
  coffee:"coffee_name, money, date, datetime, cash_type",
  advertising:"Advertising Cost (USD), Sales Revenue (USD)",
  hockey:"birthplace"
};
const titles={coffee:"Coffee sales / Doanh số cà phê",advertising:"Predict revenue / Dự đoán doanh thu",hockey:"Clean a roster / Làm sạch danh sách cầu thủ"};
const fmt=n=>n.toLocaleString(undefined,{maximumFractionDigits:2});

function Coffee({rows}) {
  const [month,setMonth]=useState(""),[drink,setDrink]=useState(""),[group,setGroup]=useState("drink"),[measure,setMeasure]=useState("revenue");
  const months=useMemo(()=>[...new Set(rows.map(r=>r.month))].sort(),[rows]);
  const drinks=useMemo(()=>[...new Set(rows.map(r=>r.drink))].sort(),[rows]);
  const summary=useMemo(()=>coffeeReport(drink?rows.filter(r=>r.drink===drink):rows,month,group,measure),[rows,month,drink,group,measure]);
  const max=Math.max(1,...summary.ordered.map(([,n])=>Math.abs(n)));
  return <>
    <div className={styles.filters}>
      <label>Month / Tháng<select value={month} onChange={e=>setMonth(e.target.value)}><option value="">All / Tất cả</option>{months.map(m=><option key={m}>{m}</option>)}</select></label>
      <label>Drink / Đồ uống<select value={drink} onChange={e=>setDrink(e.target.value)}><option value="">All / Tất cả</option>{drinks.map(d=><option key={d}>{d}</option>)}</select></label>
      <label>Group by / Nhóm theo<select value={group} onChange={e=>setGroup(e.target.value)}><option value="drink">Drink / Đồ uống</option><option value="month">Month / Tháng</option><option value="hour">Hour / Giờ</option><option value="payment">Payment type / Thanh toán</option></select></label>
      <label>Measure / Đại lượng<select value={measure} onChange={e=>setMeasure(e.target.value)}><option value="revenue">Revenue / Doanh thu</option><option value="count">Transactions / Giao dịch</option></select></label>
    </div>
    <p aria-live="polite">{summary.sales} transactions / giao dịch · Revenue / Doanh thu: {fmt(summary.total)}</p>
    <p>Most ordered / Bán chạy nhất: {summary.best.join(", ")||"—"}</p>
    <table className={styles.chart}><caption>{measure==="revenue"?"Revenue in CSV units / Doanh thu theo đơn vị CSV":"Transaction counts / Số giao dịch"}</caption><thead><tr><th>Group / Nhóm</th><th>Value / Giá trị</th></tr></thead><tbody>{summary.ordered.slice(0,100).map(([key,n])=><tr key={key}><th scope="row">{key}</th><td><span className={styles.bar} style={{width:100*Math.abs(n)/max+"%"}}/>{fmt(n)}</td></tr>)}</tbody></table>
    {summary.ordered.length>100 && <p>Showing first 100 groups / Hiển thị 100 nhóm đầu.</p>}
    <button type="button" disabled={!summary.menu.length} className="btn btn-secondary" onClick={()=>downloadTable("coffee-menu.csv",[["coffee_name","mean_unique_price"],...summary.menu])}>Export menu / Xuất menu</button>
    <p className="detail-text">Menu prices average the distinct listed prices for each drink in the selected rows. / Giá menu là trung bình các mức giá khác nhau của từng đồ uống sau khi lọc.</p>
  </>;
}

function Advertising({fit}) {
  const [cost,setCost]=useState(""),[output,setOutput]=useState("");
  function predict(event) {
    event.preventDefault();
    const n=Number(cost);
    if(!cost.trim()||!Number.isFinite(n)||n<fit.min||n>fit.max) setOutput("Outside training range / Chi phí ngoài phạm vi huấn luyện.");
    else setOutput("Estimated revenue / Doanh thu ước tính: "+fmt(fit.intercept+fit.slope*n)+" USD");
  }
  return <>
    <p>{fit.train} training / huấn luyện · {fit.test} held out / kiểm thử</p>
    <p>Holdout MAE: {fmt(fit.mae)} USD · R²: {fit.r2===null?"undefined / không xác định":fmt(fit.r2)}</p>
    <p className="detail-text">Ordinary least squares uses a seeded, shuffled 80/20 split. R² is undefined with a constant holdout target. / Hồi quy tuyến tính chỉ khớp trên tập huấn luyện. Chi tiêu và doanh thu có thể đồng biến vì nhiều nguyên nhân.</p>
    <form onSubmit={predict} noValidate><div className={styles.filters}><label>Advertising cost / Chi phí quảng cáo (USD)<input type="number" step="any" value={cost} min={fit.min} max={fit.max} placeholder={fit.min+" – "+fit.max} onChange={e=>{setCost(e.target.value);setOutput("");}}/></label></div><button className="btn btn-primary">Predict / Dự đoán</button></form>
    <p role="status">{output}</p>
  </>;
}

function Hockey({table}) {
  const [policy,setPolicy]=useState("keep"),[dedupe,setDedupe]=useState(false),[drop,setDrop]=useState(false);
  const result=useMemo(()=>hockeyReport(table,policy,dedupe,drop),[table,policy,dedupe,drop]);
  return <>
    <div className={styles.filters}><label>Missing values / Giá trị thiếu<select value={policy} onChange={e=>setPolicy(e.target.value)}><option value="keep">Keep / Giữ nguyên</option><option value="rows">Remove incomplete rows / Bỏ hàng thiếu</option><option value="columns">Remove incomplete columns / Bỏ cột thiếu</option></select></label></div>
    <p><label><input type="checkbox" checked={dedupe} onChange={e=>setDedupe(e.target.checked)}/> Remove duplicate rows / Bỏ hàng trùng</label></p>
    <p><label><input type="checkbox" checked={drop} onChange={e=>setDrop(e.target.checked)}/> Remove birthplace / Bỏ cột nơi sinh</label></p>
    <p aria-live="polite">{result.records.length} / {table.records.length} rows · {result.headers.length} / {table.headers.length} columns · {result.duplicates} source duplicates</p>
    <details><summary>Missing cells per source column / Ô thiếu theo cột gốc</summary><ul>{table.headers.map((h,i)=><li key={h}>{h}: {result.gaps[i]}</li>)}</ul></details>
    <div className="lesson-table-wrap"><table className="lesson-table"><caption>First 20 cleaned rows / 20 hàng đầu sau xử lý</caption><thead><tr>{result.headers.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{result.records.slice(0,20).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v||"—"}</td>)}</tr>)}</tbody></table></div>
    <button className="btn btn-secondary" disabled={!result.headers.length} onClick={()=>downloadTable("hockey-clean.csv",[result.headers,...result.records])}>Export clean CSV / Xuất CSV</button>
  </>;
}

export default function NotebookDataLab({kind}) {
  const [data,setData]=useState(null),[status,setStatus]=useState(""),[revision,setRevision]=useState(0);
  const ticket=useRef(0);
  async function open(event) {
    const file=event.target.files[0]; event.target.value="";
    if (!file) return;
    const current=++ticket.current;
    setData(null); setStatus("Reading / Đang đọc…");
    try {
      if(file.size>8*1024*1024) throw Error("Maximum 8 MB / Tối đa 8 MB.");
      const next=loadNotebookCsv(await file.text(),kind);
      if(current===ticket.current) {setData(next);setStatus("");setRevision(current);}
    } catch(e) {if(current===ticket.current) setStatus(e.message);}
  }
  return <section className="detail-section"><h2 className="detail-section-title">{titles[kind]}</h2>
    <p className="detail-text">Open your local CSV to begin. Your rows stay in this browser tab. / Chọn tệp CSV trên máy. Dữ liệu được xử lý trong thẻ trình duyệt này.</p>
    <label className={styles.file}>Local CSV / Tệp CSV trên máy<input type="file" accept=".csv,text/csv" onChange={open}/></label>
    <p>Required columns / Cột cần có: <code>{formats[kind]}</code></p>
    {kind==="coffee" && <p className="detail-text">Dates use YYYY-MM-DD. Supply the hour in datetime as HH:MM or a full timestamp. / Ngày dùng YYYY-MM-DD, giờ theo định dạng 24 giờ.</p>}
    {status && <p role="status">{status}</p>}
    {data && <div key={revision}>
      {kind==="coffee" && <Coffee rows={data}/>}
      {kind==="advertising" && <Advertising fit={data}/>}
      {kind==="hockey" && <Hockey table={data}/>}
      <button className="btn btn-secondary" onClick={()=>{ticket.current++;setData(null);setStatus("");}}>Close file / Đóng tệp</button>
    </div>}
  </section>;
}
