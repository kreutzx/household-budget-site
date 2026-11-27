// RumahBudget — store: one job, state + all money math + persistence.
// State lives in memory and is saved to localStorage on every change; the seed
// data in data.js is the starting point and can be restored with one click.

import {
  CATEGORIES, INCOME_SOURCES, SEED_TRANSACTIONS, SEED_GOALS, SEED_BILLS,
  MONTHLY_HISTORY,
} from './data.js';

// Re-exported so views can import every data table from one place.
export { CATEGORIES, INCOME_SOURCES, MONTHLY_HISTORY } from './data.js';

const STORAGE_KEY = 'rumahbudget-v1';
export const MONTHS = ['2026-09', '2026-10', '2026-11'];
export const MONTH_LABELS = {
  '2026-09': 'September 2026',
  '2026-10': 'Oktober 2026',
  '2026-11': 'November 2026',
};

const clone = (value) => JSON.parse(JSON.stringify(value));

function freshState() {
  return {
    month: '2026-11',
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    transactions: clone(SEED_TRANSACTIONS),
    goals: clone(SEED_GOALS),
    bills: clone(SEED_BILLS),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    return { ...freshState(), ...parsed };
  } catch {
    return freshState();
  }
}

export const state = loadState();

export function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

export function resetState() {
  const fresh = freshState();
  Object.assign(state, fresh);
  saveState();
}

// ---------- formatting ----------
const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
});
export const fmt = (n) => rupiah.format(Math.round(n));
export const fmtShort = (n) => {
  const abs = Math.abs(n);
  if (abs >= 1e6) return `Rp ${(n / 1e6).toFixed(1).replace('.', ',')} jt`;
  if (abs >= 1e3) return `Rp ${Math.round(n / 1e3)} rb`;
  return fmt(n);
};
export const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};
export const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

// ---------- queries ----------
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
export const monthTransactions = (month) =>
  state.transactions.filter((t) => t.date.startsWith(month));
export const monthIncome = (month) =>
  -monthTransactions(month).filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);
export const monthSpent = (month) =>
  monthTransactions(month).filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
export const totalIncome = () => INCOME_SOURCES.reduce((s, x) => s + x.amount, 0);
export const totalBudget = () =>
  CATEGORIES.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
export function categorySpent(month, categoryId) {
  return monthTransactions(month)
    .filter((t) => t.category === categoryId)
    .reduce((s, t) => s + t.amount, 0);
}
export function categoryRows(month) {
  return CATEGORIES.map((c) => {
    const budget = state.budgets[c.id] ?? c.budget;
    const spent = categorySpent(month, c.id);
    return { ...c, budget, spent, left: budget - spent, used: pct(spent, budget) };
  }).sort((a, b) => b.spent - a.spent);
}
export function topCategory(month) {
  const rows = categoryRows(month);
  return rows.length ? rows[0] : null;
}
export const totalGoalsSaved = () => state.goals.reduce((s, g) => s + g.saved, 0);
export const totalGoalsTarget = () => state.goals.reduce((s, g) => s + g.target, 0);
export const unpaidBills = () => state.bills.filter((b) => !b.paid);
export const unpaidBillsTotal = () => unpaidBills().reduce((s, b) => s + b.amount, 0);
export const billsPaidTotal = () => state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
export function historyWithCurrent() {
  const current = {
    month: '2026-11', label: 'Nov 26',
    income: monthIncome('2026-11'), spent: monthSpent('2026-11'),
  };
  return [...MONTHLY_HISTORY, current];
}
export const transactionCount = () => state.transactions.length;

// ---------- mutations (every one saves + returns a message for the toast) ----------
export function addTransaction({ date, note, category, amount }) {
  const id = `u${Date.now().toString(36)}`;
  state.transactions.push({ id, date, note, category, amount });
  state.transactions.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  saveState();
  return `Transaksi "${note}" (${fmt(amount)}) ditambahkan.`;
}
export function deleteTransaction(id) {
  const tx = state.transactions.find((t) => t.id === id);
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
  return tx ? `Transaksi "${tx.note}" dihapus.` : 'Transaksi dihapus.';
}
export function setBudget(categoryId, amount) {
  state.budgets[categoryId] = amount;
  saveState();
  const cat = categoryById(categoryId);
  return `Anggaran ${cat ? cat.name : categoryId} diubah menjadi ${fmt(amount)}.`;
}
export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return 'Tujuan tidak ditemukan.';
  goal.saved = Math.min(goal.target, goal.saved + amount);
  saveState();
  return `${fmt(amount)} ditambahkan ke ${goal.name} — terkumpul ${fmt(goal.saved)} dari ${fmt(goal.target)}.`;
}
export function toggleBillPaid(billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return 'Tagihan tidak ditemukan.';
  bill.paid = !bill.paid;
  bill.paidDate = bill.paid ? state.month + '-26' : null;
  saveState();
  return bill.paid ? `${bill.name} ditandai lunas.` : `${bill.name} ditandai belum dibayar.`;
}
export function setMonth(month) {
  if (MONTHS.includes(month)) { state.month = month; saveState(); }
}
