"use client";

import { useEffect, useState } from "react";
import { bstTrace, pruneTrace, sortTrace } from "./algorithm-steps.mjs";

const labs = {
  sort: { title: "Bubble sort · Sắp xếp nổi bọt", initial: "7, 3, 9, 2, 5",
    help: "Compare adjacent values. Each pass moves its largest unfinished value to the right. · Mỗi lượt đưa giá trị lớn nhất của phần chưa sắp xếp sang phải." },
  bst: { title: "Build a search tree · Dựng cây tìm kiếm", initial: "8, 4, 12, 6, 2",
    help: "Insert in order. Smaller keys go left, larger keys go right. · Thử nhập cùng các số theo thứ tự tăng dần rồi so sánh hình dạng cây." },
  prune: { title: "Peel a tree · Bóc từng lớp lá", initial: "1 2\n2 3\n3 4\n4 5",
    help: "Vertices are numbered from 1. Enter one pair per line. · Mỗi dòng ghi hai đầu của một cạnh, cách nhau bằng dấu cách." },
};
function compute(kind, n, input) {
  if (kind === "bst") return bstTrace(input);
  return kind === "sort" ? sortTrace(input) : pruneTrace(n,input);
}

function Tree({nodes, activeKey}) {
  const positions = [];
  let rank = 0;
  function place(i,depth) {
    if (i === undefined) return;
    place(nodes[i].left,depth+1);
    positions[i] = {x: 25 + rank++ * 48,y:25+depth*52};
    place(nodes[i].right,depth+1);
  }
  place(0,0);
  const height = Math.max(...positions.map(p=>p.y))+25;
  return <div className="lab-scroll"><svg width={Math.max(120,rank*48+8)} height={height} role="img" aria-label={nodes.map((n,i)=>n.key+" (L "+(nodes[n.left]?.key??"–")+", R "+(nodes[n.right]?.key??"–")+")").join(", ")}>
    {nodes.flatMap((node,i)=>[node.left,node.right].filter(v=>v!==undefined).map(j=><line key={j} x1={positions[i].x} y1={positions[i].y} x2={positions[j].x} y2={positions[j].y} stroke="#83a9af" />))}
    {nodes.map((node,i)=><g key={node.key} transform={`translate(${positions[i].x} ${positions[i].y})`}><circle r="20" fill={activeKey===node.key?"#81ebc2":"#243940"} /><text textAnchor="middle" dy="4" fill={activeKey===node.key?"#102421":"white"} fontSize="12">{node.key}</text></g>)}
  </svg></div>;
}

export default function TraceLab({kind}) {
  const config = labs[kind];
  const [input,setInput] = useState(config.initial);
  const [count,setCount] = useState("5");
  const [frames,setFrames] = useState(()=>compute(kind,5,config.initial));
  const [step,setStep] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [speed,setSpeed] = useState("650");
  const [error,setError] = useState("");
  const last = step === frames.length-1;
  useEffect(()=>{
    if (!playing || last) return;
    const id = setTimeout(()=>setStep(step+1),Number(speed));
    return ()=>clearTimeout(id);
  },[playing,last,speed,step]);
  function run(e) {
    e.preventDefault();
    setPlaying(false);
    try { setFrames(compute(kind,count,input)); setError(""); setStep(0); }
    catch (err) {setError(err.message);}
  }
  const frame = frames[step];
  return <section className="lab-panel"><h2>{config.title}</h2><p>{config.help}</p>
    <form onSubmit={run}>{kind==="prune" && <label>Vertices · Số đỉnh<input type="number" min="1" max="24" required value={count} onChange={e=>setCount(e.target.value)} /></label>}
    <label>{kind==="prune"?"Edges · Cạnh":"Values · Dãy số"}<textarea rows={kind==="prune"?4:2} maxLength={512} value={input} onChange={e=>setInput(e.target.value)} /></label>
    <button>Run · Chạy</button></form>
    {error && <p role="alert">{error}</p>}
    {!error && <><div className="lab-stage">{frame.nodes ? <Tree nodes={frame.nodes} activeKey={frame.activeKey}/> : <div className="lab-tokens">{frame.values.map((v,i)=><span key={i} data-active={frame.active?.includes(i)}>{v}</span>)}</div>}</div>
    <output>{step+1}/{frames.length} · {frame.note}</output>
    <div className="lab-controls"><button disabled={!step} onClick={()=>{setPlaying(false);setStep(step-1);}}>← Back · Lùi</button>
    <button disabled={last} onClick={()=>{setPlaying(false);setStep(step+1);}}>Next · Tiếp →</button>
    <button disabled={last} onClick={()=>setPlaying(!playing)}>{playing&&!last?"Pause · Dừng":"Play · Tự chạy"}</button>
    <label>Speed · Tốc độ<select value={speed} onChange={e=>setSpeed(e.target.value)}><option value="1000">1×</option><option value="650">1.5×</option><option value="250">4×</option></select></label></div></>}
  </section>;
}
