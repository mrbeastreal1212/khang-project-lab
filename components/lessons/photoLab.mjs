export async function readPhoto(file) {
  if (!file || !["image/png", "image/jpeg"].includes(file.type) || file.size > 16 * 1024 * 1024) {
    throw Error("Choose a JPEG or PNG up to 16 MB / Chọn ảnh JPEG hoặc PNG tối đa 16 MB.");
  }
  const image = await createImageBitmap(file);
  try {
    if (image.width * image.height > 20000000) throw Error("Image exceeds 20 megapixels / Ảnh quá 20 megapixel.");
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(image, 0, 0);
    return canvas;
  } finally {
    image.close();
  }
}

function vector(data, size) {
  return Array.isArray(data) && data.length === size && data.every(Number.isFinite);
}

export function validateModel(model) {
  const sizes = [192, 16, 8, 1];
  if (model?.format !== "kpl-rgb8-mlp-v1" || !Array.isArray(model.labels) ||
      model.labels.length !== 2 || model.labels[0] !== "apples" || model.labels[1] !== "tomatoes" ||
      !vector(model.mean, 192) || !vector(model.scale, 192) || !model.scale.every(x => x > 0) ||
      !Array.isArray(model.layers) || model.layers.length !== 3 ||
      !model.layers.every((layer, i) => vector(layer?.b, sizes[i+1]) &&
        Array.isArray(layer.w) && layer.w.length === sizes[i] &&
        layer.w.every(row => vector(row, sizes[i+1])))) {
    throw Error("Invalid RGB8 fruit MLP JSON / Tệp mô hình không đúng định dạng.");
  }
}

export function photoVector(canvas, side=8) {
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const rgb = [];
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const px = Math.floor((2*x+1)*canvas.width/(2*side));
      const py = Math.floor((2*y+1)*canvas.height/(2*side));
      const pixel = ctx.getImageData(px, py, 1, 1).data;
      for (let channel = 0; channel < 3; channel++) rgb.push(pixel[channel]/255);
    }
  }
  return rgb;
}

export function predict(model, features) {
  let values = features.map((x,i) => (x-model.mean[i])/model.scale[i]);
  model.layers.forEach(({w,b}, layer) => {
    const output = b.slice();
    values.forEach((value,i) => {
      for (let j = 0; j < output.length; j++) output[j] += value*w[i][j];
    });
    values = layer < 2 ? output.map(x => Math.max(0,x)) : output;
  });
  if (!Number.isFinite(values[0])) throw Error("Invalid model output / Đầu ra mô hình không hợp lệ.");
  const score = 1/(1+Math.exp(-values[0]));
  return {label: model.labels[score >= 0.5 ? 1 : 0], score};
}
