// Sets the text of the sketch's pages, simply, so that it moves when something on a page is moved.
// The program does this far better; nothing here is used by it.
const pen = document.createElement('canvas').getContext('2d');
const widths = new Map();
const fontOf = (s, k = 1) => `${s.italic ? 'italic ' : ''}${s.bold ? 700 : 400} ${s.size * k}px "${s.font}"`;
function wide(word, s) {
  const key = `${s.italic ? 1 : 0}${s.bold ? 1 : 0}${s.font}|${word}`;
  let one = widths.get(key);
  if (one === undefined) {
    pen.font = fontOf({ ...s, size: 100 });
    widths.set(key, (one = pen.measureText(word).width / 100));
  }
  return one * s.size;
}

const isLeft = (doc, n) => doc.facing && n % 2 === (doc.firstLeft ? 0 : 1);
const styleOf = (doc, p) => {
  const own = doc.styles[p.s];
  return { ...(own.like ? { ...doc.styles[own.like], indent: own.indent } : own), ...p.o };
};

/** The boxes of a page as they stand there: those that all pages have, as this one has them, and its own. */
function boxesOf(doc, n) {
  const page = doc.pages[n];
  const all = doc.master.map((m) => {
    const b = { ...m, ...page.over[m.id], master: true };
    return isLeft(doc, n) ? { ...b, x: doc.w - b.x - b.w } : b;
  });
  return [...all.filter((b) => !b.gone), ...page.boxes].sort((a, b) => a.z - b.z);
}

/** The upright square about a box that is turned. */
function around(b) {
  if (!b.turn) return b;
  const a = (b.turn * Math.PI) / 180;
  const [c, s] = [Math.abs(Math.cos(a)), Math.abs(Math.sin(a))];
  const [w, h] = [b.w * c + b.h * s, b.w * s + b.h * c];
  return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h };
}

/** What is free of a column between two heights. */
function free(R, y0, y1) {
  let out = [[R.x, R.x + R.w]];
  let foot = Infinity;
  for (const o of R.obs ?? []) {
    if (o.y >= y1 || o.y + o.h <= y0) continue;
    const [a, b] = o.whole ? [-1e9, 1e9] : [o.x, o.x + o.w];
    if (b <= R.x || a >= R.x + R.w) continue;
    foot = Math.min(foot, o.y + o.h);
    out = out.flatMap(([c, d]) => [[c, Math.min(d, a)], [Math.max(c, b), d]].filter(([e, f]) => f > e));
  }
  return { free: out.filter(([a, b]) => b - a >= Math.min(46, R.w - 1)), foot };
}

const SHOWN_AS = (t, n) => t.replaceAll('{page}', n);

