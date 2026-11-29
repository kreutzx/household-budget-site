// RumahBudget — views: one job, rendering every page from the store.
// Each page is a function returning HTML; controls are wired in main.js.

import {
  state, CATEGORIES, INCOME_SOURCES, MONTH_LABELS, fmt, fmtShort, fmtDate, pct,
  monthIncome, monthSpent, totalIncome, totalBudget, categoryRows, topCategory,
  totalGoalsSaved, totalGoalsTarget, unpaidBills, unpaidBillsTotal, billsPaidTotal,
  historyWithCurrent, monthTransactions, transactionCount, categoryById, categorySpent,
} from './store.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

function summaryCards(month) {
  const income = monthIncome(month);
  const spent = monthSpent(month);
  const left = income - spent;
  const budget = totalBudget();
  const PREV = { '2026-11': ['2026-10', 'Oktober'], '2026-10': ['2026-09', 'September'] };
  const prev = PREV[month] ? monthSpent(PREV[month][0]) : null;
  const diff = prev === null ? null : spent - prev;
  return `
  <section class="grid cards-4" aria-label="Ringkasan bulan">
    <div class="card"><span class="kicker">Pemasukan ${esc(MONTH_LABELS[month])}</span>
      <p class="big num">${fmt(income)}</p>
      <p class="muted">3 sumber · gaji + usaha sampingan</p></div>
    <div class="card"><span class="kicker">Pengeluaran</span>
      <p class="big num">${fmt(spent)}</p>
      ${diff === null
        ? `<p class="muted">dari ${monthTransactions(month).length} transaksi bulan ini</p>`
        : `<p class="delta ${diff <= 0 ? 'up' : 'down'}">${diff <= 0 ? '▼' : '▲'} ${fmt(Math.abs(diff))} vs ${PREV[month][1]}</p>`}</div>
    <div class="card"><span class="kicker">Sisa / Ditabung</span>
      <p class="big num">${fmt(left)}</p>
      <p class="delta up">${pct(left, income)}% dari pemasukan disisihkan</p></div>
    <div class="card"><span class="kicker">Total Anggaran</span>
      <p class="big num">${fmt(budget)}</p>
      <p class="muted">${pct(spent, budget)}% terpakai · ${fmt(budget - spent)} tersisa</p></div>
  </section>`;
}

function categoryBars(month, limit = 8) {
  const rows = categoryRows(month).slice(0, limit);
  return rows.map((r) => {
    const cls = r.used >= 100 ? 'red' : r.used >= 85 ? 'amber' : '';
    const status = r.used >= 100
      ? `<span class="tag bad">Lewat ${fmt(-r.left)}</span>`
      : r.used >= 85
        ? `<span class="tag warn">Hampir habis</span>`
        : `<span class="tag">Sisa ${fmt(r.left)}</span>`;
    return `
    <div>
      <div class="bar-row"><span class="cat"><span class="swatch" style="background:${r.color}"></span>${esc(r.name)}</span>
        <span class="num">${fmt(r.spent)} <span class="muted">/ ${fmt(r.budget)}</span></span></div>
      <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, r.used)}%"></div></div>
      <div class="progress-label"><span>${r.used}% terpakai</span><span>${status}</span></div>
    </div>`;
  }).join('');
}

