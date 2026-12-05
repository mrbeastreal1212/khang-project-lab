"use client";

import { useEffect, useRef, useState } from "react";
import { photoVector, predict, readPhoto, validateModel } from "./photoLab.mjs";
import useLocalModel from "./useLocalModel";
import {predictPet,validatePetModel} from "./petInference.mjs";
import styles from "./photoLab.module.css";

const samples = [
  {label:"Apple / Táo", file:"apple", source:"https://commons.wikimedia.org/wiki/File:Red_apple_fruits.jpg"},
  {label:"Tomato / Cà chua", file:"tomato", source:"https://commons.wikimedia.org/wiki/File:Tomato_slices.jpg"}
];

const names={apples:"Apple / Táo",tomatoes:"Tomato / Cà chua",cat:"Cat / Mèo",dog:"Dog / Chó"};

export default function ImageLab({kind="fruit"}) {
  return <Classifier key={kind} kind={kind}/>;
}

function Classifier({kind}) {
  const pets=kind==="pets";
  const {model, error:loadError, retry} = useLocalModel(pets?"/models/pets-cnn32.json":"/models/fruit-rgb8-mlp.json",pets?validatePetModel:validateModel);
  const video = useRef(null);
  const preview = useRef(null);
  const stream = useRef(null);
  const generation = useRef(0);
  const [camera, setCamera] = useState("off");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [hasFrame,setHasFrame] = useState(false);

  function cancelSource() {
    generation.current++;
    for (const track of stream.current?.getTracks() || []) track.stop();
    stream.current = null;
    if (video.current) video.current.srcObject = null;
  }
  useEffect(() => () => {
    generation.current++;
    for (const track of stream.current?.getTracks() || []) track.stop();
  }, []);
  function reset() {
    cancelSource(); setCamera("off"); setMessage(""); setResult(null); setHasFrame(false);
    return generation.current;
  }
  function classify(frame, sample=null) {
    const width = frame.videoWidth || frame.width;
    const height = frame.videoHeight || frame.height;
    if (!width || !height) throw Error("Wait for a camera frame / Vui lòng chờ khung hình.");
    let canvas = frame;
    if (frame instanceof HTMLVideoElement) {
      canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      canvas.getContext("2d").drawImage(frame, 0, 0);
    }
    const prediction = pets ? predictPet(model,photoVector(canvas,32)) : predict(model,photoVector(canvas));
    const shown = preview.current;
    const ratio = Math.min(1,640 / Math.max(width,height));
    shown.width = Math.max(1,Math.round(width * ratio)); shown.height = Math.max(1,Math.round(height * ratio));
    shown.getContext("2d").drawImage(canvas,0,0,shown.width,shown.height);
    setHasFrame(true); setResult({...prediction,sample}); setMessage("");
  }
  async function photo(file, sample) {
    const ticket = reset();
    try {
      if (sample) {
        const response = await fetch("/fruit-samples/"+sample+".jpg");
        if (!response.ok) throw Error("Sample unavailable / Không thể tải ảnh mẫu.");
        file = await response.blob();
      }
      const image = await readPhoto(file);
      if (ticket === generation.current) classify(image,sample);
    } catch (error) { if (ticket === generation.current) setMessage(error.message); }
  }
  async function startCamera() {
    const ticket = reset();
    setCamera("starting");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Error("Camera unavailable / Trình duyệt không hỗ trợ camera.");
      const input = await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"environment"}}});
      if (ticket !== generation.current) {input.getTracks().forEach(t=>t.stop()); return;}
      stream.current = input;
      video.current.srcObject = input;
      await video.current.play();
      if (ticket !== generation.current) return;
      for (const track of input.getVideoTracks()) track.addEventListener("ended", () => {
        if (ticket === generation.current) {reset(); setMessage("Camera disconnected / Camera đã ngắt kết nối.");}
      }, {once:true});
      setCamera("on");
    } catch (error) {
      if (ticket !== generation.current) return;
      reset();
      setMessage(error.name==="NotAllowedError" ? "Camera permission denied / Quyền camera đã bị từ chối." : "Camera unavailable / Không thể mở camera.");
    }
  }
  return <section className="detail-section">
    <h2 className="detail-section-title">{pets?"Classify a pet / Nhận diện chó và mèo":"Classify a fruit / Nhận diện táo và cà chua"}</h2>
    <p className="detail-text">Upload a photo or capture a camera frame. Your images stay on this device. / Chọn ảnh trên máy hoặc bật camera. Ảnh được xử lý ngay trên thiết bị.</p>
    {loadError ? <p role="alert">Model unavailable / Chưa tải được mô hình. <button className="btn btn-secondary" onClick={retry}>Retry / Thử lại</button></p>
      : !model && <p role="status">Loading model / Đang tải mô hình…</p>}
    <fieldset className={styles.controls} disabled={!model}>
      {!pets && <div className={styles.actions} aria-label="Sample photos / Ảnh mẫu">{samples.map(sample=><button key={sample.file} type="button" className="btn btn-secondary" onClick={()=>photo(null,sample.file)}>{sample.label}</button>)}</div>}
      <label>{pets?"Pet photo / Ảnh chó mèo":"Fruit photo / Ảnh trái cây"}<input type="file" accept="image/jpeg,image/png" onChange={e=>{const file=e.target.files[0]; e.target.value=""; if (file) photo(file);}}/></label>
      <div className={styles.actions}>
        {camera==="off" ? <button type="button" className="btn btn-secondary" onClick={startCamera}>Start camera / Bật camera</button>
          : <button type="button" className="btn btn-secondary" onClick={reset}>Stop camera / Tắt camera</button>}
        {camera==="on" && <button type="button" className="btn btn-primary" onClick={()=>{try {classify(video.current);} catch(e) {setMessage(e.message);}}}>Classify frame / Nhận diện khung hình</button>}
      </div>
    </fieldset>
    <video hidden={camera!=="on"} className={styles.fruitFrame} ref={video} muted playsInline aria-label="Camera preview / Xem camera"/>
    <canvas hidden={!hasFrame} className={styles.fruitFrame} ref={preview} aria-label="Classified image / Ảnh được phân loại"/>
    {camera==="starting" && <p role="status">Opening camera / Đang mở camera…</p>}
    {message && <p role="alert">{message}</p>}
    {result && <p role="status" className="detail-text"><strong>{names[result.label]}</strong> · Model score / Điểm mô hình: {((result.label===model.labels[1] ? result.score : 1-result.score)*100).toFixed(1)}%</p>}
    {result?.sample && <p className="detail-text">Sample label / Nhãn ảnh mẫu: {names[result.sample==="apple"?"apples":"tomatoes"]}. {result.label===(result.sample==="apple"?"apples":"tomatoes")?"Correct / Đúng.":"Incorrect prediction / Mô hình nhận nhầm."}</p>}
    <p className="detail-text">The network always chooses one of its two classes. Its score is uncalibrated. / Mạng luôn chọn một trong hai lớp, kể cả khi ảnh chứa vật khác. Điểm mô hình chưa được hiệu chuẩn.</p>
    <details><summary>Evaluation / Kiểm thử</summary>
      {pets ? <p className="detail-text">The compact CNN learned from 1,920 images. It classified 334 of 480 held-out images correctly (69.58%), compared with 50% for a constant label. / Mạng tích chập dùng ảnh RGB 32 × 32, nhận đúng 182/240 ảnh mèo và 152/240 ảnh chó.</p> : <>
      <p className="detail-text">The RGB8 neural network classified 63 of 96 held-out fruit photos correctly (65.63%). The training-majority baseline classified 53 correctly. / Mạng RGB8 nhận đúng 63/96 ảnh kiểm thử. Dự đoán theo lớp phổ biến nhất nhận đúng 53 ảnh.</p>
      <p className="detail-text">Public-domain sample photographs supplied by the USDA. {samples.map(sample=><a key={sample.file} href={sample.source}> {sample.label} </a>)}</p>
      <a className="btn btn-secondary" href="/learning/fruit-browser-trainer.zip" download>Download trainer / Tải mã huấn luyện</a></>}
    </details>
  </section>;
}
