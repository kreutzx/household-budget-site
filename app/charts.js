// RumahBudget — charts: one job, drawing the two canvas charts (no libraries).
// Trend bars: grouped income vs spending per month. Donut: spending share per category.

import { historyWithCurrent, categoryRows, monthSpent, fmtShort } from './store.js';

function fitCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.width, h = canvas.height;
  // The donut keeps its own fixed display size; the trend chart fills the card.
  if (canvas.id === 'donut-chart') {
    canvas.style.width = '220px';
  } else {
    canvas.style.width = '100%';
  }
  canvas.style.height = 'auto';
  return { ctx: canvas.getContext('2d'), w, h, dpr };
}

export function drawTrendChart() {
  const canvas = document.getElementById('trend-chart');
  if (!canvas) return;
  const { ctx } = fitCanvas(canvas);
  const data = historyWithCurrent();
  const W = canvas.width, H = canvas.height;
  const padL = 70, padB = 34, padT = 18, padR = 12;
  const max = Math.max(...data.flatMap((d) => [d.income, d.spent])) * 1.08;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  ctx.clearRect(0, 0, W, H);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#3d5a45';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i += 1) {
    const v = (max / 4) * i;
    const y = padT + plotH - (v / max) * plotH;
    ctx.strokeStyle = '#e2dcc6';
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
    ctx.fillText(fmtShort(v), padL - 8, y + 4);
  }
  const slot = plotW / data.length;
  const bw = Math.min(34, slot / 3);
  data.forEach((d, i) => {
    const cx = padL + slot * i + slot / 2;
    const hIn = (d.income / max) * plotH;
    const hSp = (d.spent / max) * plotH;
    ctx.fillStyle = '#1e7a46';
    ctx.fillRect(cx - bw - 3, padT + plotH - hIn, bw, hIn);
    ctx.fillStyle = '#c98a12';
    ctx.fillRect(cx + 3, padT + plotH - hSp, bw, hSp);
    ctx.fillStyle = '#17301f';
    ctx.textAlign = 'center';
    ctx.fillText(d.label, cx, H - 10);
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(fmtShort(d.income), cx - bw / 2 - 3, padT + plotH - hIn - 6);
    ctx.fillText(fmtShort(d.spent), cx + bw / 2 + 3, padT + plotH - hSp - 6);
    ctx.font = '12px system-ui, sans-serif';
  });
  // Legend, top right.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e7a46'; ctx.fillRect(W - 250, 6, 12, 12);
  ctx.fillStyle = '#17301f'; ctx.fillText('Pemasukan', W - 234, 16);
  ctx.fillStyle = '#c98a12'; ctx.fillRect(W - 150, 6, 12, 12);
  ctx.fillStyle = '#17301f'; ctx.fillText('Pengeluaran', W - 134, 16);
}

export function drawDonutChart() {
  const canvas = document.getElementById('donut-chart');
  if (!canvas) return;
  const { ctx } = fitCanvas(canvas);
  const rows = categoryRows('2026-11').filter((r) => r.spent > 0);
  const total = monthSpent('2026-11');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2, R = 96, r = 54;
  ctx.clearRect(0, 0, W, H);
  let angle = -Math.PI / 2;
  rows.forEach((row) => {
    const sweep = (row.spent / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.fillStyle = row.color;
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, angle, angle + sweep);
    ctx.closePath();
    ctx.fill();
    angle += sweep;
  });
  ctx.beginPath();
  ctx.fillStyle = '#fffdf6';
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#17301f';
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Total keluar', cx, cy - 6);
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(fmtShort(total), cx, cy + 16);
}
