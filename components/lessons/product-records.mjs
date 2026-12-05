export function publicProductList(value) {
  if(!Array.isArray(value) || value.length>1000)throw Error("Invalid catalogue.");
  const ids=new Set();
  return value.map(item=>{
    if(!item || !Number.isSafeInteger(item.id) || ids.has(item.id) ||
      typeof item.title!=="string" || !item.title.trim() || typeof item.category!=="string" ||
      typeof item.description!=="string" || typeof item.price!=="number" || !Number.isFinite(item.price) || item.price<0)
      throw Error("Invalid product.");
    ids.add(item.id);
    return {id:item.id,title:item.title,category:item.category,description:item.description,price:item.price};
  });
}

async function productDb() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open("kpl-product-workshops-v1",1);
    request.onupgradeneeded=()=>{
      const db=request.result;
      db.createObjectStore("entries",{keyPath:"id",autoIncrement:true});
      db.createObjectStore("stock",{keyPath:"code"});
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
export async function storedProducts(store) {
  const db=await productDb();
  try{
    return await new Promise((resolve,reject)=>{
      const req=db.transaction(store).objectStore(store).getAll();
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
    });
  }finally{db.close();}
}
export async function addProduct(store,record) {
  const db=await productDb();
  try{
    return await new Promise((resolve,reject)=>{
      const transaction=db.transaction(store,"readwrite");
      transaction.objectStore(store).add(record);
      transaction.oncomplete=()=>resolve();
      transaction.onabort=()=>reject(transaction.error);
      transaction.onerror=()=>reject(transaction.error);
    });
  }finally{db.close();}
}
export function makeStock(code,name,price,quantity,category) {
  const record={code:code.trim().toUpperCase(),name:name.trim(),price:Number(price),quantity:Number(quantity),category:category.trim()};
  if(!record.code || !record.name || !record.category || !String(price).trim() || !String(quantity).trim() ||
    !Number.isFinite(record.price) || record.price<0 || !Number.isSafeInteger(record.quantity) || record.quantity<0 ||
    !Number.isSafeInteger(Math.round(record.price*100)) || Math.abs(record.price*100-Math.round(record.price*100))>0.00001 ||
    !Number.isSafeInteger(Math.round(record.price*100)*record.quantity))
    throw Error("Check the code, name, category, price and whole quantity / Kiểm tra mã, tên, nhóm, giá và số lượng nguyên.");
  return record;
}

export function stockValue(row){return Math.round(row.price*100)*row.quantity/100;}