function recentTransactions(month, limit = 8) {
  const rows = monthTransactions(month)
    .filter((t) => t.amount > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
  return rows.map((t) => {
    const cat = categoryById(t.category);
    return `<li><span><span class="who">${esc(t.note)}</span><br>
      <span class="when">${fmtDate(t.date)} · ${cat ? esc(cat.name) : esc(t.category)}</span></span>
      <span class="num"><strong>−${fmt(t.amount)}</strong></span></li>`;
  }).join('');
}

function billsDueSoon() {
  const due = unpaidBills().slice().sort((a, b) => a.dueDay - b.dueDay);
  if (!due.length) return '<p class="empty">Semua tagihan bulan ini sudah lunas. 🎉</p>';
  return due.map((b) => `
    <li><span><span class="who">${esc(b.name)}</span><br>
      <span class="when">Jatuh tempo tgl ${b.dueDay} Nov · ${esc(b.note)}</span></span>
      <span class="num"><strong>${fmt(b.amount)}</strong><br>
      <button class="btn small" data-pay-bill="${b.id}" type="button">Tandai lunas</button></span></li>`).join('');
}

// Skor kesehatan anggaran (0–100), dihitung dari data bulan berjalan:
// tabungan (maks 40), tagihan lunas (maks 30), kategori dalam anggaran (maks 30).
function healthScore(month) {
  const income = monthIncome(month);
  const spent = monthSpent(month);
  const saveRate = income > 0 ? ((income - spent) / income) * 100 : 0;
  const savingsPts = Math.min(40, Math.round(saveRate * 0.8));
  const paidCount = state.bills.filter((b) => b.paid).length;
  const billsPts = Math.round(30 * (state.bills.length ? paidCount / state.bills.length : 0));
  const rows = categoryRows(month);
  const within = rows.filter((r) => r.spent <= r.budget).length;
  const budgetPts = Math.round(30 * (rows.length ? within / rows.length : 0));
  return {
    total: savingsPts + billsPts + budgetPts,
    saveRate: Math.round(saveRate), savingsPts,
    paidCount, billsTotal: state.bills.length, billsPts,
    within, catsTotal: rows.length, budgetPts,
  };
}

function healthCard(month) {
  const h = healthScore(month);
  const band = h.total >= 75 ? 'Sehat' : h.total >= 55 ? 'Cukup' : 'Perlu perhatian';
  const cls = h.total >= 75 ? '' : h.total >= 55 ? 'amber' : 'red';
  return `
      <section class="card" aria-label="Skor kesehatan anggaran">
        <h2>Skor Kesehatan Anggaran</h2>
        <p class="big num">${h.total} <small>/ 100 · ${band}</small></p>
        <div class="bar-track"><div class="bar-fill ${cls}" style="width:${h.total}%"></div></div>
        <ul class="list" style="margin-top:10px">
          <li><span>Menabung ${h.saveRate}% pemasukan</span><strong>${h.savingsPts}/40 poin</strong></li>
          <li><span>Tagihan lunas ${h.paidCount} dari ${h.billsTotal}</span><strong>${h.billsPts}/30 poin</strong></li>
          <li><span>Kategori dalam anggaran ${h.within} dari ${h.catsTotal}</span><strong>${h.budgetPts}/30 poin</strong></li>
        </ul>
        <p class="muted">Skor naik kalau tabungan ≥50% pemasukan, semua tagihan lunas, dan tidak ada kategori yang lewat anggaran.</p>
      </section>`;
}

export function renderDashboard() {
  const month = state.month;
  const top = topCategory(month);
  const goalsPct = pct(totalGoalsSaved(), totalGoalsTarget());
  return `
  <div class="page-head">
    <div><h1>Dasbor Anggaran</h1>
      <p class="lede">Keluarga Renaldy · ${esc(MONTH_LABELS[month])} · ${fmt(totalIncome())} pemasukan,
      ${fmt(monthSpent(month))} pengeluaran, ${transactionCount()} transaksi tercatat.</p></div>
    <a class="btn" href="#/transaksi">+ Tambah transaksi</a>
  </div>
  ${summaryCards(month)}
  <div class="grid two-col" style="margin-top:14px">
    <section class="card" aria-label="Anggaran per kategori">
      <h2>Anggaran per Kategori</h2>
      ${categoryBars(month)}
      <p style="margin-top:12px"><a href="#/anggaran">Atur semua anggaran →</a></p>
    </section>
    <div class="grid">
      <section class="card" aria-label="Tujuan tabungan">
        <h2>Tujuan Tabungan</h2>
        <p class="big num">${fmt(totalGoalsSaved())} <small>dari ${fmt(totalGoalsTarget())}</small></p>
        <div class="bar-track"><div class="bar-fill" style="width:${goalsPct}%"></div></div>
        <p class="muted">${goalsPct}% dari semua target tercapai · ${state.goals.length} tujuan aktif</p>
        <p><a href="#/tujuan">Lihat tujuan →</a></p>
      </section>
      <section class="card" aria-label="Tagihan jatuh tempo">
        <h2>Tagihan Belum Dibayar</h2>
        <p class="big num">${fmt(unpaidBillsTotal())} <small>${unpaidBills().length} tagihan</small></p>
        <ul class="list">${billsDueSoon()}</ul>
        <p><a href="#/tagihan">Semua tagihan →</a></p>
      </section>
      ${healthCard(month)}
    </div>
  </div>
  <div class="grid two-col" style="margin-top:14px">
    <section class="card" aria-label="Transaksi terbaru">
      <h2>Transaksi Terbaru</h2>
      <ul class="list">${recentTransactions(month)}</ul>
      <p><a href="#/transaksi">Semua transaksi →</a></p>
    </section>
    <section class="card" aria-label="Sekilas bulan ini">
      <h2>Sekilas ${esc(MONTH_LABELS[month])}</h2>
      <ul class="list">
        <li><span>Pengeluaran terbesar</span><strong>${top ? esc(top.name) : '—'} · ${top ? fmt(top.spent) : ''}</strong></li>
        <li><span>Transaksi bulan ini</span><strong>${monthTransactions(month).length} transaksi</strong></li>
        <li><span>Tagihan sudah lunas</span><strong>${fmt(billsPaidTotal())} dari ${state.bills.length} tagihan</strong></li>
        <li><span>Rata-rata belanja harian</span><strong>${fmt(Math.round(monthSpent(month) / 26))} / hari</strong></li>
        <li><span>Tabungan bulan ini</span><strong>${fmt(monthIncome(month) - monthSpent(month))}</strong></li>
      </ul>
      <p><a href="#/laporan">Buka laporan lengkap →</a></p>
    </section>
  </div>`;
}

// ---------- Transaksi ----------
export function renderTransactions(filter = {}) {
  const month = state.month;
  let rows = monthTransactions(month).slice().sort((a, b) => b.date.localeCompare(a.date));
  if (filter.category) rows = rows.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    rows = rows.filter((t) => t.note.toLowerCase().includes(q));
  }
  const spent = rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const income = -rows.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);
  const catOptions = [{ id: '', name: 'Semua kategori' }, ...CATEGORIES,
    { id: 'pendapatan', name: 'Pendapatan', color: '#14532d' }]
    .map((c) => `<option value="${c.id}" ${filter.category === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  const body = rows.length ? rows.map((t) => {
    const cat = categoryById(t.category);
    const label = t.category === 'pendapatan' ? 'Pendapatan' : (cat ? cat.name : t.category);
    return `<tr>
      <td class="num">${fmtDate(t.date)}</td>
      <td><strong>${esc(t.note)}</strong></td>
      <td><span class="tag ${t.category === 'pendapatan' ? 'blue' : ''}">${esc(label)}</span></td>
      <td class="num"><strong style="color:${t.amount < 0 ? 'var(--green)' : 'inherit'}">${t.amount < 0 ? '+' : '−'}${fmt(Math.abs(t.amount))}</strong></td>
      <td><button class="btn danger small" data-delete-tx="${t.id}" type="button">Hapus</button></td>
    </tr>`;
  }).join('') : '<tr><td colspan="5" class="empty">Tidak ada transaksi yang cocok. Ubah filter atau tambah transaksi baru.</td></tr>';
  return `
  <div class="page-head">
    <div><h1>Transaksi</h1>
      <p class="lede">${rows.length} transaksi · ${esc(MONTH_LABELS[month])} · keluar ${fmt(spent)}, masuk ${fmt(income)}.</p></div>
  </div>
  <section class="card" aria-label="Tambah transaksi">
    <h2>Tambah Transaksi</h2>
    <form id="add-tx-form" class="form-grid">
      <div class="span2"><label for="tx-note">Keterangan</label>
        <input id="tx-note" name="note" type="text" required maxlength="80" placeholder="cth: Belanja mingguan — pasar"></div>
      <div><label for="tx-amount">Jumlah (Rp)</label>
        <input id="tx-amount" name="amount" type="number" required min="1000" step="500" placeholder="150000"></div>
      <div><label for="tx-date">Tanggal</label>
        <input id="tx-date" name="date" type="date" required value="2026-11-26"></div>
      <div><label for="tx-cat">Kategori</label>
        <select id="tx-cat" name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
      <div><label for="tx-kind">Jenis</label>
        <select id="tx-kind" name="kind"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></div>
      <div><button class="btn" type="submit">Simpan transaksi</button></div>
      <div><button class="btn ghost" id="reset-data" type="button">Kembalikan data awal</button></div>
    </form>
  </section>
  <section class="card" style="margin-top:14px" aria-label="Daftar transaksi">
    <div class="toolbar">
      <div class="field"><label for="filter-q">Cari keterangan</label>
        <input id="filter-q" type="text" placeholder="cth: listrik, pasar, SPP" value="${esc(filter.q ?? '')}"></div>
      <div class="field narrow"><label for="filter-cat">Kategori</label>
        <select id="filter-cat">${catOptions}</select></div>
      <div><button class="btn ghost" id="apply-filter" type="button">Terapkan filter</button></div>
    </div>
    <table>
      <thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th><span class="hide-phone">Aksi</span></th></tr></thead>
      <tbody>${body}</tbody>
    </table>
  </section>`;
}

// ---------- Anggaran ----------
export function renderBudgets() {
  const month = state.month;
  const rows = categoryRows(month);
  const cards = rows.map((r) => {
    const cls = r.used >= 100 ? 'red' : r.used >= 85 ? 'amber' : '';
    return `
    <section class="card" aria-label="Anggaran ${esc(r.name)}">
      <div class="goal-head"><strong><span class="swatch" style="background:${r.color}"></span>${esc(r.name)}</strong>
        <span class="num">${fmt(r.spent)} <span class="muted">/ ${fmt(r.budget)}</span></span></div>
      <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, r.used)}%"></div></div>
      <div class="progress-label"><span>${r.used}% terpakai</span>
        <span>${r.left >= 0 ? `Sisa ${fmt(r.left)}` : `Lewat ${fmt(-r.left)}`}</span></div>
      <label style="margin-top:10px">Ubah anggaran: <span class="slider-val num" id="val-${r.id}">${fmt(r.budget)}</span></label>
      <input type="range" min="100000" max="5000000" step="50000" value="${r.budget}"
        data-budget-slider="${r.id}" aria-label="Anggaran ${esc(r.name)}">
      <div class="progress-label"><span>Rp 100 rb</span><span>Rp 5 jt</span></div>
    </section>`;
  }).join('');
  return `
  <div class="page-head">
    <div><h1>Anggaran per Kategori</h1>
      <p class="lede">Total anggaran ${fmt(totalBudget())} untuk ${esc(MONTH_LABELS[month])}.
      Geser slider untuk mengubah anggaran — sisa dan persentase langsung ikut berubah.</p></div>
  </div>
  <div class="grid cards-2">${cards}</div>
  <section class="card" style="margin-top:14px" aria-label="Sumber pemasukan">
    <h2>Pemasukan Bulanan — ${fmt(totalIncome())}</h2>
    <table><thead><tr><th>Sumber</th><th class="num">Jumlah</th><th class="num">Porsi</th></tr></thead><tbody>
    ${INCOME_SOURCES.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td>
      <td class="num">${fmt(s.amount)}</td><td class="num">${pct(s.amount, totalIncome())}%</td></tr>`).join('')}
    </tbody></table>
  </section>`;
}

