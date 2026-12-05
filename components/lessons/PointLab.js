"use client";

import { useState } from "react";

const examples = {regression:"1 2\n2 4\n3 5\n4 8",classification:"1 2 A\n2 3 A\n6 5 B\n7 8 B"};
function readRows(text, classification) {
  const lines = text.trim().split(/\n/);
  if (lines.length < 2 || lines.length > 80) throw Error("Enter 2–80 rows · Nhập từ 2 đến 80 dòng.");
  return lines.map(line=>{
    const fields = line.trim().split(/[,\s]+/);
    const [x,y] = fields.map(Number);
    if (fields.length !== (classification?3:2) || ![x,y].every(v=>Number.isFinite(v)&&Math.abs(v)<=10000)) {
      throw Error("Check columns and numbers (±10000) · Kiểm tra cột và giá trị từng dòng.");
    }
    return {x,y,label:fields[2]};
  });
}

function calculate(text,isClass,qx,qy,method="logistic",slopeOffset=0) {
  const points = readRows(text,isClass);
  if (isClass) {
    const labels = new Set(points.map(p=>p.label));
    if (labels.size!==2) throw Error("Use exactly two classes · Dùng đúng hai nhãn.");
    if (method==="logistic") {
      const names=[...labels];
      const centers=["x","y"].map(axis=>points.reduce((s,p)=>s+p[axis],0)/points.length);
      const scales=["x","y"].map((axis,i)=>Math.sqrt(points.reduce((s,p)=>s+(p[axis]-centers[i])**2,0)/points.length)||1);
      const features=(x,y)=>[1,(x-centers[0])/scales[0],(y-centers[1])/scales[1]];
      const rows=points.map(p=>features(p.x,p.y));
      const weights=[0,0,0];
      const probability=row=>1/(1+Math.exp(-row.reduce((s,v,i)=>s+v*weights[i],0)));
      for (let epoch=0;epoch<300;epoch++) {
        const gradient=[0,0,0];
        rows.forEach((row,j)=>{
          const error=probability(row)-Number(points[j].label===names[1]);
          row.forEach((v,i)=>{gradient[i]+=error*v;});
        });
        weights.forEach((w,i)=>{weights[i]=w-.2*gradient[i]/rows.length;});
      }
      const p=probability(features(qx,qy));
      return {points:[...points,{x:qx,y:qy,query:true}],result:"Class · Lớp: "+names[Number(p>=.5)]+" · P("+names[1]+") = "+p.toFixed(3)};
    }
    const nearest = points.reduce((a,b)=>Math.hypot(a.x-qx,a.y-qy)<=Math.hypot(b.x-qx,b.y-qy)?a:b);
    return {points:[...points,{x:qx,y:qy,query:true}],result:"Class · Lớp: "+nearest.label+" ("+nearest.x+", "+nearest.y+")",nearest};
  }
  const mx = points.reduce((s,p)=>s+p.x,0)/points.length;
  const my = points.reduce((s,p)=>s+p.y,0)/points.length;
  const variance = points.reduce((s,p)=>s+(p.x-mx)**2,0);
  if (!variance) throw Error("Use distinct x values · Cần ít nhất hai giá trị x khác nhau.");
  const slope = points.reduce((s,p)=>s+(p.x-mx)*(p.y-my),0)/variance + slopeOffset;
  const intercept = my-slope*mx;
  const predict=x=>intercept+slope*x;
  const domain=[Math.min(qx,...points.map(p=>p.x)),Math.max(qx,...points.map(p=>p.x))];
  return {points:[...points,{x:qx,y:predict(qx),query:true}],line:domain.map(x=>({x,y:predict(x)})),
    result:`ŷ = ${slope.toFixed(3)}x + (${intercept.toFixed(3)}) · ŷ(${qx}) = ${predict(qx).toFixed(3)} · MSE = ${(points.reduce((s,p)=>s+(p.y-predict(p.x))**2,0)/points.length).toFixed(3)}`};
}

function Plot({model}) {
  const points=[...model.points,...(model.line||[])];
  const xs=points.map(p=>p.x), ys=points.map(p=>p.y);
  const scale=(v,values,size)=> (v-Math.min(...values))/(Math.max(...values)-Math.min(...values)||1)*size;
  const x=p=>32+scale(p.x,xs,296), y=p=>140-scale(p.y,ys,116);
  const label=points[0].label;
  return <svg className="lab-chart" viewBox="0 0 360 170" role="img" aria-label={model.result}>
    <path d="M28 14V145H338" stroke="#68828a" fill="none"/><text x="342" y="150" fill="white">x</text><text x="12" y="17" fill="white">y</text>
    {model.line && <line x1={x(model.line[0])} y1={y(model.line[0])} x2={x(model.line[1])} y2={y(model.line[1])} stroke="#81ebc2" strokeWidth="2"/>}
    {model.points.map((p,i)=>p.query?<path key={i} d={`M${x(p)} ${y(p)-8}l8 8 -8 8 -8 -8z`} fill="none" stroke="white" strokeWidth="2"/>:
      <circle key={i} cx={x(p)} cy={y(p)} r="4" fill={p.label===label?"#82dcff":"#ffae83"}><title>{[p.x,p.y,p.label].filter(v=>v!==undefined).join(", ")}</title></circle>)}
  </svg>;
}
export default function PointLab({kind}) {
  const isClass=kind==="classification";
  const [text,setText]=useState(examples[kind]);
  const [qx,setX]=useState("3"), [qy,setY]=useState("2");
  const [method,setMethod]=useState("logistic"), [offset,setOffset]=useState("0");
  const [model,setModel]=useState(()=>calculate(examples[kind],isClass,3,2));
  const [error,setError]=useState("");
  function run(e) {
    e.preventDefault();
    try {setModel(calculate(text,isClass,Number(qx),Number(qy),method,Number(offset)));setError("");}
    catch(err){setError(err.message);}
  }
  return <section className="lab-panel"><h2>{isClass?"Classify a point · Phân loại một điểm":"Fit a line · Khớp đường hồi quy"}</h2>
    <p>{isClass?"Enter x, y and a class label per row. Logistic regression standardizes the inputs and fits 300 gradient steps. · So sánh hồi quy logistic với nhãn của điểm gần nhất. Xác suất là đầu ra của mô hình trên dữ liệu bạn nhập.":
    "Each row is an (x, y) observation. Least squares fits the line that minimizes squared vertical errors. · Sửa các cặp số để xem một điểm ngoại lệ kéo đường hồi quy như thế nào."}</p>
    <form onSubmit={run}><label>Training points · Điểm huấn luyện<textarea maxLength={3500} rows="5" value={text} onChange={e=>setText(e.target.value)}/></label>
    {isClass?<label>Classifier · Bộ phân loại<select value={method} onChange={e=>setMethod(e.target.value)}><option value="logistic">Logistic regression</option><option value="nearest">1-nearest neighbour</option></select></label>:
    <label>Slope adjustment · Điều chỉnh độ dốc ({offset})<input type="range" min="-5" max="5" step=".25" value={offset} onChange={e=>setOffset(e.target.value)}/></label>}
    <div className="lab-controls"><label>Query x<input type="number" min="-10000" max="10000" step="any" required value={qx} onChange={e=>setX(e.target.value)}/></label>
    {isClass && <label>Query y<input type="number" min="-10000" max="10000" step="any" required value={qy} onChange={e=>setY(e.target.value)}/></label>}
    <button>Predict · Dự đoán</button></div></form>
    {error?<p role="alert">{error}</p>:<><Plot model={model}/><output>{model.result}</output></>}
  </section>;
}
