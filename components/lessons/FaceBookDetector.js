"use client";

import { useEffect, useRef, useState } from "react";

async function loadModels() {
  const {FaceDetector, ObjectDetector, FilesetResolver} = await import("@mediapipe/tasks-vision");
  const wasm = await FilesetResolver.forVisionTasks("/vision-runtime");
  const face = await FaceDetector.createFromOptions(wasm, {
    baseOptions: {modelAssetPath: "/vision-models/face.tflite"}, minDetectionConfidence: 0.5,
  });
  try {
    const book = await ObjectDetector.createFromOptions(wasm, {
      baseOptions: {modelAssetPath: "/vision-models/book.tflite"},
      categoryAllowlist: ["book"], scoreThreshold: 0.35, maxResults: 8,
    });
    return {face,book};
  } catch(error) { face.close(); throw error; }
}

function annotate(models, source, canvas) {
  const width = source.videoWidth || source.width, height = source.videoHeight || source.height;
  const scale = Math.min(1, 720 / Math.max(width,height));
  canvas.width = Math.max(1,Math.round(width * scale));
  canvas.height = Math.max(1,Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  const results = [];
  for (const [key,label] of [["face","Face"],["book","Book"]]) {
    for(const item of models[key].detect(canvas).detections) {
      results.push({label,score:item.categories[0].score,box:item.boundingBox});
    }
  }
  for(const {label,score,box} of results) {
    const {originX:x,originY:y,width:w,height:h} = box;
    ctx.strokeStyle = label==="Face"?"#68f4c2":"#fbbd73";
    ctx.lineWidth = 3; ctx.strokeRect(x,y,w,h);
    const title = label+" "+Math.round(score*100)+"%";
    ctx.font="bold 16px system-ui";
    const top = Math.max(0,y-24), left = Math.max(0,x);
    ctx.fillStyle="#101a20"; ctx.fillRect(left,top,ctx.measureText(title).width+12,24);
    ctx.fillStyle="#fff"; ctx.fillText(title,left+6,top+17);
  }
  return results.map(r=>r.label+" "+Math.round(r.score*100)+"%").join(" · ") || "Chưa thấy mặt hoặc sách · No detections";
}

export default function FaceBookDetector() {
  const video=useRef(null), canvas=useRef(null), models=useRef(null), stream=useRef(null);
  const tick=useRef(null), generation=useRef(0);
  const [active,setActive]=useState(false), [hasFrame,setFrame]=useState(false);
  const [status,setStatus]=useState("Chọn camera hoặc ảnh · Select an input");
  function release() {
    generation.current++;
    clearTimeout(tick.current);
    stream.current?.getTracks().forEach(t=>t.stop());
    stream.current=null;
    if(video.current) video.current.srcObject=null;
  }
  useEffect(()=>()=>{release();models.current?.then(m=>{m.face.close();m.book.close();},()=>{});},[]);
  function getModels() {
    if(!models.current) models.current=loadModels().catch(err=>{models.current=null;throw err;});
    return models.current;
  }
  function stop() {release();setActive(false);setFrame(false);setStatus("Đã tắt · Stopped");}
  function failure(error,id) {
    if(id!==generation.current) return;
    stop();
    setStatus(error.name==="NotAllowedError"?"Camera chưa được cấp quyền. Bạn cũng có thể chọn ảnh.":"Không thể xử lý · "+error.message);
  }
  async function start() {
    release();
    const id=generation.current;
    setActive(true);setFrame(false);setStatus("Đang mở camera · Starting camera…");
    try {
      if(!navigator.mediaDevices?.getUserMedia) throw Error("Camera cần HTTPS hoặc localhost.");
      const input=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480}},audio:false});
      if(id!==generation.current){input.getTracks().forEach(t=>t.stop());return;}
      stream.current=input;video.current.srcObject=input;
      await video.current.play();
      if(id!==generation.current) return;
      setStatus("Đang tải bộ phát hiện · Loading detectors…");
      const m=await getModels();
      function frame() {
        if(id!==generation.current) return;
        try {
          if(video.current.readyState>=2){setStatus(annotate(m,video.current,canvas.current));setFrame(true);}
          tick.current=setTimeout(frame,160);
        } catch(err){ failure(err,id); }
      }
      frame();
    } catch(err){failure(err,id);}
  }
  async function photo(file) {
    if(!file) return;
    release();const id=generation.current;
    setActive(false);setFrame(false);setStatus("Đang đọc ảnh và tải mô hình · Loading…");
    let bitmap;
    try {
      if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>16*1024*1024) throw Error("Chọn JPEG, PNG hoặc WebP ≤16 MB.");
      bitmap=await createImageBitmap(file);
      if(bitmap.width*bitmap.height>24000000) throw Error("Ảnh vượt 24 megapixel.");
      if(id!==generation.current) return;
      const m=await getModels();
      if(id===generation.current){setStatus(annotate(m,bitmap,canvas.current));setFrame(true);}
    } catch(err){failure(err,id);} finally {bitmap?.close();}
  }
  return <section className="lab-panel"><h2>Detect face and book · Nhận diện khuôn mặt và sách</h2>
    <p>Đặt mặt hoặc một cuốn sách trong khung hình. Camera và ảnh được xử lý trên thiết bị. · Detection runs on your device.</p>
    <div className="lab-controls"><button onClick={start} disabled={active}>Bật camera · Start</button><button onClick={stop} disabled={!active}>Tắt camera · Stop</button>
    <label>Chọn ảnh · Photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{photo(e.target.files[0]);e.target.value="";}}/></label></div>
    <video ref={video} hidden playsInline muted />
    <canvas ref={canvas} hidden={!hasFrame} className="detector-canvas" aria-label="Detected objects · Khung nhận diện"/>
    <output role="status">{status}</output>
    <p>BlazeFace phát hiện khuôn mặt ở cự ly gần. EfficientDet tìm sách. Phần trăm bên cạnh mỗi khung là điểm của bộ phát hiện. · Small, occluded or poorly lit objects can be missed.</p>
    <a href="/vision-models/NOTICE.txt">Nguồn mô hình và giấy phép · Model credits</a>
  </section>;
}
