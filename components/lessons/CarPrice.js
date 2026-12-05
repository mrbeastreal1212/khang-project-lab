export default function CarPrice() {
  return (
    <>
      <section className="detail-section">
        <h2 className="detail-section-title">Can a model beat the median?</h2>
        <p className="detail-text">The baseline assigns every car the same price: the median of the 2,000 training rows. Ridge regression uses year, engine size, mileage, brand, model, fuel type, transmission and condition. The identifier is excluded. The numerical scales and category encodings are learned on training rows only.</p>
        <p className="detail-text" lang="vi">Mốc so sánh là giá trung vị của 2.000 xe huấn luyện. Mô hình Ridge dự đoán từ tám đặc trưng xe và phạt các hệ số lớn với λ = 1. Hệ số chặn không bị phạt. Chỉ dùng tập huấn luyện để chuẩn hóa và mã hóa dữ liệu.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Error on 500 held-out cars <span lang="vi">/ Sai số trên tập kiểm thử</span></h2>
        <figure className="lesson-bars">
          <figcaption>Mean absolute error in dataset price units. Lower is better.</figcaption>
          <div><span>Training median</span><meter aria-label="Training median mean absolute error" min="0" max="30000" value="23578.31" /><strong>23,578.31</strong></div>
          <div><span>Ridge regression</span><meter aria-label="Ridge mean absolute error" min="0" max="30000" value="23874.61" /><strong>23,874.61</strong></div>
        </figure>
        <p className="detail-text">On the same 500 examples, Ridge increased mean absolute error by 296.30 price units. Its root mean square error was 27,677.69. The split used seed 42. A new market or time period could produce different errors.</p>
        <p className="detail-text" lang="vi">Trong cùng 500 xe, sai số tuyệt đối trung bình của Ridge cao hơn mốc trung vị 296,30 đơn vị giá. Dữ liệu chưa xác định đơn vị tiền tệ. Cách chia ngẫu nhiên 80/20 không đánh giá khả năng dự báo giá ở tương lai.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Run with a local CSV <span lang="vi">/ Chạy với CSV cục bộ</span></h2>
        <p className="detail-text">Install NumPy in a Python 3.12 environment, then run <code>python car-price.py cars.csv</code>. The script checks required columns, unique IDs and finite numeric values before fitting.</p>
        <p className="detail-text" lang="vi">Cần CSV có tám đặc trưng trên, cột Car ID và Price. Bảng dữ liệu và mô hình cũ chưa xác minh quyền phân phối. Trang chỉ cung cấp mã thử nghiệm và sai số tổng hợp.</p>
        <div className="detail-links"><a className="btn btn-secondary" href="/learning/car-price.py" download>Download benchmark (.py)</a></div>
      </section>
    </>
  );
}
