"use client";

import {useState} from "react";

const experiments={
  fruit:{labels:["Apple","Tomato"],counts:[[34,19],[8,35]]},
  pets:{labels:["Cat","Dog"],counts:[[40,40],[27,53]]},
};
export default function ClassifierErrors(){
  const [task,setTask]=useState("fruit"),[target,setTarget]=useState(0);
  const {labels,counts}=experiments[task];
  const hits=counts[target][target], actual=hits+counts[target][1-target], predicted=hits+counts[1-target][target];
  return <section className="lab-panel"><h2>Kiểm tra sai số 5-NN · Explore measured errors</h2>
    <p>Chọn bộ dữ liệu và lớp cần đánh giá. Hàng là nhãn thật, cột là nhãn dự đoán.</p>
    <div className="lab-controls"><label>Tập kiểm thử · Task<select value={task} onChange={e=>setTask(e.target.value)}><option value="fruit">Apples vs Tomatoes</option><option value="pets">Dogs vs Cats</option></select></label>
    <label>Lớp mục tiêu · Class<select value={target} onChange={e=>setTarget(Number(e.target.value))}>{labels.map((l,i)=><option key={l} value={i}>{l}</option>)}</select></label></div>
    <table className="lesson-table"><thead><tr><th>Actual / predicted</th>{labels.map(l=><th key={l}>{l}</th>)}</tr></thead><tbody>{counts.map((row,i)=><tr key={i}><th>{labels[i]}</th>{row.map((n,j)=><td key={j}>{n}</td>)}</tr>)}</tbody></table>
    <output>Precision {hits}/{predicted} = {(hits/predicted*100).toFixed(1)}% · Recall {hits}/{actual} = {(hits/actual*100).toFixed(1)}%</output>
  </section>;
}