/** Pours blocks through regions, which are asked for one after another; tells how far down it came. */
function pour(doc, blocks, at, label = '') {
  let r = 0;
  let R = at(0);
  if (!R) return 0;
  let y = R.y;
  const waiting = [];
  const next = () => {
    R = at(++r);
    if (!R) return false;
    y = R.y;
    for (const block of waiting.splice(0)) put(block);
    return !!R;
  };
  const last = () => R.y + R.h + 0.5;

  function put(block) {
    if (block.type === 'picture') {
      const w = block.w * R.w;
      const x = R.x + (R.w - w) / 2;
      const high = w * block.ratio;
      const cap = [];
      const under = pour(doc, [block.caption], (k) => (k ? null : { x, y: 0, w, h: 1e9, items: cap }));
      const all = high + 5 + under;
      let from = y > R.y ? y + 7 : y;
      for (let k = 0; k < 9; k++) {
        const { free: f, foot } = free(R, from, from + all);
        if (f.length === 1 && f[0][1] - f[0][0] >= R.w - 1) break;
        if (foot === Infinity) break;
        from = foot;
      }
      if (from + all > last() && !(from === R.y && all > R.h)) return waiting.push(block), true;
      for (const c of cap) shift(c, from + high + 5);
      R.items.push({ type: 'picture', block, x, y: from, w, h: high, all, cap });
      y = from + all + 9;
      return true;
    }
    if (block.type === 'table') {
      const rows = [];
      let [top, x0] = [0, R.x];
      for (const row of block.rows) {
        let x = x0;
        const cells = row.map((cell, c) => {
          const w = block.cols[c] * R.w;
          const items = [];
          const h = pour(doc, [cell], (k) => (k ? null : { x: x + 4, y: top + 3, w: w - 8, h: 1e9, items }));
          const one = { cell, c, x, y: top, w, items, h: h - top + 3 };
          x += w;
          return one;
        });
        const high = Math.max(...cells.map((c) => c.h));
        for (const c of cells) c.h = high;
        rows.push(cells);
        top += high;
      }
      let from = y > R.y ? y + 7 : y;
      for (let k = 0; k < 9; k++) {
        const { free: f, foot } = free(R, from, from + top);
        if ((f.length === 1 && f[0][1] - f[0][0] >= R.w - 1) || foot === Infinity) break;
        from = foot;
      }
      if (from + top > last() && from !== R.y) return waiting.push(block), true;
      for (const cells of rows) for (const c of cells) (c.y += from), c.items.forEach((one) => shift(one, from));
      R.items.push({ type: 'table', block, x: x0, y: from, w: R.w, h: top, rows });
      y = from + top + 9;
      return true;
    }
    return words(block);
  }

  function words(p) {
    const s = styleOf(doc, p);
    const lh = s.size * s.lead;
    let at = 0;
    const toks = SHOWN_AS(p.t, label).split(' ').map((t) => {
      const own = (p.m ?? []).filter((m) => m.a < at + t.length && m.b > at);
      const cuts = [...new Set([0, t.length, ...own.flatMap((m) => [m.a - at, m.b - at])])].filter((c) => c >= 0 && c <= t.length).sort((a, b) => a - b);
      const pieces = cuts.slice(1).map((c, k) => {
        const st = Object.assign({ ...s }, ...own.filter((m) => m.a - at <= cuts[k] && m.b - at >= c).map((m) => m.s));
        return { t: t.slice(cuts[k], c), st, w: wide(t.slice(cuts[k], c), st) };
      });
      const tok = { t, at, pieces, w: pieces.reduce((w, one) => w + one.w, 0) };
      at += t.length + 1;
      return tok;
    });
    const space = wide(' ', s);
    if (s.newPage && (r > 0 || y > R.y)) {
      const was = R.page;
      while (R.page === was) if (!next()) return false;
    }
    if (y > R.y || s.newPage) y += s.before;
    let [i, first, item] = [0, true, null];
    while (i < toks.length) {
      if (y + lh > last()) {
        if (!next()) return false;
        item = null;
        continue;
      }
      const { free: f, foot } = free(R, y, y + lh);
      if (!f.length) {
        y = foot === Infinity ? last() + 1 : Math.max(foot, y + 1);
        continue;
      }
      for (const [a, b] of f) {
        if (i >= toks.length) break;
        const from = a + (first ? s.indent : 0);
        const room = b - from;
        let [j, long] = [i, 0];
        while (j < toks.length) {
          const add = toks[j].w + (j > i ? space : 0);
          if (long + add > room && (j > i || b - a < R.w - 1)) break;
          long += add;
          j++;
        }
        if (j === i) continue;
        const [n, end] = [j - i, j === toks.length];
        let gap = space;
        let x = from;
        if (s.align === 'justify' && !end && n > 1 && (room - long) / (n - 1) < s.size) gap += (room - long) / (n - 1);
        if (s.align === 'center') x += Math.max(0, (room - long) / 2);
        if (s.align === 'right') x += room - long;
        const line = { x, y, h: lh, from: a, to: b, base: y + lh / 2 + s.size * 0.31, words: [] };
        for (const tok of toks.slice(i, j)) {
          line.words.push({ ...tok, x });
          x += tok.w + gap;
        }
        line.w = x - gap - line.x;
        if (!item) R.items.push((item = { type: 'para', p, s, lines: [], x: R.x, y, w: R.w, h: 0 }));
        item.lines.push(line);
        item.h = y + lh - item.y;
        i = j;
        first = false;
      }
      y += lh;
    }
    y += s.after;
    return true;
  }

  for (const block of blocks) if (!put(block)) return y;
  while (waiting.length) {
    if (!next()) break;
  }
  return y;
}

function shift(item, by) {
  item.y += by;
  for (const line of item.lines ?? []) (line.y += by), (line.base += by);
}

