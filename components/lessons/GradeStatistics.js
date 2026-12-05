"use client";

import { useState } from "react";

export default function GradeStatistics() {
  const [lastScore, setLastScore] = useState(9);
  const scores = [6, 8, 8, lastScore];
  const ordered = [...scores].sort((a, b) => a - b);
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const median = (ordered[1] + ordered[2]) / 2;
  return (
    <section className="detail-section">
      <h2 className="detail-section-title">Mean and median · Trung bình và trung vị</h2>
      <p>Keep three scores fixed at 6, 8 and 8. Change the fourth score and observe which statistic responds more to an extreme value.</p>
      <p lang="vi">Ba điểm cố định là 6, 8 và 8. Hãy thử đặt điểm cuối bằng 0 rồi tăng lên 10. So sánh mức thay đổi của hai kết quả.</p>
      <label htmlFor="last-score">Fourth score · Điểm thứ tư: {lastScore}</label>
      <input id="last-score" type="range" min="0" max="10" step="1"
        value={lastScore} onChange={(event) => setLastScore(Number(event.target.value))} />
      <p><output htmlFor="last-score">Mean: {mean} · Median: {median}</output></p>
      <p>Sorted scores: {ordered.join(", ")}. With four scores, the median is the average of the middle two.</p>
      <p lang="vi">Trung bình cộng bằng tổng chia cho số điểm. Khi có số lượng điểm chẵn, trung vị bằng trung bình cộng của hai điểm giữa sau khi sắp xếp.</p>
      <a className="back-link" href="/learning/grades.py" download>Download Python exercise (.py)</a>
    </section>
  );
}