// ---------- Tujuan ----------
export function renderGoals() {
  const cards = state.goals.map((g) => {
    const used = pct(g.saved, g.target);
    return `
    <section class="card" aria-label="Tujuan ${esc(g.name)}">
      <div class="goal-head"><strong>${esc(g.name)}</strong><span class="num">${used}%</span></div>
      <p class="muted">${esc(g.note)}</p>
      <p class="big num">${fmt(g.saved)} <small>dari ${fmt(g.target)}</small></p>
      <div class="bar-track"><div class="bar-fill" style="width:${used}%"></div></div>
      <div class="progress-label"><span>Kurang ${fmt(g.target - g.saved)} lagi</span></div>
      <form class="toolbar" data-goal-form="${g.id}" style="margin:12px 0 0">
        <div class="field narrow"><label for="add-${g.id}">Tambah tabungan (Rp)</label>
          <input id="add-${g.id}" name="amount" type="number" min="10000" step="10000" value="250000" required></div>
        <div><button class="btn small" type="submit">+ Tambah</button></div>
      </form>
    </section>`;
  }).join('');
  return `
  <div class="page-head">
    <div><h1>Tujuan Tabungan</h1>
      <p class="lede">${fmt(totalGoalsSaved())} terkumpul dari target total ${fmt(totalGoalsTarget())}
      (${pct(totalGoalsSaved(), totalGoalsTarget())}%) · ${state.goals.length} tujuan aktif keluarga.</p></div>
  </div>
  <div class="grid cards-2">${cards}</div>`;
}

