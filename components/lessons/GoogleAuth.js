"use client";

import { useState } from "react";
import LocalEmulatorLink from "./LocalEmulatorLink";

export default function GoogleAuth() {
  const [viewer, setViewer] = useState("Guest");
  const [owner, setOwner] = useState("Linh");
  const allowed = viewer === owner;
  return (
      <section className="detail-section lab-panel">
      <LocalEmulatorLink port={15000}/>
      <h2 className="detail-section-title">Who can read a profile? · Ai được đọc hồ sơ?</h2>
      <p>Google sign-in establishes an identity. The database checks that identity each time the app requests a profile. Try the ownership rule below using two fictional accounts.</p>
      <p lang="vi">Chọn người đang đăng nhập và chủ hồ sơ. Trong ví dụ này, hai người có mã tài khoản riêng. Firestore chỉ cho đọc khi mã người gửi yêu cầu trùng với mã chủ hồ sơ.</p>
      <p><label>Signed in as · Người truy cập{" "}
        <select value={viewer} onChange={event => setViewer(event.target.value)}>
          <option>Guest</option><option>Linh</option><option>Minh</option>
        </select></label></p>
      <p><label>Profile owner · Chủ hồ sơ{" "}
        <select value={owner} onChange={event => setOwner(event.target.value)}>
          <option>Linh</option><option>Minh</option>
        </select></label></p>
      <p><output aria-live="polite">{allowed ? "Read allowed · Được phép đọc" : "Read denied · Từ chối đọc"}</output></p>
      <h3>Run the local emulator lab · Thực hành trên máy</h3>
      <p>The download opens a simulated Google account chooser and stores a display name in the local Firestore emulator. Sign out and return with the same account to read your saved name. The exercise above computes the rule in your browser.</p>
      <p lang="vi">Trong bản tải về, thử tạo hồ sơ cho hai tài khoản giả. Mỗi người chỉ mở được hồ sơ của mình. Bộ kiểm thử còn gửi yêu cầu sai quyền trực tiếp đến Firestore để kiểm tra quy tắc phía cơ sở dữ liệu.</p>
      <a className="back-link" href="/learning/google-auth-profiles.zip" download>Download emulator lab (.zip)</a>
    </section>
  );
}
