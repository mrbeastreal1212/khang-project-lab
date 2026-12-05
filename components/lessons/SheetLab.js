"use client";

import {useRef, useState} from "react";
import {readPhoto} from "./photoLab.mjs";
import {readSheet} from "./sheetReader.mjs";
import styles from "./photoLab.module.css";



export default function SheetLab() {
  const canvas = useRef(null);
  const input = useRef(null);
  const [points,setPoints] = useState([]);
  const [key,setKey] = useState("ABCDE");
  const [choices,setChoices] = useState(5);
  const lastLetter = "ABCDE"[choices-1];
  const pointNames = [`A, first row / hàng đầu`, `${lastLetter}, first row / hàng đầu`, `A, last row / hàng cuối`, `${lastLetter}, last row / hàng cuối`];
  const [active,setActive] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [readings,setReadings] = useState(null);
  function reset() { setPoints([]); setReadings(null); setMessage(""); }
  async function upload(event) {
    const file=event.target.files[0];
    reset(); setActive(false);
    if (!file) return;
    setBusy(true);
    try {
      const source=await readPhoto(file), target=canvas.current;
      const zoom=Math.min(1,1200/Math.max(source.width,source.height));
      target.width=Math.max(1,Math.round(source.width*zoom));
      target.height=Math.max(1,Math.round(source.height*zoom));
      const ctx=target.getContext("2d",{willReadFrequently:true});
      ctx.fillStyle="#fff";ctx.fillRect(0,0,target.width,target.height);
      ctx.drawImage(source,0,0,target.width,target.height);
      setActive(true);
    } catch(error) { setMessage(error.message); }
    finally { setBusy(false); }
  }
  function example() {
    reset(); input.current.value="";
    const target=canvas.current; target.width=480; target.height=310;
    const ctx=target.getContext("2d",{willReadFrequently:true});
    ctx.fillStyle="#faf8ef";ctx.fillRect(0,0,480,310);
    ctx.fillStyle="#222";ctx.textAlign="center";ctx.font="bold 15px sans-serif";
    const marks=choices===5 ? ["A","C","","DE","E"] : ["A","C","","CD","D"];
    const step=336/(choices-1);
    for (let row=0;row<5;row++) {
      ctx.fillText(String(row+1),24,59+row*52);
      for (let col=0;col<choices;col++) {
        const x=70+col*step,y=54+row*52;
        if(!row) ctx.fillText("ABCDE"[col],x,25);
        ctx.beginPath();ctx.arc(x,y,17,0,Math.PI*2);ctx.stroke();
        if(marks[row].includes("ABCDE"[col])) ctx.fill();
      }
    }
    setPoints([[70,54],[406,54],[70,262],[406,262]].map(([x,y])=>[x/479,y/309]));
    setKey(choices===5 ? "ABCDE" : "ABCDD");setActive(true);
  }
  function grade() {
    setReadings(null);
    try {
      const c=canvas.current;
      setReadings(readSheet(c.getContext("2d").getImageData(0,0,c.width,c.height),points,key,choices));
      setMessage("");
    } catch(error) {setMessage(error.message);}
  }
  return <section className="detail-section">
    <h2 className="detail-section-title">Read a sheet / Chấm phiếu</h2>
    <p className="detail-text">Use an upright grid with evenly spaced choices. Select the first and last bubble centres in the top and bottom rows. / Chọn hai đầu hàng trên rồi hai đầu hàng dưới để căn lưới. Ảnh được xử lý ngay trên máy.</p>
    <div className={styles.controls}>
      <label>Choices per row / Số ô mỗi hàng<select value={choices} onChange={e=>{setChoices(Number(e.target.value));reset();setActive(false);input.current.value="";setKey(e.target.value==="4" ? "ABCDD" : "ABCDE");}}>
        <option value={4}>4 (A–D)</option><option value={5}>5 (A–E)</option>
      </select></label>
      <label>Answer key / Đáp án (A–{lastLetter})<input value={key} maxLength={40} onChange={e=>{setKey(e.target.value.toUpperCase());setReadings(null);}}/></label>
      <label>Sheet image / Ảnh phiếu<input ref={input} onChange={upload} disabled={busy} type="file" accept="image/png,image/jpeg"/></label>
      <button type="button" className="btn btn-secondary" onClick={example} disabled={busy}>Use practice sheet / Dùng phiếu mẫu</button>
    </div>
    <div hidden={!active}>
      <p className="detail-text">{points.length<4 ? `Next centre / Chọn tâm: ${pointNames[points.length]}` : "Grid aligned / Đã đặt bốn tâm."}</p>
      <div className={styles.preview}>
        <canvas ref={canvas} aria-label="Answer grid / Lưới đáp án" onClick={e=>{
          if (points.length===4) return;
          const bounds=e.currentTarget.getBoundingClientRect();
          setPoints([...points,[(e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height]]);
        }}/>
        {points.map(([x,y],i)=><span key={i} className={styles.point} style={{left:x*100+"%",top:y*100+"%"}}/>)}
      </div>
      <details><summary>Enter centres using the keyboard / Nhập tọa độ bằng bàn phím</summary>
        <form className={styles.controls} onSubmit={e=>{
          e.preventDefault();
          const value=new FormData(e.currentTarget).get("centres").trim();
          const pairs=value.split(";").map(pair=>pair.trim().split(/\s*,\s*/));
          if(pairs.length!==4 || !pairs.every(p=>p.length===2 && p.every(v=>v!=="" && Number.isFinite(Number(v)) && Number(v)>=0 && Number(v)<=100))){
            setMessage("Enter four x,y pairs between 0 and 100 / Cần bốn cặp tọa độ từ 0 đến 100."); return;
          }
          setPoints(pairs.map(p=>p.map(v=>Number(v)/100)));setReadings(null);setMessage("");
        }}><label>Centres in % (x,y; x,y; x,y; x,y)<input name="centres" placeholder="15,20; 85,20; 15,80; 85,80" required/></label>
          <button type="submit" className="btn btn-secondary">Apply centres / Đặt tọa độ</button></form>
      </details>
      <div className="detail-links">
        <button type="button" className="btn btn-secondary" onClick={reset}>Reset centres / Chọn lại</button>
        <button type="button" className="btn btn-primary" onClick={grade} disabled={points.length!==4}>Read marks / Đọc đáp án</button>
      </div>
    </div>
    <div className="detail-text" role="status">{busy ? "Reading / Đang đọc…" : message}
      {readings && <><strong>Score / Điểm: {readings.correct}/{key.length}</strong><ol>{readings.responses.map((v,i)=><li key={i}>{v} · {key[i]} {v===key[i] ? "✓" : "✗"}</li>)}</ol></>}
    </div>
    <p className="detail-text">Each row shows the reading and the key. A dash means blank. Review rows with multiple letters. / Mỗi dòng gồm kết quả đọc và đáp án. Phiếu bị cong, nghiêng mạnh hoặc có nét tô mờ cần kiểm tra thủ công.</p>
  </section>;
}
