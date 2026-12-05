export default function TreeCenters() {
  return (
    <section className="detail-section">
      <h2 className="detail-section-title">Find the center · Tìm tâm của cây</h2>
      <p>For each vertex, consider the distance to its farthest vertex. A center minimizes this distance. A tree can have one center or two adjacent centers.</p>
      <p lang="vi">Với đường đi 1–2–3–4, khoảng cách xa nhất tính từ từng đỉnh lần lượt là 3, 2, 2, 3 cạnh. Vậy 2 và 3 cùng là tâm.</p>
      <h3>Remove a layer of leaves</h3>
      <p>On the path 1–2–3–4–5, remove 1 and 5 together. The remaining path is 2–3–4. Remove 2 and 4 together to reveal center 3.</p>
      <p lang="vi">Mỗi lượt chỉ bỏ các lá có sẵn ở đầu lượt. Nếu bỏ ngay một lá vừa xuất hiện giữa lượt, thuật toán có thể xoá nhầm tâm. Dừng khi còn một hoặc hai đỉnh.</p>
      <h3>Validation · Kiểm thử</h3>
      <p>The Python implementation checks connectivity and edge count before pruning. Its tests compare the answer with independently computed shortest-path distances on 874 generated trees with up to seven vertices.</p>
      <p lang="vi">Thuật toán bóc lá dùng thời gian và bộ nhớ O(n). Phép đối chiếu vét cạn chỉ dùng cho cây nhỏ trong kiểm thử.</p>
      <a className="back-link" href="/learning/tree-centers.py" download>Download Python source (.py)</a>
    </section>
  );
}
