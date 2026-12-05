"use client";

import {useState} from "react";

const initial=Array.from({length:16},(_,i)=>[i%4*70,Math.floor(i/4)*70,110]);
export default function PixelLab() {
  const [pixels,setPixels]=useState(initial), [index,select]=useState(0);
  const row=Math.floor(index/4), col=index%4;
  function change(channel,value) {
    setPixels(previous=>previous.map((rgb,i)=>i===index?rgb.map((v,c)=>c===channel?value:v):rgb));
  }
  return <section className="lab-panel"><h2>Paint an RGB array · Tô ma trận màu</h2>
    <p>Pick a pixel, then change its red, green and blue channels. · Mỗi ô là một phần tử trong mảng ảnh 4 × 4 × 3. Hàng và cột bắt đầu từ 0.</p>
    <div className="lab-pixels">{pixels.map((rgb,i)=><button key={i} type="button" style={{backgroundColor:"rgb("+rgb.join(",")+")"}} aria-label={`Pixel ${Math.floor(i/4)}, ${i%4}`} aria-pressed={i===index} onClick={()=>select(i)} />)}</div>
    {["Red · Đỏ","Green · Lục","Blue · Lam"].map((name,i)=><label key={name}>{name} ({pixels[index][i]})<input type="range" min="0" max="255" value={pixels[index][i]} onChange={e=>change(i,Number(e.target.value))}/></label>)}
    <output>image[{row}, {col}] = [{pixels[index].join(", ")}]</output>
    <button onClick={()=>{setPixels(initial);select(0);}}>Reset pixels · Đặt lại màu</button>
    <p>Each channel is an unsigned byte in the range 0–255. · Đặt ba kênh bằng nhau để tạo sắc xám, rồi tăng riêng kênh đỏ để thấy sự khác biệt.</p>
  </section>;
}
