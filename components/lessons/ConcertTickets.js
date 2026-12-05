"use client";
import { useState } from "react";

const days = [
  {date: "3 November 2023", acts: "Incubus, Wiz Khalifa, Third Eye Blind"},
  {date: "4 November 2023", acts: "Imagine Dragons, AJR, Walk the Moon"}
];
export default function ConcertTickets() {
  const [day, setDay] = useState(1);
  const [price, setPrice] = useState("");
  const [party, setParty] = useState("1");
  const [review, setReview] = useState(false);
  const cents = Math.round(Number(price) * 100);
  const valid = /^\d+(\.\d{1,2})?$/.test(price) && cents > 0 && Number.isSafeInteger(cents * Number(party)) &&
    Number.isInteger(Number(party)) && Number(party) >= 1 && Number(party) <= 20;
  const money = value => new Intl.NumberFormat("en-US", {style:"currency",currency:"USD"}).format(value/100);
  function clear() { setPrice(""); setParty("1"); setReview(false); }
  return <section className="lab-panel">
    <h2>SEMA Fest 2023</h2>
    <p>Las Vegas Festival Grounds · 3–4 November 2023</p>
    <p lang="vi">Lịch biểu diễn trong bài thực hành được đối chiếu với thông báo của ban tổ chức. Bạn tự nhập giá giả định để tính ngân sách cho nhóm.</p>
    <p><a href="https://www.sema.org/news-media/enews/2023/40/single-day-sema-fest-tickets-now-available">Organizer’s archived daily lineup · Lịch công bố của SEMA</a></p>
    <form onSubmit={event => {event.preventDefault(); setReview(true);}}>
      <label>Festival day · Ngày diễn<select value={day} onChange={event => {setDay(Number(event.target.value));setReview(false);}}>
        {days.map((item,i) => <option key={item.date} value={i}>{item.date}</option>)}
      </select></label>
      <p>From the lineup · Nghệ sĩ trong chương trình: {days[day].acts}.</p>
      <div className="lab-controls">
        <label>Your practice price in USD · Giá giả định<input type="number" min=".01" step=".01" required value={price} onChange={event => {setPrice(event.target.value);setReview(false);}}/></label>
        <label>Group size · Số người<input type="number" min="1" max="20" step="1" required value={party} onChange={event => {setParty(event.target.value);setReview(false);}}/></label>
      </div>
      <button type="submit">Review estimate · Xem dự toán</button>{" "}
      <button type="button" onClick={clear}>Reset · Đặt lại</button>
    </form>
    {review && (valid ? <output aria-live="polite"><strong>{days[day].date}</strong> · {party} × {money(cents)} = {money(cents*Number(party))}</output>
      : <p role="alert">Enter a positive price with up to two decimal places and a group of 1–20.</p>)}
    <p>Practice estimate only. This 2023 festival has ended. · Chỉ tính dự toán, không đặt vé và không thu tiền.</p>
  </section>;
}
