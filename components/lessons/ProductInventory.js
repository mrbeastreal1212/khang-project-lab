"use client";
import {useEffect,useState} from "react";
import {addProduct,makeStock,stockValue,storedProducts} from "./product-records.mjs";
const empty={code:"",name:"",price:"",quantity:"",category:""};
const labels={code:"Code / Mã",name:"Name / Tên",price:"Unit price / Đơn giá",quantity:"Quantity / Số lượng",category:"Category / Loại"};
export default function ProductInventory(){
  const [saved,setSaved]=useState([]),[form,setForm]=useState(empty),[query,setQuery]=useState(""),[sort,setSort]=useState(false),[message,setMessage]=useState(""),[ready,setReady]=useState(false),[saving,setSaving]=useState(false);
  useEffect(()=>{
    let active=true;
    async function refresh(){try{const data=await storedProducts("stock");if(active){setSaved(data);setReady(true);}}catch{if(active)setMessage("Browser storage unavailable / Trình duyệt chưa cho phép lưu.");}}
    refresh();window.addEventListener("focus",refresh);return ()=>{active=false;window.removeEventListener("focus",refresh);};
  },[]);
  async function save(e){
    e.preventDefault();if(saving)return;setSaving(true);let row;
    try{row=makeStock(form.code,form.name,form.price,form.quantity,form.category);
      if([...saved].some(x=>x.code===row.code))throw Error("Duplicate code / Mã đã tồn tại.");
      await addProduct("stock",row);setSaved(await storedProducts("stock"));setForm(empty);setQuery("");setMessage("Saved locally / Đã lưu trên máy.");
    }catch(error){setMessage(error.name==="ConstraintError"?"Duplicate code / Mã đã tồn tại.":error.name==="Error"?error.message:"Unable to save / Không lưu được.");}
    finally{setSaving(false);}
  }
  let matches=[...saved].filter(p=>p.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  if(sort)matches.sort((a,b)=>a.price-b.price||a.code.localeCompare(b.code));
  const value=matches.reduce((total,row)=>total+BigInt(Math.round(row.price*100))*BigInt(row.quantity),0n);
  return <section className="lab-panel"><h2>Inventory / Kho hàng</h2><p>Add stock, find products by name and compare unit prices. Các giá trị dùng cùng đơn vị do người nhập chọn.</p>
    <form onSubmit={save}><div className="lab-controls">{Object.keys(empty).map(k=><label key={k}>{labels[k]}<input required type={["price","quantity"].includes(k)?"number":"text"} min={["price","quantity"].includes(k)?0:undefined} step={k==="price"?".01":k==="quantity"?"1":undefined} maxLength={k==="code"?32:100} value={form[k]} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))}/></label>)}</div>
      <button type="submit" disabled={!ready||saving}>Add stock / Thêm mặt hàng</button></form><p role="status">{message}</p>
    <label>Find by name / Tìm theo tên<input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><label><input type="checkbox" checked={sort} onChange={e=>setSort(e.target.checked)}/> Lowest unit price first / Xếp đơn giá tăng dần</label>
    <p>{matches.length} products · Tổng giá trị đang hiển thị: <strong>{(value/100n).toLocaleString()}.{String(value%100n).padStart(2,"0")}</strong></p>
    {matches.map(p=><article key={p.code} className="saved-entry"><h3>{p.code} · {p.name}</h3><p>{p.category} · {p.quantity} × {p.price} = <strong>{stockValue(p).toLocaleString()}</strong></p></article>)}
    {!matches.length && <p>{saved.length ? "No matching products / Không tìm thấy mặt hàng." : "Enter the first stock item above / Nhập mặt hàng đầu tiên ở trên."}</p>}
  </section>;
}
