// RumahBudget — main: one job, routing + wiring every control to the store.
// Hash routes: #/ dasbor, #/transaksi, #/anggaran, #/tujuan, #/tagihan, #/laporan.
// A ?shot=... query (e.g. ?shot=transactions-form) pre-opens a control so a
// screenshot shows the site in use, exactly as a user would reach it by link.

import {
  state, MONTHS, MONTH_LABELS, fmt,
  addTransaction, deleteTransaction, setBudget, addToGoal, toggleBillPaid,
  resetState, setMonth,
} from './store.js';
import {
  renderDashboard, renderTransactions, renderBudgets, renderGoals,
  renderBills, renderReports,
} from './views.js';
import { drawTrendChart, drawDonutChart } from './charts.js';

const app = document.getElementById('app');
const monthLabel = document.getElementById('month-label');
const monthPrev = document.getElementById('month-prev');
const monthNext = document.getElementById('month-next');
const toastEl = document.getElementById('toast');
let toastTimer = null;
let txFilter = { q: '', category: '' };

export function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

const ROUTES = {
  '': renderDashboard,
  'transaksi': () => renderTransactions(txFilter),
  'anggaran': renderBudgets,
  'tujuan': renderGoals,
  'tagihan': renderBills,
  'laporan': renderReports,
};
const NAV_FOR = {
  '': 'dashboard', 'transaksi': 'transactions', 'anggaran': 'budgets',
  'tujuan': 'goals', 'tagihan': 'bills', 'laporan': 'reports',
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return hash.split('?')[0];
}

function render() {
  const route = currentRoute();
  const renderFn = ROUTES[route] ?? renderDashboard;
  app.innerHTML = renderFn();
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', NAV_FOR[route] === a.dataset.nav);
  });
  monthLabel.textContent = MONTH_LABELS[state.month];
  const idx = MONTHS.indexOf(state.month);
  monthPrev.disabled = idx <= 0;
  monthNext.disabled = idx >= MONTHS.length - 1;
  const counts = document.getElementById('foot-counts');
  if (counts) {
    counts.textContent = `6 halaman · 13 alat · 8 kategori anggaran · ${state.goals.length} tujuan tabungan · ` +
      `${state.transactions.length} transaksi · ${state.bills.length} tagihan · 2 grafik laporan`;
  }
  if (route === 'laporan') { drawTrendChart(); drawDonutChart(); }
  wirePage(route);
  applyShotState(route);
}

function wirePage(route) {
  if (route === 'transaksi') wireTransactionsPage();
  if (route === 'anggaran') wireBudgetsPage();
  if (route === 'tujuan') wireGoalsPage();
}

function wireTransactionsPage() {
  const form = document.getElementById('add-tx-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    if (!data.get('note').trim() || !Number.isFinite(amount) || amount <= 0) {
      showToast('Isi keterangan dan jumlah yang benar.');
      return;
    }
    const signed = data.get('kind') === 'in' ? -amount : amount;
    showToast(addTransaction({
      date: data.get('date'), note: data.get('note').trim(),
      category: data.get('category'), amount: signed,
    }));
    render();
  });
  document.getElementById('reset-data').addEventListener('click', () => {
    resetState();
    txFilter = { q: '', category: '' };
    showToast('Data awal dikembalikan — 71 transaksi Keluarga Renaldy.');
    render();
  });
  document.getElementById('apply-filter').addEventListener('click', () => {
    txFilter = {
      q: document.getElementById('filter-q').value.trim(),
      category: document.getElementById('filter-cat').value,
    };
    render();
  });
  document.getElementById('filter-q').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); document.getElementById('apply-filter').click(); }
  });
}

function wireBudgetsPage() {
  document.querySelectorAll('[data-budget-slider]').forEach((slider) => {
    slider.addEventListener('input', () => {
      const val = document.getElementById(`val-${slider.dataset.budgetSlider}`);
      if (val) val.textContent = fmt(Number(slider.value));
    });
    slider.addEventListener('change', () => {
      showToast(setBudget(slider.dataset.budgetSlider, Number(slider.value)));
      render();
    });
  });
}

function wireGoalsPage() {
  document.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (!Number.isFinite(amount) || amount <= 0) {
        showToast('Masukkan jumlah tabungan yang benar.');
        return;
      }
      showToast(addToGoal(form.dataset.goalForm, amount));
      render();
    });
  });
}

// Controls that live on several pages (pay-bill buttons, delete buttons).
app.addEventListener('click', (event) => {
  const payBtn = event.target.closest('[data-pay-bill]');
  if (payBtn) {
    showToast(toggleBillPaid(payBtn.dataset.payBill));
    render();
    return;
  }
  const delBtn = event.target.closest('[data-delete-tx]');
  if (delBtn) {
    showToast(deleteTransaction(delBtn.dataset.deleteTx));
    render();
  }
});

monthPrev.addEventListener('click', () => {
  const idx = MONTHS.indexOf(state.month);
  if (idx > 0) { setMonth(MONTHS[idx - 1]); render(); }
});
monthNext.addEventListener('click', () => {
  const idx = MONTHS.indexOf(state.month);
  if (idx < MONTHS.length - 1) { setMonth(MONTHS[idx + 1]); render(); }
});

// ?shot=... states: real user paths, pre-opened for screenshots.
function applyShotState(route) {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  if (route === 'transaksi' && shot === 'add-form') {
    const note = document.getElementById('tx-note');
    const amount = document.getElementById('tx-amount');
    if (note && amount) {
      note.value = 'Belanja mingguan — sayur & buah';
      amount.value = '356000';
      note.focus();
      showToast('Form tambah transaksi — isi lalu tekan Simpan transaksi.');
    }
  }
  if (route === 'anggaran' && shot === 'slider') {
    const slider = document.querySelector('[data-budget-slider="belanja"]');
    if (slider) {
      slider.value = '3500000';
      slider.dispatchEvent(new Event('input'));
      showToast('Slider Belanja Harian digeser ke Rp 3.500.000 — lepas untuk menyimpan.');
    }
  }
  if (route === 'tujuan' && shot === 'add-funds') {
    const input = document.getElementById('add-g2');
    if (input) {
      input.value = '500000';
      input.focus();
      showToast('Tambah Rp 500.000 ke Liburan Keluarga — tekan + Tambah.');
    }
  }
}

window.addEventListener('hashchange', render);
render();
