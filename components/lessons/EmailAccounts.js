import LocalEmulatorLink from "./LocalEmulatorLink";

export default function EmailAccounts() {
  return <section className="lab-panel">
    <h2>Run the account app · Chạy ứng dụng tài khoản</h2>
    <p>The standalone app creates email/password accounts in Firebase Authentication on your computer. Use a fictional address and a practice password. The local practice inbox supplies verification and reset links.</p>
    <LocalEmulatorLink port={15200}/>
    <p>Create an account, send the verification link, then sign out and request a password reset. Sign in again with the new password.</p>
    <p lang="vi">Sau khi nhấn Open verification message, nhấn Refresh verification để xem trạng thái mới. Để đổi mật khẩu, mở mục Complete password reset và dùng liên kết được điền sẵn trong ứng dụng. Thử đăng nhập bằng cả mật khẩu cũ và mật khẩu mới.</p>
    <a className="btn btn-primary" href="/learning/email-accounts.zip" download>Download email account app · Tải ứng dụng</a>
  </section>;
}
