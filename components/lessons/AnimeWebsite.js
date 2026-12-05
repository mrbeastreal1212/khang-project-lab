"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./AnimeWebsite.module.css";

const films = [
  {id: "big-buck-bunny", title: "Big Buck Bunny", year: 2008, genre: "Comedy", genreVi: "Hài", duration: "9:57",
    description: "A quiet rabbit comes up with a plan when three woodland bullies go too far.",
    vi: "Sau khi bị ba kẻ bắt nạt trong rừng quấy phá, một chú thỏ hiền lành quyết định đáp trả.",
    path: "8/88/Big_Buck_Bunny_alt.webm", file: "Big_Buck_Bunny_alt.webm", license: "3.0",
    credit: "© 2008 Blender Foundation", source: "https://peach.blender.org/about/"},
  {id: "elephants-dream", title: "Elephants Dream", year: 2006, genre: "Science fiction", genreVi: "Khoa học viễn tưởng", duration: "10:58",
    description: "Two explorers travel through a mechanical world. One sees a marvel where the other sees danger.",
    vi: "Hai người thám hiểm bước vào một cỗ máy khổng lồ. Càng đi sâu, họ càng bất đồng về những gì mình nhìn thấy.",
    path: "a/a2/Elephants_Dream_(2006).webm", file: "Elephants_Dream_(2006).webm", license: "2.5",
    credit: "© 2006 Blender Foundation / Netherlands Media Art Institute", source: "https://orange.blender.org/press/"}
];
const still = film => "https://thumb.wikimedia.org/wikipedia/commons/thumb/" + film.path + "/960px-" + film.file + ".jpg";
const stream = film => "https://upload.wikimedia.org/wikipedia/commons/transcoded/" + film.path + "/" + film.file + ".480p.vp9.webm";
const mediaPage = film => "https://commons.wikimedia.org/wiki/File:" + film.file;
function credits(film) {
  return <p className={styles.credit}>{film.credit} · <a href={film.source}>Production credits</a> ·{" "}
    <a href={"https://creativecommons.org/licenses/by/" + film.license + "/"}>CC BY {film.license}</a> ·{" "}
    <a href={mediaPage(film)}>Wikimedia Commons</a></p>;
}

export default function AnimeWebsite() {
  const [hash, setHash] = useState("");
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [playError, setPlayError] = useState(false);
  useEffect(() => {
    function navigate() { setHash(window.location.hash.slice(1)); setPlayError(false); }
    navigate();
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const [view, id] = hash.split("/");
  const film = films.find(item => item.id === id);
  if (film && (view === "film" || view === "watch")) {
    return <section className="lab-panel">
      <nav aria-label="Film navigation"><a href="#catalog">← Film catalogue · Danh mục phim</a>
        {view === "watch" && <> · <a href={"#film/" + film.id}>Film details · Chi tiết</a></>}</nav>
      <h2>{film.title}</h2><p>{film.year} · {film.duration} · {film.genre} / {film.genreVi}</p>
      {view === "watch" ? <>
        <video key={film.id} className={styles.player} controls playsInline preload="metadata"
          aria-label={film.title} poster={still(film)} src={stream(film)} onError={() => setPlayError(true)}/>
        {playError && <p role="status">Playback unavailable here. · Trình phát chưa tải được phim.</p>}
        <p><a href={mediaPage(film)}>Watch with available captions on Wikimedia Commons · Xem tại Wikimedia Commons</a></p>
      </> : <>
        <Image className={styles.poster} unoptimized width={960} height={540} src={still(film)} alt={film.title + " film still"}/>
        <p>{film.description}</p><p lang="vi">{film.vi}</p>
        <a className="btn btn-primary" href={"#watch/" + film.id}>Watch film · Xem phim</a>
      </>}
      {credits(film)}
    </section>;
  }
  const matches = films.filter(item => (!genre || item.genre === genre) && item.title.toLowerCase().includes(query.trim().toLowerCase()));
  return <section className="lab-panel">
    <h2>Animation catalogue · Danh mục hoạt hình</h2>
    <p>Explore two international open films in the catalogue, detail and player views from the original anime website project.</p>
    <p lang="vi">Hai phim hoạt hình quốc tế có giấy phép mở được dùng để thực hành luồng tìm phim, xem giới thiệu và phát toàn bộ phim.</p>
    <div className="lab-controls"><label>Find a film · Tìm phim<input type="search" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <label>Genre · Thể loại<select value={genre} onChange={event => setGenre(event.target.value)}>
        <option value="">All genres · Tất cả</option>{films.map(item => <option key={item.id} value={item.genre}>{item.genre} / {item.genreVi}</option>)}
      </select></label></div>
    <div className={styles.grid}>{matches.map(item => <article className={styles.card} key={item.id}>
      <a href={"#film/" + item.id}><Image className={styles.poster} unoptimized width={960} height={540} src={still(item)} alt=""/>
        <h3>{item.title}</h3></a><p>{item.year} · {item.duration} · {item.genre}</p>
      {credits(item)}</article>)}</div>
    {!matches.length && <p role="status">No films match. · Không tìm thấy phim phù hợp.</p>}
  </section>;
}