// ---------- Tagihan ----------
export function renderBills() {
  const rows = state.bills.slice().sort((a, b) => a.dueDay - b.dueDay).map((b) => {
    const status = b.paid
      ? `<span class="tag">Lunas ${b.paidDate ? '· ' + fmtDate(b.paidDate) : ''}</span>`
      : `<span class="tag bad">Belum dibayar</span>`;
    return `
    <div class="bill-row">
      <span><span class="bill-name">${esc(b.name)}</span><br>
        <span class="bill-meta">Jatuh tempo tgl ${b.dueDay} · ${esc(b.note)}</span></span>
      <span style="text-align:right"><span class="num"><strong>${fmt(b.amount)}</strong></span><br>${status}<br>
        <button class="btn ${b.paid ? 'ghost' : ''} small" data-pay-bill="${b.id}" type="button" style="margin-top:6px">
          ${b.paid ? 'Batalkan lunas' : 'Tandai lunas'}</button></span>
    </div>`;
  }).join('');
  return `
  <div class="page-head">
    <div><h1>Tagihan Berulang</h1>
      <p class="lede">${state.bills.length} tagihan tiap bulan · total ${fmt(state.bills.reduce((s, b) => s + b.amount, 0))} ·
      sudah dibayar ${fmt(billsPaidTotal())}, belum ${fmt(unpaidBillsTotal())}.</p></div>
  </div>
  ${state.month === '2026-11' ? billCalendar() : ''}
  <section class="card" aria-label="Daftar tagihan">${rows}</section>`;
}

