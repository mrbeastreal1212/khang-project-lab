"use client";

import {useRef,useState} from "react";
import {parseCsv} from "./csv-workbench.mjs";
const specs={
  student:{title:"Lọc bảng học sinh · Student records",columns:["Name","Class","Average_Score","Gender"]},
  payroll:{title:"Phân tích bảng lương · Payroll",columns:["Age","Salary"]},
  fleet:{title:"Thống kê đội xe · Vehicle distributions",columns:["Brand","Price","Fuel Type","Year","Condition","Engine Size","Mileage","Transmission","Model"]},
  house:{title:"Diện tích và giá nhà · House price regression",columns:["Area (m2)","Price (VND)"]},
  laptop:{title:"RAM và giá laptop · Laptop price regression",columns:["RAM","Price"]},
};
function numeric(v) {return v!==undefined && v!=="" && Number.isFinite(Number(v)) && Math.abs(Number(v))<=1e12 ? Number(v) : null;}
function pretty(x){return x===null?"—":new Intl.NumberFormat("vi-VN",{maximumFractionDigits:3}).format(x);}
function Regression({records,xcol,ycol}) {
  const [query,setQuery]=useState("");
  const points=records.map(r=>[numeric(r[xcol]),numeric(r[ycol])]).filter(([x,y])=>x!==null&&y!==null&&x>0&&y>=0);
  if(points.length<5)return <p>Cần ít nhất 5 cặp số hợp lệ để huấn luyện và đánh giá.</p>;
  const train=points.filter((_,i)=>i%5!==4), test=points.filter((_,i)=>i%5===4);
  const mx=train.reduce((s,[x])=>s+x,0)/train.length,my=train.reduce((s,[,y])=>s+y,0)/train.length;
  const xx=train.reduce((s,[x])=>s+(x-mx)**2,0);
  if(!xx)return <p>Tập huấn luyện phải có ít nhất hai giá trị {xcol} khác nhau.</p>;
  const slope=train.reduce((s,[x,y])=>s+(x-mx)*(y-my),0)/xx,predict=x=>my+slope*(x-mx);
  const mae=test.reduce((s,[x,y])=>s+Math.abs(predict(x)-y),0)/test.length;
  const tstMean=test.reduce((s,[,y])=>s+y,0)/test.length;
  const ss=test.reduce((s,[,y])=>s+(y-tstMean)**2,0);
  const min=Math.min(...train.map(p=>p[0])),max=Math.max(...train.map(p=>p[0]));
  const q=numeric(query), estimated=q!==null && q>=min && q<=max?predict(q):null;
  return <><p>Cứ 5 dòng hợp lệ, giữ lại dòng thứ năm để đánh giá. · {train.length} train, {test.length} test. MAE {pretty(mae)} · R² {pretty(ss?1-test.reduce((s,[x,y])=>s+(y-predict(x))**2,0)/ss:null)}</p>
    <label>{xcol} ({pretty(min)} – {pretty(max)})<input type="number" step="any" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    <output>{query===""?"Nhập giá trị để dự đoán.":estimated===null?"Giá trị ngoài phạm vi huấn luyện.":estimated<0?"Mô hình cho giá âm, không có ước tính hợp lệ.":ycol+" ≈ "+pretty(estimated)}</output></>;
}
function Student({records}) {
  const [grade,setGrade]=useState(""),[gender,setGender]=useState(""),[limit,setLimit]=useState("10");
  const matches=records.filter(r=>numeric(r.Average_Score)!==null && Number(r.Average_Score)<=Number(limit) && (!grade||r.Class===grade) && (!gender||r.Gender===gender));
  const vals=matches.map(r=>Number(r.Average_Score));
  return <><div className="lab-controls">{[["Class",grade,setGrade],["Gender",gender,setGender]].map(([k,v,set])=><label key={k}>{k}<select value={v} onChange={e=>set(e.target.value)}><option value="">Tất cả</option>{[...new Set(records.map(r=>r[k]).filter(Boolean))].map(s=><option key={s}>{s}</option>)}</select></label>)}
    <label>Điểm tối đa ({limit})<input type="range" min="0" max="10" step=".1" value={limit} onChange={e=>setLimit(e.target.value)}/></label></div>
    <output>{matches.length} học sinh · Điểm trung bình: {pretty(vals.length?vals.reduce((a,b)=>a+b)/vals.length:null)}</output>
    <ol className="practice-list">{matches.slice(0,50).map((r,i)=><li key={i}>{r.Name} · {r.Average_Score}</li>)}</ol></>;
}
function Payroll({records}){
  const [age,setAge]=useState("30"),[salary,setSalary]=useState("50000"),[maxAge,setMaxAge]=useState("40");
  const rows=records.filter(r=>numeric(r.Age)!==null && numeric(r.Salary)!==null && Number(r.Age)>=0 && Number(r.Salary)>=0);
  return <><div className="lab-controls">{[["Tuổi lớn hơn",age,setAge],["Mức lương trên",salary,setSalary],["Và tuổi dưới",maxAge,setMaxAge]].map(([l,v,set])=><label key={l}>{l}<input type="number" min="0" value={v} onChange={e=>set(e.target.value)}/></label>)}</div>
    <output>Tổng lương: {pretty(rows.reduce((s,r)=>s+Number(r.Salary),0))} · {rows.length}/{records.length} dòng hợp lệ</output>
    {age!=="" && <p>Trên {age} tuổi: {rows.filter(r=>Number(r.Age)>Number(age)).length}</p>}
    {salary!=="" && maxAge!=="" && <p>Lương trên {salary} và tuổi dưới {maxAge}: {rows.filter(r=>Number(r.Salary)>Number(salary)&&Number(r.Age)<Number(maxAge)).length}</p>}</>;
}
function Fleet({records}){
  const [field,setField]=useState("Brand");
  const groups=new Map();
  for(const row of records){const key=row[field];if(!key)continue;const group=groups.get(key)||{n:0,sum:0,prices:0};group.n++;const v=numeric(row.Price);if(v!==null){group.sum+=v;group.prices++;}groups.set(key,group);}
  return <><label>Gom nhóm theo · Group by<select value={field} onChange={e=>setField(e.target.value)}>{specs.fleet.columns.filter(k=>k!=="Price").map(k=><option key={k}>{k}</option>)}</select></label>
    <div className="lab-scroll"><table className="lesson-table"><caption>50 nhóm phổ biến nhất · Most frequent groups</caption><thead><tr><th>{field}</th><th>Số xe</th><th>Giá trung bình</th></tr></thead><tbody>{[...groups].sort((a,b)=>b[1].n-a[1].n).slice(0,50).map(([k,g])=><tr key={k}><th>{k}</th><td>{g.n}</td><td>{pretty(g.prices?g.sum/g.prices:null)}</td></tr>)}</tbody></table></div></>;
}
export default function StudyTables({kind}) {
  const spec=specs[kind], [records,setRecords]=useState(null),[message,setMessage]=useState(""),seq=useRef(0);
  async function load(file){
    if(!file)return;
    const token=++seq.current;setRecords(null);setMessage("Đang đọc · Reading…");
    try {
      if(file.size>4e6)throw Error("Tối đa 4 MB.");
      const {headers,records:values}=parseCsv(await file.text(),{maxChars:4e6,maxRecords:25000});
      const missing=spec.columns.filter(k=>!headers.includes(k));if(missing.length)throw Error("Thiếu cột: "+missing.join(", "));
      if(seq.current===token){setRecords(values.map(row=>Object.fromEntries(headers.map((k,i)=>[k,row[i]]))));setMessage(values.length+" dòng · rows");}
    }catch(err){if(seq.current===token)setMessage(err.message);}
  }
  return <section className="lab-panel"><h2>{spec.title}</h2><p>Chọn CSV của bạn. Các cột cần có · Required columns: <code>{spec.columns.join(", ")}</code>.</p>
    <label>CSV tại máy · Local CSV<input type="file" accept=".csv,text/csv" onChange={e=>load(e.target.files[0])}/></label>
    <output role="status">{message}</output>{records && (kind==="student"?<Student records={records}/>:kind==="payroll"?<Payroll records={records}/>:kind==="fleet"?<Fleet records={records}/>:<Regression records={records} xcol={spec.columns[0]} ycol={spec.columns[1]}/>)}</section>;
}
