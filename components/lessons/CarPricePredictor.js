"use client";

import { useState } from "react";
import { estimatePrice, matchCarName, numberKeys, readPriceModel } from "./car-price-inference.mjs";
import useLocalModel from "./useLocalModel";
import styles from "./CarPrice.module.css";

const labels = {"Year":"Năm sản xuất","Engine Size":"Dung tích động cơ","Mileage":"Quãng đường đã đi",
  "Brand":"Hãng xe","Model":"Mẫu xe","Fuel Type":"Nhiên liệu","Transmission":"Hộp số","Condition":"Tình trạng"};

export default function CarPricePredictor() {
  const {model, error, retry} = useLocalModel("/models/car-price.json", readPriceModel);
  const [fields, setFields] = useState({});
  const [message, setMessage] = useState("");
  const [price, setPrice] = useState(null);
  const brands = model?.categories.Brand || [];
  const brand = matchCarName(fields.Brand, brands, "Brand");
  const names = model?.brandModels?.[brand] || [];
  function change(key, value) {
    setFields(previous => ({...previous, [key]:value}));
    setPrice(null); setMessage("");
  }
  function predict(event) {
    event.preventDefault(); setPrice(null); setMessage("");
    try {
      if (!brand) throw Error("Unknown brand / Hãng xe chưa có trong tập huấn luyện.");
      const name = matchCarName(fields.Model, names);
      if (!name) throw Error("Unknown model for this brand / Mẫu xe chưa có trong dữ liệu của hãng đã chọn.");
      setPrice(estimatePrice(model, {...fields, Brand:brand, Model:name}));
    } catch (err) { setMessage(err.message); }
  }
  return <section className="detail-section" aria-labelledby="car-predict">
    <h2 className="detail-section-title" id="car-predict">Predict a car price / Dự đoán giá xe</h2>
    <p className="detail-text">Choose a brand and model from the training set, then enter the car’s details. / Nhập hãng và mẫu xe có trong gợi ý, rồi điền thông số xe.</p>
    {error ? <p role="alert">Model unavailable / Chưa tải được mô hình. <button className="btn btn-secondary" onClick={retry}>Retry / Thử lại</button></p>
      : !model && <p role="status">Loading model / Đang tải mô hình…</p>}
    {model && <form onSubmit={predict} noValidate>
      <div className={styles.grid}>
        {["Brand","Model"].map(key => <label key={key}>{labels[key]} / {key}
          <input type="text" required list={"car-options-"+key} autoComplete="off" value={fields[key] || ""}
            placeholder={key === "Brand" ? "Toyota" : names[0] || "…"} onChange={e=>change(key,e.target.value)}/>
          <datalist id={"car-options-"+key}>{(key==="Brand" ? brands : names).map(v=><option key={v} value={v}/>)}</datalist>
        </label>)}
        {numberKeys.map((key,i) => <label key={key}>{labels[key]} / {key}
          <input type="number" required min={model.minimum[i]} max={model.maximum[i]} step={key === "Year" ? "1" : "any"}
            placeholder={model.minimum[i]+" – "+model.maximum[i]} value={fields[key] || ""} onChange={e=>change(key,e.target.value)}/>
        </label>)}
        {["Fuel Type","Transmission","Condition"].map(key => <label key={key}>{labels[key]} / {key}
          <select required value={fields[key] || ""} onChange={e=>change(key,e.target.value)}>
            <option value="">Choose / Chọn…</option>{model.categories[key].map(value=><option key={value}>{value}</option>)}
          </select>
        </label>)}
      </div>
      <button className="btn btn-primary" type="submit">Predict / Dự đoán</button>
    </form>}
    {message && <p role="alert">{message}</p>}
    {price !== null && <p role="status" className={styles.result}>Estimated price / Giá ước tính: <strong>{price.toLocaleString("en-US", {maximumFractionDigits:2})}</strong> (dataset price units / đơn vị giá trong dữ liệu).</p>}
  </section>;
}