// Kalender November 2026: tiap tanggal jatuh tempo ditandai tagihannya —
// hijau sudah lunas, merah belum dibayar.
function billCalendar() {
  const firstDay = new Date(2026, 10, 1).getDay(); // 0 = Minggu
  const daysInMonth = 30;
  const byDay = new Map();
  for (const b of state.bills) {
    if (!byDay.has(b.dueDay)) byDay.set(b.dueDay, []);
    byDay.get(b.dueDay).push(b);
  }
  const cells = [];
  const heads = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  for (const h of heads) cells.push(`<div class="cal-head">${h}</div>`);
  for (let i = 0; i < firstDay; i++) cells.push('<div class="cal-day empty"></div>');
  for (let d = 1; d <= daysInMonth; d++) {
    const bills = byDay.get(d) || [];
    const chips = bills.map((b) => `<span class="cal-bill ${b.paid ? 'paid' : 'due'}" title="${esc(b.name)} — ${fmt(b.amount)}">${esc(b.name.split(' ')[0])} ${fmtShort(b.amount)}</span>`).join('');
    cells.push(`<div class="cal-day${d === 26 ? ' today' : ''}"><span class="cal-num">${d}</span>${chips}</div>`);
  }
  return `
  <section class="card" style="margin-bottom:14px" aria-label="Kalender tagihan November 2026">
    <h2>Kalender Tagihan — November 2026</h2>
    <p class="muted">Hijau = sudah lunas · merah = belum dibayar · hari ini tanggal 26.</p>
    <div class="cal">${cells.join('')}</div>
  </section>`;
}

