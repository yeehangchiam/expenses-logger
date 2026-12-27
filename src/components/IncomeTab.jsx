import { useState } from 'react';
import { INCOME_SOURCES } from '../constants';
import { formatRM } from '../lib/format';

export default function IncomeTab({ incomes, onAddIncome, onDeleteIncome }) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState(INCOME_SOURCES[0]);

  const total = incomes.reduce((sum, item) => sum + item.amount, 0);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();
    const parsed = parseFloat(amount);
    if (!trimmed || !Number.isFinite(parsed) || parsed <= 0) return;

    onAddIncome({ title: trimmed, amount: parsed, source });
    setTitle('');
    setAmount('');
    setSource(INCOME_SOURCES[0]);
  }

  return (
    <section id="tab-income" className="space-y-3.5">
      <div className="bg-white/95 rounded-3xl p-4 shadow-sm border border-white space-y-3">
        <h2 className="text-base font-bold text-slate-900">Record Income</h2>
        <form id="incomeForm" onSubmit={handleSubmit} className="space-y-2.5">
          <div>
            <label htmlFor="incomeTitle" className="block text-xs font-semibold text-slate-600 mb-1">
              Description
            </label>
            <input
              id="incomeTitle"
              type="text"
              required
              placeholder="e.g., Salary, Refund, Allowance"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-blue-500 transition"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="incomeAmount" className="block text-xs font-semibold text-slate-600 mb-1">
                Amount (RM)
              </label>
              <input
                id="incomeAmount"
                type="number"
                step="0.01"
                min="0.01"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
              />
            </div>
            <div>
              <label htmlFor="incomeSource" className="block text-xs font-semibold text-slate-600 mb-1">
                Source
              </label>
              <select
                id="incomeSource"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-blue-500 transition"
              >
                {INCOME_SOURCES.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm shadow-blue-600/20 transition"
          >
            + Add Income
          </button>
        </form>
      </div>

      <div className="bg-white/95 rounded-3xl p-4 shadow-sm border border-white space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recorded Income</h3>
          <span
            id="incomeTotalBadge"
            className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full"
          >
            {formatRM(total)}
          </span>
        </div>
        <div id="incomeList" className="space-y-2">
          {incomes.length === 0 ? (
            <p className="text-xs text-slate-400">No income recorded yet.</p>
          ) : (
            incomes.map((income) => (
              <div
                key={income.id}
                className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-100"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate">{income.title}</p>
                  <p className="text-[10px] text-slate-500">
                    {income.source} · {income.ts}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-extrabold text-emerald-600">
                    +{formatRM(income.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteIncome(income.id)}
                    className="p-1 text-slate-300 hover:text-red-500 transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
