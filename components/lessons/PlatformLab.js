"use client";

import { useState } from "react";

// A turn is a physics tick. y=0 is floor level; tile 4 and tile 8 are gaps.
const floor=[0,0,0,0,null,0,0,0,null,0,0,0];
const start={x:0,y:0,vy:0,state:"playing",ticks:0};
function advance(p,dx,jump) {
  if(p.state!=="playing") return p;
  const x=Math.min(floor.length-1,Math.max(0,p.x+dx));
  let vy=jump && floor[p.x]===p.y ? 2 : p.vy-1;
  let y=p.y+vy;
  if(floor[x]!==null && p.y>=floor[x] && y<=floor[x]) { y=floor[x]; vy=0; }
  const state=y<0?"fell":x===floor.length-1&&y===0?"finished":"playing";
  return {x,y,vy,state,ticks:p.ticks+1};
}
export default function PlatformLab() {
  const [p,setPlayer]=useState(start);
  const move=(dx,jump=false)=>setPlayer(prev=>advance(prev,dx,jump));
  const controls=[["← Left · Trái",-1,false],["→ Right · Phải",1,false],["↗ Jump · Nhảy",1,true],["↓ Wait · Chờ",0,false]];
  function key(e) {
    const action={ArrowLeft:[-1,false],ArrowRight:[1,false],ArrowUp:[1,true],ArrowDown:[0,false]}[e.key];
    if(action){e.preventDefault();move(...action);}
  }
  return <section className="lab-panel"><h2>Cross the gaps · Vượt hố</h2>
    <p>Move one tile each turn. Jump from solid ground and land at the flag. · Mỗi nút chạy một nhịp vật lý. Chọn sân chơi để dùng phím mũi tên, hoặc dùng các nút bên dưới.</p>
    <div className="lab-stage" tabIndex="0" role="group" aria-label="Game board · Sân chơi" onKeyDown={key}>
      <svg viewBox="0 0 360 125" className="lab-chart" aria-hidden="true">{floor.map((v,i)=>v!==null&&<rect key={i} x={i*30} y="103" width="30" height="15" fill="#507774"/>)}<path d="M344 103V67l13 6-13 6" stroke="#ffa167" fill="#ffa167"/>
      {p.state!=="fell"&&<rect x={p.x*30+5} y={82-18*p.y} width="20" height="20" rx="4" fill="#87e8c5"/>}</svg></div>
    <output>{p.state==="finished"?"Finish · Về đích":p.state==="fell"?"Fell · Đã rơi":"Playing · Đang chơi"} · x={p.x}, y={p.y} · t={p.ticks}</output>
    <div className="lab-controls">{controls.map(([name,dx,jump])=><button key={name} disabled={p.state!=="playing"} onClick={()=>move(dx,jump)}>{name}</button>)}<button onClick={()=>setPlayer(start)}>Reset · Chơi lại</button></div>
    <p>A new browser exercise on gravity and collision, inspired by the GameMaker coursework. · Bài thực hành mới dùng trọng lực rời rạc và va chạm với mặt đất.</p>
  </section>;
}