// ---------- Laporan ----------
export function renderReports() {
  const month = state.month;
  const history = historyWithCurrent();
  const rows = categoryRows(month);
  const total = monthSpent(month);
  const legend = rows.map((r) => `<li><span><span class="swatch" style="background:${r.color}"></span>${esc(r.name)}</span>
    <span class="num"><strong>${fmt(r.spent)}</strong> · ${pct(r.spent, total)}%</span></li>`).join('');
  const topTx = monthTransactions(month).filter((t) => t.amount > 0)
    .sort((a, b) => b.amount - a.amount).slice(0, 5);
  return `
  <div class="page-head">
    <div><h1>Laporan ${esc(MONTH_LABELS[month])}</h1>
      <p class="lede">Enam bulan terakhir, pengeluaran per kategori, dan 5 pengeluaran terbesar bulan ini.</p></div>
  </div>
  <section class="card" aria-label="Tren pemasukan vs pengeluaran">
    <h2>Tren 6 Bulan — Pemasukan vs Pengeluaran</h2>
    <canvas class="chart" id="trend-chart" width="1080" height="240" role="img"
      aria-label="Grafik batang pemasukan dan pengeluaran Juni sampai November 2026"></canvas>
    <p class="muted">Rata-rata pengeluaran 6 bulan: ${fmt(Math.round(history.reduce((s, h) => s + h.spent, 0) / history.length))} ·
    rata-rata tabungan: ${fmt(Math.round(history.reduce((s, h) => s + (h.income - h.spent), 0) / history.length))} per bulan.</p>
  </section>
  <div class="grid two-col" style="margin-top:14px">
    <section class="card" aria-label="Pengeluaran per kategori">
      <h2>Pengeluaran per Kategori — ${fmt(total)}</h2>
      <div class="donut-wrap">
        <canvas class="chart" id="donut-chart" width="220" height="220" style="width:220px;max-width:100%;margin:0 auto" role="img"
          aria-label="Diagram lingkaran pengeluaran per kategori"></canvas>
        <ul class="legend">${legend}</ul>
      </div>
    </section>
    <section class="card" aria-label="Pengeluaran terbesar">
      <h2>5 Pengeluaran Terbesar</h2>
      <ul class="list">
        ${topTx.map((t) => `<li><span><span class="who">${esc(t.note)}</span><br>
          <span class="when">${fmtDate(t.date)} · ${(categoryById(t.category) || {}).name ?? t.category}</span></span>
          <span class="num"><strong>${fmt(t.amount)}</strong></span></li>`).join('')}
      </ul>
      <h2 style="margin-top:16px">Perbandingan dengan Oktober</h2>
      <ul class="list">
        <li><span>Pengeluaran Oktober</span><strong class="num">${fmt(monthSpent('2026-10'))}</strong></li>
        <li><span>Pengeluaran November</span><strong class="num">${fmt(monthSpent('2026-11'))}</strong></li>
        <li><span>Selisih</span><strong class="num">${fmt(monthSpent('2026-11') - monthSpent('2026-10'))}</strong></li>
      </ul>
    </section>
  </div>
  ${ruleCard(month)}
  ${momTable()}`;
}