/** The whole document set: for each page its boxes from back to front, each with what stands in it. */
function setPages(doc) {
  const flow = doc.flow.filter((b) => !b.placed);
  const out = [];
  const open = (n) => {
    const label = doc.first + n;
    const boxes = boxesOf(doc, n);
    const obs = boxes
      .filter((b) => !b.master || !['main', 'head', 'number'].includes(b.id))
      .filter((b) => b.wrap !== 'none')
      .map((b) => {
        const a = around(b);
        return { x: a.x - b.away, y: a.y - b.away, w: a.w + 2 * b.away, h: a.h + 2 * b.away, whole: b.wrap === 'over' };
      });
    const regions = [];
    const set = boxes.map((b) => {
      const one = { b, items: [] };
      if (b.kind === 'main') {
        const [x, y, w, h] = [b.x + b.inset, b.y + b.inset, b.w - 2 * b.inset, b.h - 2 * b.inset];
        const wide = (w - b.gap * (b.cols - 1)) / b.cols;
        for (let c = 0; c < b.cols; c++)
          regions.push({ x: x + c * (wide + b.gap), y, w: Math.max(wide, 20), h, obs, items: one.items, page: n });
      } else if (b.paras.length || b.holds === 'number') {
        const top = b.inset;
        const paras = b.holds === 'number' ? [{ type: 'para', id: `${b.id}n`, s: 'number', t: '{page}', o: {} }] : b.paras;
        const w = Math.max(b.w - 2 * b.inset, 10);
        const high = pour(doc, paras, (k) => (k ? null : { x: b.x + b.inset, y: b.y + top, w, h: 1e9, items: one.items }), label) - b.y - top;
        // In a round shape the words stand in the middle of it.
        if (b.round) one.items.filter((i) => i.lines).forEach((i) => shift(i, (b.h - 2 * b.inset - high) / 2));
        // Nothing is printed past the foot of a box.
        for (const i of one.items) if (i.lines) i.lines = i.lines.filter((l) => l.y + l.h * 0.8 <= b.y + b.h);
      }
      if (b.kind === 'picture' && b.caption) {
        const items = one.items;
        const h = pour(doc, [b.caption], (k) => (k ? null : { x: b.x, y: 0, w: b.w, h: 1e9, items }));
        one.under = h + 5;
        items.forEach((i) => shift(i, b.y + b.h - h));
      }
      return one;
    });
    out.push({ n, id: doc.pages[n].id, label, boxes: set, regions });
    return regions;
  };
  const all = [];
  let opened = 0;
  const more = () => {
    if (opened >= doc.pages.length) {
      if (opened >= 40) return false;
      doc.pages.push({ id: id('page'), auto: true, boxes: [], over: {} });
    }
    all.push(...open(opened++));
    return true;
  };
  let reached = -1;
  if (flow.length)
    pour(doc, flow, (k) => {
      while (all.length <= k) if (!more()) return null;
      reached = Math.max(reached, all[k].page);
      return all[k];
    });
  // A page that the text made goes when the text no longer comes to it.
  while (doc.pages.length > reached + 1 && doc.pages.at(-1).auto && !doc.pages.at(-1).boxes.length) {
    doc.pages.pop();
    if (out.length > doc.pages.length) out.pop(), opened--;
  }
  while (opened < doc.pages.length) more();
  return out;
}

const PICTURES = {};
function drawItems(c, items) {
  for (const item of items) {
    if (item.type === 'picture') {
      drawPicture(c, item.block.src, item.x, item.y, item.w, item.h);
      drawItems(c, item.cap);
    } else if (item.type === 'table') {
      for (const cells of item.rows)
        for (const one of cells) {
          if (one.cell.bg) (c.fillStyle = one.cell.bg), c.fillRect(one.x, one.y, one.w, one.h);
          drawItems(c, one.items);
        }
      c.fillStyle = '#1f2528';
      const ys = [item.y, item.rows[1]?.[0].y ?? item.y, item.y + item.h];
      for (const y of ys) c.fillRect(item.x, y - 0.3, item.w, 0.6);
    } else
      for (const line of item.lines)
        for (const word of line.words) {
          let x = word.x;
          for (const piece of word.pieces) {
            c.font = fontOf(piece.st);
            c.fillStyle = piece.st.colour;
            c.fillText(piece.t, x, line.base);
            x += piece.w;
          }
        }
  }
}
function drawPicture(c, src, x, y, w, h) {
  const img = PICTURES[src];
  if (!img?.naturalWidth || w <= 0 || h <= 0) return;
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const [sw, sh] = [w / k, h / k];
  c.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, y, w, h);
}
function drawBox(c, { b, items, under = 0 }) {
  c.save();
  if (b.turn) {
    c.translate(b.x + b.w / 2, b.y + b.h / 2);
    c.rotate((b.turn * Math.PI) / 180);
    c.translate(-b.x - b.w / 2, -b.y - b.h / 2);
  }
  c.beginPath();
  if (b.round) c.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, 7);
  else c.rect(b.x, b.y, b.w, b.h);
  if (b.bg) (c.fillStyle = b.bg), c.fill();
  if (b.kind === 'picture') {
    c.save();
    if (b.round) c.clip();
    drawPicture(c, b.src, b.x, b.y, b.w, b.h - under);
    c.restore();
  }
  if (b.border) (c.strokeStyle = b.borderColour ?? '#1f2528'), (c.lineWidth = b.border), c.stroke();
  drawItems(c, items);
  c.restore();
}
function drawPage(canvas, doc, page, scale) {
  const dots = window.devicePixelRatio || 1;
  const [w, h] = [Math.round(doc.w * scale * dots), Math.round(doc.h * scale * dots)];
  if (canvas.width !== w || canvas.height !== h) (canvas.width = w), (canvas.height = h);
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = doc.pages[page.n].bg ?? doc.bg;
  c.fillRect(0, 0, w, h);
  c.setTransform(w / doc.w, 0, 0, h / doc.h, 0, 0);
  for (const one of page.boxes) drawBox(c, one);
}
