import Link from "next/link";
import ClassifierErrors from "./ClassifierErrors";

export default function ImageClassification() {
  return (
    <>
      <ClassifierErrors />
      <div className="detail-links">
        <Link className="btn btn-secondary" href="/projects/apples-vs-tomatoes">Nhận diện trái cây · Fruit classifier</Link>
        <Link className="btn btn-secondary" href="/projects/dogs-vs-cats">Nhận diện chó mèo · Pet classifier</Link>
      </div>
      <section className="detail-section">
        <h2 className="detail-section-title">What can colour predict?</h2>
        <p className="detail-text">Each photo becomes 96 numbers: 48 histogram bins for hue, saturation and brightness, plus the red, green and blue values of a 4 × 4 grid. Each feature is scaled using its training-set standard deviation. The five nearest training photos vote on the label.</p>
        <p className="detail-text" lang="vi">Mỗi ảnh được biểu diễn bằng 96 số mô tả màu sắc và bố cục. Sau khi chuẩn hóa theo độ lệch chuẩn của tập huấn luyện, thuật toán tìm năm ảnh gần nhất theo khoảng cách Euclid và dự đoán nhãn theo đa số.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Holdout results <span lang="vi">/ Kết quả kiểm thử</span></h2>
        <div className="lesson-table-wrap">
          <table className="lesson-table">
            <caption>Accuracy on photos held out from training</caption>
            <thead><tr><th scope="col">Task</th><th scope="col">Train</th><th scope="col">Correct / test</th><th scope="col">5-NN</th><th scope="col">Majority</th></tr></thead>
            <tbody>
              <tr><th scope="row">Apples vs. tomatoes</th><td>269</td><td>69 / 96</td><td>71.88%</td><td>55.21%</td></tr>
              <tr><th scope="row">Cats vs. dogs</th><td>640</td><td>93 / 160</td><td>58.13%</td><td>50.00%</td></tr>
            </tbody>
          </table>
        </div>
        <p className="detail-text">The fruit study kept the original train/test assignment. The pet study used a fixed sample of 400 photos per class, with 80 per class set aside for testing. The majority column predicts the most frequent training label every time.</p>
        <p className="detail-text" lang="vi">Bài trái cây giữ cách chia tập ban đầu. Bài chó mèo lấy cố định 400 ảnh mỗi lớp, dành 80 ảnh mỗi lớp để kiểm thử. Cột Majority là kết quả khi luôn chọn nhãn phổ biến nhất trong tập huấn luyện.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Where the classifier fails <span lang="vi">/ Phân tích lỗi</span></h2>
        <p className="detail-text">The classifier labelled 19 of 53 apples as tomatoes and 40 of 80 cats as dogs. Images with identical pixels were grouped before fitting. A hash and colour check screened for near copies across splits. Different photos of the same subject may remain, so these scores describe only these holdouts.</p>
        <p className="detail-text" lang="vi">Mô hình nhận nhầm 19/53 ảnh táo thành cà chua và 40/80 ảnh mèo thành chó. Quy trình gộp ảnh trùng pixel, loại nhóm trùng nhưng khác nhãn và lọc ảnh gần trùng giữa hai tập. Cùng một đối tượng vẫn có thể xuất hiện ở nhiều góc chụp. Điểm số chưa cho biết độ chính xác với một nguồn ảnh mới.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Revisiting the Colab CNN · Chạy lại mạng tích chập</h2>
        <p className="detail-text">A separate CPU run retained the notebook’s three convolutional layers, resized inputs to 64 × 64 and trained for two epochs on 269 photos. It classified 61 of 96 held-out photos correctly (63.54%).</p>
        <p className="detail-text" lang="vi">Trong 53 ảnh táo, CNN nhận đúng 39 ảnh. Trong 43 ảnh cà chua, CNN nhận đúng 22 ảnh. Kết quả này thuộc lần chạy rút gọn trên máy. Ứng dụng nhận diện trái cây chạy mô hình RGB8 trực tiếp trong trình duyệt.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Reproduce the experiment <span lang="vi">/ Chạy lại</span></h2>
        <p className="detail-text">The download includes the evaluator, two tests, pinned dependencies and bilingual instructions. Reproducing the scores requires the original local photos. The tests generate their own images.</p>
        <p className="detail-text" lang="vi">Gói tải chứa mã Python, hai bài kiểm thử, phiên bản thư viện và hướng dẫn. Kiểm thử tự sinh ảnh. Muốn tái lập các chỉ số ở bảng, cần bộ ảnh gốc lưu riêng trên máy.</p>
        <div className="detail-links"><a className="btn btn-secondary" href="/learning/image-classification.zip" download>Download experiment (.zip)</a></div>
      </section>
    </>
  );
}
