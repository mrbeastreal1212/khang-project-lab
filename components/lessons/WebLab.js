"use client";

import { useState } from "react";

export default function WebLab() {
  const [title,setTitle]=useState("Khang’s notebook");
  const [body,setBody]=useState("An experiment in layout.");
  const [accent,setAccent]=useState("#14574b");
  const [align,setAlign]=useState("left");
  const escape=value=>value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
  const source=`<article style="border-top: 5px solid ${accent}; text-align: ${align}">\n  <h2>${escape(title)}</h2>\n  <p>${escape(body)}</p>\n</article>`;
  return <section className="lab-panel"><h2>Design a card · Dựng thẻ nội dung</h2>
    <p>Edit the content and CSS to see the preview and HTML update together. · Thử đổi màu và căn lề rồi đối chiếu với mã HTML bên dưới.</p>
    <label>Heading · Tiêu đề<input maxLength={80} value={title} onChange={e=>setTitle(e.target.value)}/></label>
    <label>Paragraph · Nội dung<textarea maxLength={500} value={body} onChange={e=>setBody(e.target.value)}/></label>
    <div className="lab-controls"><label>Accent · Màu viền<input type="color" value={accent} onChange={e=>setAccent(e.target.value)}/></label>
    <label>Align · Căn lề<select value={align} onChange={e=>setAlign(e.target.value)}><option value="left">Left · Trái</option><option value="center">Center · Giữa</option><option value="right">Right · Phải</option></select></label></div>
    <article className="lab-preview" style={{borderTop:`5px solid ${accent}`,textAlign:align}}><h2>{title}</h2><p>{body}</p></article>
    <pre className="lab-code"><code>{source}</code></pre>
  </section>;
}
