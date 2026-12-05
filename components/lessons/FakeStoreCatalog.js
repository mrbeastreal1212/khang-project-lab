"use client";
import {useEffect,useRef,useState} from "react";
import {publicProductList} from "./product-records.mjs";

export default function FakeStoreCatalog(){
  const [items,setItems]=useState([]),[search,setSearch]=useState(""),[category,setCategory]=useState(""),[pending,setPending]=useState(false),[message,setMessage]=useState("");
  const controller=useRef(null);
  useEffect(()=>{live();return ()=>{controller.current?.abort();controller.current=null;};},[]);
  async function live(){
    controller.current?.abort();
    const request=new AbortController();controller.current=request;
    const timer=setTimeout(()=>request.abort(),8000);
    setPending(true);setMessage("");
    try{
      const response=await fetch("https://fakestoreapi.com/products",{signal:request.signal,credentials:"omit",referrerPolicy:"no-referrer"});
      if(!response.ok)throw Error("HTTP "+response.status);
      const products=publicProductList(await response.json());
      if(controller.current!==request)return;
      setItems(products);setCategory("");setSearch("");
      if(!products.length)setMessage("The API returned an empty catalogue / API trả về danh mục trống.");
    }catch{if(controller.current===request)setMessage("Could not load Fake Store API. Try again. / Không tải được danh mục của Fake Store API. Hãy thử lại.");}
    finally{clearTimeout(timer);if(controller.current===request)setPending(false);}
  }
  const shown=items.filter(p=>(!category||p.category===category)&&p.title.toLowerCase().includes(search.trim().toLowerCase()));
  return <section className="lab-panel"><h2>Product catalogue / Danh mục sản phẩm</h2>
    <p>Browse products returned by Fake Store API. / Tìm theo tên, chọn nhóm và mở sản phẩm để xem thông tin.</p>
    <div className="lab-controls"><button type="button" disabled={pending} onClick={live}>{pending?"Loading / Đang tải…":"Load live catalogue / Tải từ API"}</button>
</div>
    <label>Search title / Tìm theo tên<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    <label>Category / Nhóm<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All / Tất cả</option>{[...new Set(items.map(p=>p.category))].sort().map(c=><option key={c}>{c}</option>)}</select></label>
    <p role="status">{message}</p><p>Fake Store API · {shown.length} / {items.length}</p>
    {items.length>0 && !shown.length && <p>No matching products / Không có mặt hàng phù hợp.</p>}
    {shown.map(p=><details key={p.id} className="saved-entry"><summary>{p.title} · {p.price}</summary><p>{p.category}</p><p>{p.description}</p></details>)}
  </section>;
}
