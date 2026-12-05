"use client";
import {useEffect,useState} from "react";
import {addProduct,storedProducts} from "./product-records.mjs";

export default function ProductPagination(){
  const [saved,setSaved]=useState([]),[page,setPage]=useState(1),[name,setName]=useState(""),[description,setDescription]=useState(""),[message,setMessage]=useState(""),[ready,setReady]=useState(false),[saving,setSaving]=useState(false);
  useEffect(()=>{
    let active=true;
    async function refresh(){try{const data=await storedProducts("entries");if(active){setSaved(data);setReady(true);}}catch{if(active)setMessage("Browser storage unavailable / Trình duyệt chưa cho phép lưu.");}}
    refresh();window.addEventListener("focus",refresh);return ()=>{active=false;window.removeEventListener("focus",refresh);};
  },[]);
  async function save(event){
    event.preventDefault();if(saving)return;
    if(!name.trim() || !description.trim()){setMessage("Enter a name and description / Nhập đủ tên và mô tả.");return;}
    setSaving(true);
    try{
      await addProduct("entries",{name:name.trim(),description:description.trim()});
      const data=await storedProducts("entries");setSaved(data);setPage(1);setName("");setDescription("");setMessage("Saved on this browser / Đã lưu trong trình duyệt.");
    }catch{setMessage("Save failed / Không lưu được. Kiểm tra quyền lưu trữ.");}
    finally{setSaving(false);}
  }
  const rows=[...saved].reverse().map(p=>({id:"user-"+p.id,name:p.name,description:p.description}));
  const pages=Math.max(1,Math.ceil(rows.length/10));
  return <section className="lab-panel"><h2>Product entries / Sổ sản phẩm</h2><p>Add a name and description, then browse ten entries per page. Mục bạn thêm sẽ xuất hiện đầu trang và được lưu trong trình duyệt này.</p>
    <form onSubmit={save}><label>Product name / Tên sản phẩm<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
      <label>Description / Mô tả<textarea required maxLength={800} value={description} onChange={e=>setDescription(e.target.value)}/></label>
      <button type="submit" disabled={!ready||saving}>Add product / Thêm sản phẩm</button></form>
    <p role="status">{message}</p><h3>Entries / Danh sách ({rows.length})</h3>
    {!rows.length && <p>Your list is empty. Add the first product above. / Nhập sản phẩm đầu tiên bằng biểu mẫu trên.</p>}
    <ol start={(page-1)*10+1}>{rows.slice((page-1)*10,page*10).map(p=><li key={p.id}><strong>{p.name}</strong><p>{p.description}</p></li>)}</ol>
    <div className="lab-controls"><button type="button" disabled={page===1} onClick={()=>setPage(x=>x-1)}>Previous / Trước</button><span>{page}/{pages}</span><button type="button" disabled={page>=pages} onClick={()=>setPage(x=>x+1)}>Next / Sau</button></div>
  </section>;
}
