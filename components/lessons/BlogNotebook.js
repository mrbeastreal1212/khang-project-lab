"use client";

import {useEffect,useState} from "react";

const key="khang-project-lab:posts:v1";
function readEntries() {
  const value=JSON.parse(localStorage.getItem(key)||"[]");
  if(!Array.isArray(value)||!value.every(p=>p && typeof p.id==="string" && typeof p.title==="string" && typeof p.content==="string")) {
    throw Error("Kho bài trên máy không đúng định dạng.");
  }
  return value;
}
export default function BlogNotebook() {
  const [entries,setEntries]=useState([]),[ready,setReady]=useState(false);
  const [title,setTitle]=useState(""),[content,setContent]=useState(""),[message,setMessage]=useState("");
  useEffect(()=>{
    const refresh=()=>{try{setEntries(readEntries());setReady(true);}catch{setReady(false);setMessage("Không đọc được kho bài. Kiểm tra quyền lưu trữ của trình duyệt.");}};
    refresh();window.addEventListener("storage",refresh);return ()=>window.removeEventListener("storage",refresh);
  },[]);
  function save(e) {
    e.preventDefault();
    if(!title.trim()||!content.trim()){setMessage("Hãy nhập tiêu đề và nội dung.");return;}
    try {
      const post={id:crypto.randomUUID(),title:title.trim(),content:content.trim()};
      const next=[post,...readEntries()];localStorage.setItem(key,JSON.stringify(next));
      setEntries(next);setTitle("");setContent("");setMessage("Đã lưu trên trình duyệt · Saved locally.");
    }catch{setMessage("Không lưu được. Nội dung của bạn vẫn ở trong biểu mẫu.");}
  }
  return <section className="lab-panel"><h2>Sổ bài viết · Blog notebook</h2><p>Viết bài và mở lại bằng cùng trình duyệt. Chỉ thiết bị này lưu bài của bạn. · Posts stay in this browser.</p>
    <form onSubmit={save}><label>Tiêu đề · Title<input maxLength={140} required value={title} onChange={e=>setTitle(e.target.value)}/></label>
    <label>Nội dung · Post<textarea maxLength={10000} required rows={5} value={content} onChange={e=>setContent(e.target.value)}/></label><button disabled={!ready}>Lưu bài · Save</button></form>
    <output role="status">{message}</output><h3>Bài đã lưu · Saved posts ({entries.length})</h3>
    {!entries.length && <p>Chưa có bài viết.</p>}{entries.map(p=><article className="saved-entry" key={p.id}><h4>{p.title}</h4><p>{p.content}</p></article>)}</section>;
}
