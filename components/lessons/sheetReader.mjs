function otsu(histogram) {
  let pixels = 0, total = 0;
  histogram.forEach((n, i) => { pixels += n; total += n*i; });
  let count = 0, sum = 0, best = -1, threshold = 0;
  histogram.forEach((n, i) => {
    count += n;
    sum += n*i;
    if (!count || count === pixels) return;
    const difference = sum/count - (total-sum)/(pixels-count);
    const score = count*(pixels-count)*difference*difference;
    if (score > best) { best = score; threshold = i; }
  });
  if (best < 0) throw Error("No contrast in answer grid / Lưới đáp án không có tương phản.");
  return threshold;
}

export function readSheet(image, corners, key, choices=5) {
  const validKey = choices === 4 ? /^[A-D]{2,40}$/ : /^[A-E]{2,40}$/;
  if (![4,5].includes(choices) || !validKey.test(key)) throw Error("Enter 2–40 valid choices / Nhập 2–40 đáp án hợp lệ.");
  if (corners.length !== 4 || !corners.every(p => p.length === 2 && p.every(v => Number.isFinite(v) && v >= 0 && v <= 1)))
    throw Error("Choose all four centres / Chọn đủ bốn tâm ô.");
  const {width, height, data} = image;
  const [tl,tr,bl,br] = corners.map(([x,y]) => [x*(width-1),y*(height-1)]);
  const dx = Math.min(tr[0]-tl[0],br[0]-bl[0])/(choices-1);
  const dy = Math.min(bl[1]-tl[1],br[1]-tr[1])/(key.length-1);
  const radius = Math.min(dx,dy)*0.24;
  if (radius < 2 || Math.max(tl[0],bl[0]) >= Math.min(tr[0],br[0]) ||
      Math.max(tl[1],tr[1]) >= Math.min(bl[1],br[1])) {
    throw Error("Corners too close or out of order / Bốn tâm sai thứ tự hoặc quá gần.");
  }
  const gray = (x,y) => {
    const i = 4*(y*width+x);
    return Math.round((299*data[i]+587*data[i+1]+114*data[i+2])/1000);
  };
  const xs = [tl,tr,bl,br].map(p => p[0]), ys = [tl,tr,bl,br].map(p => p[1]);
  const histogram = new Uint32Array(256);
  for (let y=Math.ceil(Math.min(...ys)); y<=Math.floor(Math.max(...ys)); y++) {
    for (let x=Math.ceil(Math.min(...xs)); x<=Math.floor(Math.max(...xs)); x++) histogram[gray(x,y)]++;
  }
  const cutoff = otsu(histogram);
  const responses = [];
  for (let row=0; row<key.length; row++) {
    const v=row/(key.length-1);
    let marks="";
    for (let col=0; col<choices; col++) {
      const u=col/(choices-1);
      const [cx,cy] = [0,1].map(k => (1-v)*((1-u)*tl[k]+u*tr[k])+v*((1-u)*bl[k]+u*br[k]));
      let dark=0, total=0;
      for (let y=Math.max(0,Math.ceil(cy-radius)); y<=Math.min(height-1,Math.floor(cy+radius)); y++) {
        for (let x=Math.max(0,Math.ceil(cx-radius)); x<=Math.min(width-1,Math.floor(cx+radius)); x++) {
          if ((x-cx)**2+(y-cy)**2 > radius**2) continue;
          total++;
          if (gray(x,y)<=cutoff) dark++;
        }
      }
      if (dark/total >= 0.45) marks += "ABCDE"[col];
    }
    responses.push(marks || "—");
  }
  return {responses,correct:responses.filter((s,i) => s===key[i]).length};
}
