export const numberKeys = ["Year", "Engine Size", "Mileage"];
export const categoryKeys = ["Brand", "Model", "Fuel Type", "Transmission", "Condition"];
const estimators = ["median", "ridge-1", "ridge-100", "ridge-5000", "piecewise-ridge-100"];
const vector = (value, length) => Array.isArray(value) && value.length === length && value.every(Number.isFinite);

export function readPriceModel(model) {
  const invalid = () => { throw new Error("Invalid model file / Tệp mô hình không hợp lệ."); };
  if (!model || model.schema !== "car-price-v1" || !estimators.includes(model.estimator)) invalid();
  if (JSON.stringify(model.numberKeys) !== JSON.stringify(numberKeys)
      || JSON.stringify(model.categoryKeys) !== JSON.stringify(categoryKeys)) invalid();
  for (const field of ["mean", "scale", "minimum", "maximum"]) {
    if (!vector(model[field], numberKeys.length)) invalid();
  }
  for (let i = 0; i < numberKeys.length; i++) {
    if (model.scale[i] <= 0 || model.minimum[i] > model.maximum[i]) invalid();
  }
  let expected = 1 + numberKeys.length;
  for (const key of categoryKeys) {
    const values = model.categories?.[key];
    if (!Array.isArray(values) || !values.length || values.length > 10000
        || values.some(v => typeof v !== "string" || !v.trim() || v.length > 200)
        || new Set(values).size !== values.length) invalid();
    expected += values.length;
  }
  if (!Array.isArray(model.knots) || model.knots.length > 9
      || model.knots.some(k => !vector(k, 2) || !Number.isInteger(k[0]) || k[0] < 0 || k[0] >= numberKeys.length)) invalid();
  if (!vector(model.weights, expected + model.knots.length)) invalid();
  if (model.brandModels) {
    for (const brand of model.categories.Brand) {
      const names = model.brandModels[brand];
      if (!Array.isArray(names) || !names.length || !names.every(name => model.categories.Model.includes(name))) invalid();
    }
  }
  return model;
}

export function estimatePrice(model, fields) {
  if (model.brandModels && !model.brandModels[fields.Brand]?.includes(fields.Model))
    throw Error("Unknown brand and model combination / Mẫu xe chưa có trong dữ liệu của hãng đã chọn.");
  const z = numberKeys.map((key, i) => {
    const raw = fields[key];
    const n = Number(raw);
    if ((typeof raw !== "number" && (typeof raw !== "string" || !raw.trim()))
        || !Number.isFinite(n) || (key === "Year" && !Number.isInteger(n))
        || n < model.minimum[i] || n > model.maximum[i]) {
      throw new Error(`${key}: ${model.minimum[i]}–${model.maximum[i]} (training range / phạm vi huấn luyện).`);
    }
    return (n - model.mean[i]) / model.scale[i];
  });
  const features = [1, ...z];
  for (const key of categoryKeys) {
    const values = model.categories[key];
    if (!values.includes(fields[key])) throw new Error(`${key}: select a known value / chọn giá trị đã học.`);
    for (const value of values) features.push(Number(value === fields[key]));
  }
  for (const [j, k] of model.knots) features.push(Math.max(z[j] - k, 0));
  const price = features.reduce((sum, v, i) => sum + v * model.weights[i], 0);
  if (!Number.isFinite(price)) throw new Error("Numerical overflow / Tràn số.");
  return price;
}

function searchKey(text) {
  return String(text ?? "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function matchCarName(text, choices, kind) {
  let key = searchKey(text);
  if (kind === "Brand" && key === "mercedesbenz") key = "mercedes";
  return choices.find(choice => searchKey(choice) === key);
}
