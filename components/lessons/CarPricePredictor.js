"use client";

import { useRef, useState } from "react";
import { categoryKeys, estimatePrice, numberKeys, readPriceModel } from "./car-price-inference.mjs";
import styles from "./CarPrice.module.css";

const labels = {"Year":"Năm sản xuất","Engine Size":"Dung tích động cơ","Mileage":"Quãng đường đã đi",
  "Brand":"Hãng xe","Model":"Mẫu xe","Fuel Type":"Nhiên liệu","Transmission":"Hộp số","Condition":"Tình trạng"};

export default function CarPricePredictor() {
  const [model, setModel] = useState(null);
  const [fields, setFields] = useState({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [price, setPrice] = useState(null);
  const request = useRef(0);
  async function load(file) {
    const current = ++request.current;
    setBusy(Boolean(file)); setModel(null); setMessage(""); setPrice(null);
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error("Maximum 1 MiB / Tối đa 1 MiB.");
      let data;
      try { data = JSON.parse(await file.text()); }
      catch { throw new Error("Invalid JSON / JSON không hợp lệ."); }
      if (request.current !== current) return;
      const next = readPriceModel(data);
      const initial = {};
      for (const key of categoryKeys) initial[key] = next.categories[key][0];
      for (const key of numberKeys) initial[key] = "";
      setFields(initial); setModel(next);
    } catch (error) { if (current === request.current) setMessage(error.message); }
    finally { if (current === request.current) setBusy(false); }
  }
  function change(key, value) {
    setFields(previous => ({...previous, [key]:value})); setPrice(null); setMessage("");
  }
  function predict(event) {
    event.preventDefault(); setPrice(null); setMessage("");
    try { setPrice(estimatePrice(model, fields)); }
    catch (error) { setMessage(error.message); }
  }
  return <section className="detail-section" aria-labelledby="car-predict">
    <h2 className="detail-section-title" id="car-predict">Predict a car price / Dự đoán giá xe</h2>
    <p className="detail-text">Open your private model JSON, then enter a car’s details. The file stays in your browser. / Mở tệp mô hình riêng trên máy, rồi nhập thông tin xe. Trình duyệt xử lý tại chỗ.</p>
    <label className={styles.file}>Model JSON / Tệp mô hình
      <input type="file" accept=".json,application/json" onChange={e => load(e.target.files[0])}/>
    </label>
    {busy && <p role="status">Reading / Đang đọc…</p>}
    {model && <form onSubmit={predict} noValidate>
      <p role="status">Model loaded / Đã nạp: <strong>{model.estimator}</strong></p>
      <div className={styles.grid}>
        {numberKeys.map((key,i) => <label key={key}>{labels[key]} / {key}
          <input type="number" required min={model.minimum[i]} max={model.maximum[i]} step={key === "Year" ? "1" : "any"}
            placeholder={model.minimum[i]+" – "+model.maximum[i]} value={fields[key]} onChange={e=>change(key,e.target.value)}/>
        </label>)}
        {categoryKeys.map(key => <label key={key}>{labels[key]} / {key}
          <select value={fields[key]} onChange={e=>change(key,e.target.value)}>
            {model.categories[key].map(value=><option key={value}>{value}</option>)}
          </select>
        </label>)}
      </div>
      <button className="btn btn-primary" type="submit">Predict / Dự đoán</button>
    </form>}
    {message && <p role="alert">{message}</p>}
    {price !== null && <p role="status" className={styles.result}>Estimated price / Giá ước tính: <strong>{price.toLocaleString("en-US", {maximumFractionDigits:2})}</strong> (dataset price units / đơn vị giá trong dữ liệu).</p>}
  </section>;
}
