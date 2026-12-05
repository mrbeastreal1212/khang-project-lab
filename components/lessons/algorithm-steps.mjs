const invalid = "Use up to 24 integers from −999 to 999 · Nhập tối đa 24 số nguyên từ −999 đến 999.";

export function integers(text) {
  const values = text.trim().split(/[,\s]+/);
  if (values.length > 24 || values.some(v => !/^-?\d{1,3}$/.test(v))) throw Error(invalid);
  return values.map(Number);
}

// The current pair is highlighted before the next comparison.
export function sortTrace(text) {
  const values = integers(text);
  const frames = [{ values: [...values], note: "Input · Dãy ban đầu" }];
  for (let end = values.length - 1; end > 0; end--) {
    let changed = false;
    for (let i = 0; i < end; i++) {
      const pair = [values[i], values[i + 1]];
      const swap = pair[0] > pair[1];
      if (swap) {
        [values[i], values[i + 1]] = pair.reverse();
        changed = true;
      }
      frames.push({values: [...values], active: [i, i + 1], note: swap ? "Swap · Đổi chỗ" : "Keep · Giữ nguyên"});
    }
    if (!changed) break;
  }
  return [...frames, {values, note: "Sorted · Đã sắp xếp"}];
}

export function bstTrace(text) {
  const values = integers(text);
  const nodes = [];
  const frames = [];
  for (const key of values) {
    let current = nodes[0];
    const path = [];
    while (current) {
      path.push(current.key);
      if (current.key === key) break;
      const side = key < current.key ? "left" : "right";
      if (current[side] === undefined) {
        current[side] = nodes.length;
        current = undefined;
      } else current = nodes[current[side]];
    }
    if (!current) nodes.push({key});
    frames.push({nodes: nodes.map(n => ({...n})), activeKey: key,
      note: (current ? "Duplicate · Giá trị đã có" : "Insert · Chèn") + " " + key + (path.length ? " (" + path.join(" → ") + ")" : "")});
  }
  const ordered = [];
  function visit(index) {
    if (index === undefined) return;
    visit(nodes[index].left);
    ordered.push(nodes[index].key);
    visit(nodes[index].right);
  }
  visit(0);
  return [...frames, {nodes, note: "In-order · Duyệt giữa: " + ordered.join(", ")}];
}

// Vertices are labelled 1..n; each row is an undirected edge.
export function pruneTrace(nText, text) {
  const n = Number(nText);
  const lines = text.trim() ? text.trim().split(/\n/) : [];
  if (!Number.isInteger(n) || n < 1 || n > 24 || lines.length !== n - 1) {
    throw Error("Use 1–24 vertices and n−1 edges · Cây cần n−1 cạnh.");
  }
  const adj = Array.from({length:n}, () => new Set());
  for (const line of lines) {
    const pair = line.trim().split(/\s+/);
    const [a,b] = pair.map(v => Number(v) - 1);
    if (pair.length !== 2 || !pair.every(v => /^\d+$/.test(v)) || !adj[a] || !adj[b] || a === b || adj[a].has(b)) {
      throw Error("Invalid or repeated edge · Cạnh không hợp lệ hoặc bị trùng.");
    }
    adj[a].add(b);
    adj[b].add(a);
  }
  const seen = new Set([0]);
  for (const u of seen) for (const v of adj[u]) seen.add(v);
  if (seen.size !== n) throw Error("Disconnected graph · Đồ thị chưa liên thông.");
  let left = Array.from({length:n}, (_,i) => i);
  const frames = [];
  while (left.length > 2) {
    const leaves = left.filter(i => adj[i].size === 1);
    frames.push({values:left.map(i => i+1),active:left.flatMap((v,i) => leaves.includes(v) ? [i] : []),note:"Prune highlighted leaves · Bỏ các lá được tô sáng"});
    for (const leaf of leaves) for (const neighbor of adj[leaf]) adj[neighbor].delete(leaf);
    left = left.filter(i => !leaves.includes(i));
  }
  return [...frames,{values:left.map(i=>i+1),note:"Center · Tâm: " + left.map(i=>i+1).join(", ")}];
}
