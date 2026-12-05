import CarPricePredictor from "./CarPricePredictor";

export default function CarPrice() {
  return (
    <>
      <CarPricePredictor />
      <section className="detail-section">
        <h2 className="detail-section-title">Choosing a model / Chọn mô hình</h2>
        <p className="detail-text">Five-fold cross-validation on 2,000 training cars compared the median, three Ridge penalties and a piecewise Ridge model. Ridge with λ = 5,000 had the lowest validation MAE (23,726.06). Each fold learned its own scaling and categories.</p>
        <p className="detail-text" lang="vi">Năm lượt kiểm định trên tập huấn luyện chọn Ridge với λ = 5.000 theo sai số tuyệt đối trung bình (MAE). Mô hình dùng năm, dung tích động cơ, số km, hãng, dòng xe, nhiên liệu, hộp số và tình trạng xe. Mã định danh chỉ dùng để kiểm tra trùng lặp.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Error on 500 held-out cars / Sai số trên 500 xe kiểm thử</h2>
        <figure className="lesson-bars">
          <figcaption>Mean absolute error in dataset price units / Sai số tuyệt đối trung bình theo đơn vị giá của dữ liệu</figcaption>
          <div><span>Training median</span><meter aria-label="Median MAE" min="0" max="30000" value="23578.31" /><strong>23,578.31</strong></div>
          <div><span>Selected Ridge</span><meter aria-label="Selected Ridge MAE" min="0" max="30000" value="23631.64" /><strong>23,631.64</strong></div>
        </figure>
        <p className="detail-text">On the held-out split (seed 42), Ridge increased MAE by 53.33 units. A paired bootstrap 95% interval for this difference spans −38.20 to +142.53. The evidence leaves the ordering uncertain. Ridge RMSE was 27,322.28.</p>
        <p className="detail-text" lang="vi">Trên 500 xe kiểm thử, Ridge dự báo kém hơn trung vị 53,33 đơn vị MAE. Khoảng tin cậy 95% chứa 0 nên chưa đủ bằng chứng kết luận mô hình nào tốt hơn. Dữ liệu chưa xác định đơn vị tiền tệ. Phép chia ngẫu nhiên không đo khả năng dự báo thị trường tương lai.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Train with a local CSV / Huấn luyện với CSV cục bộ</h2>
        <p className="detail-text">Install NumPy for Python 3.12. Run <code>python car-price.py cars.csv --export private-model.json</code>, then choose the exported JSON above. The notebook uses the same script and CSV in its working directory.</p>
        <p className="detail-text" lang="vi">Đặt mã Python, notebook và CSV trong cùng một thư mục. Chạy lệnh trên hoặc lần lượt chạy các ô notebook để tạo JSON riêng. Chọn tệp đó ở biểu mẫu phía trên để dự đoán trong trình duyệt.</p>
        <div className="detail-links"><a className="btn btn-secondary" href="/learning/car-price.py" download>Training script (.py)</a><a className="btn btn-secondary" href="/learning/car-price.ipynb" download>Notebook (.ipynb)</a></div>
      </section>
    </>
  );
}
