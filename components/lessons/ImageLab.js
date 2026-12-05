"use client";

import { useRef, useState } from "react";
import { photoVector, predict, readPhoto, validateModel } from "./photoLab.mjs";
import styles from "./photoLab.module.css";

export default function ImageLab() {
  const modelInput = useRef(null);
  const photoInput = useRef(null);
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setResult("");
    setBusy(true);
    try {
      const file = modelInput.current.files[0];
      if (!file?.size || file.size > 1024*1024) throw Error("Choose a model under 1 MB / Chọn mô hình dưới 1 MB.");
      const model = JSON.parse(await file.text());
      validateModel(model);
      const {label, score} = predict(model, photoVector(await readPhoto(photoInput.current.files[0])));
      setResult(`${label === "apples" ? "Apple / Táo" : "Tomato / Cà chua"} · Tomato score / Điểm cà chua: ${score.toFixed(4)}`);
    } catch (error) {
      setResult(error instanceof SyntaxError ? "Invalid JSON / JSON không hợp lệ." : error.message);
    } finally { setBusy(false); }
  }
  return <section className="detail-section">
    <h2 className="detail-section-title">Classify a photo / Phân loại ảnh</h2>
    <p className="detail-text">Select a private RGB8 fruit model and an upright fruit photo. Both stay in your browser. / Chọn mô hình RGB8 và ảnh trái cây trên máy của bạn.</p>
    <form onSubmit={submit} onChange={() => setResult("")}>
      <fieldset className={styles.controls} disabled={busy}>
        <label>Fruit model / Mô hình (.json)<input required type="file" ref={modelInput} accept=".json,application/json"/></label>
        <label>Fruit photo / Ảnh trái cây<input required type="file" ref={photoInput} accept="image/png,image/jpeg"/></label>
        <button className="btn btn-primary" type="submit">{busy ? "Reading / Đang đọc…" : "Predict / Dự đoán"}</button>
      </fieldset>
    </form>
    <p className="detail-text" role="status">{result}</p>
    <details><summary>Prepare a private model / Tạo mô hình riêng</summary>
      <p className="detail-text">Download the trainer and run <code>python export_browser_mlp.py DATASET fruit.json</code>. Use a local folder containing train and test splits, each with apples and tomatoes. / Mỗi tập train và test cần hai thư mục apples và tomatoes.</p>
      <p className="detail-text">This 192 → 16 → 8 → 1 MLP samples RGB at 64 grid centres. It classified 63/96 held-out fruit photos correctly (65.63%), against 53/96 for the training majority. It always returns one fruit label, including for unrelated images. The output score is uncalibrated. / Chỉ dùng cho bài tập hai lớp táo và cà chua.</p>
      <a className="btn btn-secondary" href="/learning/fruit-browser-trainer.zip" download>Download trainer / Tải mã huấn luyện</a>
    </details>
  </section>;
}