// Aturan 50/30/20: kebutuhan ≤50% pemasukan, keinginan ≤30%, tabungan ≥20%.
const NEEDS = ['rumah', 'listrik', 'belanja', 'transport', 'pendidikan', 'kesehatan'];
const WANTS = ['makan', 'hiburan'];

function ruleCard(month) {
  const income = monthIncome(month);
  const spent = monthSpent(month);
  const needs = NEEDS.reduce((s, id) => s + categorySpent(month, id), 0);
  const wants = WANTS.reduce((s, id) => s + categorySpent(month, id), 0);
  const saved = income - spent;
  const parts = [
    { label: 'Kebutuhan (sewa, belanja, sekolah, transport…)', amount: needs, target: 50, good: pct(needs, income) <= 50 },
    { label: 'Keinginan (makan di luar, hiburan)', amount: wants, target: 30, good: pct(wants, income) <= 30 },
    { label: 'Tabungan (sisa pemasukan)', amount: saved, target: 20, good: pct(saved, income) >= 20 },
  ];
  return `
  <section class="card" style="margin-top:14px" aria-label="Aturan 50/30/20">
    <h2>Aturan 50/30/20 — ${esc(MONTH_LABELS[month])}</h2>
    <p class="muted">Patokan populer: kebutuhan maksimal 50% pemasukan, keinginan 30%, dan minimal 20% ditabung.</p>
    ${parts.map((p) => `
    <div>
      <div class="bar-row"><span>${p.label}</span>
        <span class="num">${fmt(p.amount)} · ${pct(p.amount, income)}% <span class="muted">(target ${p.target}%)</span></span></div>
      <div class="bar-track"><div class="bar-fill ${p.good ? '' : 'red'}" style="width:${Math.min(100, pct(p.amount, income))}%"></div></div>
      <div class="progress-label"><span>${p.good ? '<span class="tag">Sesuai aturan</span>' : '<span class="tag bad">Di luar patokan</span>'}</span></div>
    </div>`).join('')}
  </section>`;
}

// Per kategori, tiga bulan berdampingan + perubahan November vs Oktober.
function momTable() {
  const months = ['2026-09', '2026-10', '2026-11'];
  const body = CATEGORIES.map((c) => {
    const vals = months.map((m) => categorySpent(m, c.id));
    const d = vals[2] - vals[1];
    const dp = vals[1] > 0 ? Math.round((d / vals[1]) * 100) : 0;
    return `<tr><td><span class="swatch" style="background:${c.color}"></span> ${esc(c.name)}</td>
      ${vals.map((v) => `<td class="num">${fmt(v)}</td>`).join('')}
      <td class="num"><strong style="color:${d <= 0 ? 'var(--green)' : 'var(--red, #b3261e)'}">${d <= 0 ? '▼' : '▲'} ${fmt(Math.abs(d))} (${Math.abs(dp)}%)</strong></td></tr>`;
  }).join('');
  const totals = months.map((m) => monthSpent(m));
  const dt = totals[2] - totals[1];
  return `
  <section class="card" style="margin-top:14px" aria-label="Perbandingan antar bulan per kategori">
    <h2>Per Kategori — September vs Oktober vs November</h2>
    <table>
      <thead><tr><th>Kategori</th><th class="num">Sep 2026</th><th class="num">Okt 2026</th><th class="num">Nov 2026</th><th class="num">Nov vs Okt</th></tr></thead>
      <tbody>${body}
      <tr><td><strong>Total pengeluaran</strong></td>${totals.map((v) => `<td class="num"><strong>${fmt(v)}</strong></td>`).join('')}
        <td class="num"><strong>${dt <= 0 ? '▼' : '▲'} ${fmt(Math.abs(dt))}</strong></td></tr></tbody>
    </table>
    <p class="muted">Pengeluaran turun tiga bulan berturut-turut: ${fmt(totals[0])} → ${fmt(totals[1])} → ${fmt(totals[2])}.</p>
  </section>`;
}
