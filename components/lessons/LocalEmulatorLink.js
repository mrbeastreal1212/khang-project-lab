"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const localHost = () => ["127.0.0.1", "localhost", "[::1]"].includes(window.location.hostname);
export default function LocalEmulatorLink({port}) {
  const local = useSyncExternalStore(subscribe, localHost, () => false);
  if (!local) return <p>Live sign-in is available in the local emulator. Hosted account access is pending. · Đăng nhập trên tên miền công khai đang chờ triển khai.</p>;
  return <p><a className="btn btn-primary" href={"http://127.0.0.1:" + port}>Open local account app · Mở ứng dụng tài khoản cục bộ</a></p>;
}
