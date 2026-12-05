import SheetLab from "./SheetLab";

export default function BubbleSheets() {
  return (
    <>
      <SheetLab />
      <section className="detail-section">
        <h2 className="detail-section-title">How the Python scanner reads a sheet <span lang="vi">/ Cách chương trình Python đọc phiếu</span></h2>
        <p className="detail-text">Canny edge detection locates a four-sided page. A perspective transform straightens it and Otsu thresholding separates ink from paper. Inside each bubble, the scanner measures the fraction of dark pixels in an ellipse. At or above 45%, the choice counts as marked.</p>
        <p className="detail-text" lang="vi">Thuật toán tìm bốn góc, làm phẳng phiếu rồi tách mực khỏi nền. Trong từng hàng A–E, nó đo tỷ lệ điểm mực trong phần elip giữa ô. Hàng không có ô đạt ngưỡng được giữ trống; nếu nhiều ô đạt ngưỡng, chương trình giữ mọi lựa chọn để người chấm xem lại.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Python results on seven local sheets</h2>
        <p className="detail-text">In the Python scanner, for all seven files, the five row readings matched a manual transcription. One sheet was blank and two files were identical, leaving six distinct examples. These examples informed debugging. Agreement here measures regression behaviour on known sheets.</p>
        <p className="detail-text" lang="vi">Chạy bằng Python, bảy tệp kiểm thử cho kết quả khớp với bản chép tay. Có một phiếu trắng và một cặp tệp trùng, nên chỉ có sáu ví dụ khác nhau. Điểm của thí sinh phụ thuộc vào khóa đáp án riêng. Chưa có tập kiểm thử độc lập hay kết quả cho mô hình CNN.</p>
      </section>
      <section className="detail-section">
        <h2 className="detail-section-title">Run the Python scanner <span lang="vi">/ Chạy trình chấm Python</span></h2>
        <p className="detail-text">Install NumPy and opencv-python-headless in Python 3.12. Supply an upright, single-column sheet with five choices per row and one answer-key letter per question. For a sheet with five questions, an example invocation is <code>python bubble-sheet.py sheet.png ABCDE</code>.</p>
        <p className="detail-text" lang="vi">Khóa ABCDE chỉ là ví dụ cú pháp. Hãy nhập đáp án do người ra đề xác nhận. Nếu số ô sai hoặc các ô trong hàng bị lệch, chương trình báo lỗi để kiểm tra thủ công. Gói mã tải về không chứa ảnh phiếu.</p>
        <div className="detail-links"><a className="btn btn-secondary" href="/learning/bubble-sheet.py" download>Download scanner (.py)</a></div>
      </section>
    </>
  );
}
