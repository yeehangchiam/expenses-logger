import { useState } from 'react';
import { formatRM } from '../lib/format';

export default function SubscriptionsTab({ subs, onAddSub, onToggleSub, onDeleteSub }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');

  const activeTotal = subs
    .filter((sub) => sub.active)
    .reduce((sum, sub) => sum + sub.amount, 0);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    const parsed = parseFloat(amount);
    if (!trimmed || !Number.isFinite(parsed) || parsed <= 0) return;

    onAddSub({ name: trimmed, amount: parsed });
    setName('');
    setAmount('');
  }

  return (
    <section id="tab-subs" className="space-y-3.5">
      <div className="bg-white/95 rounded-3xl p-4 shadow-sm border border-white flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500">Active Monthly Total</p>
          <h2 id="subsTotal" className="text-2xl font-extrabold text-slate-900 mt-0.5">
            {formatRM(activeTotal)}
          </h2>
        </div>
        <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        </div>
      </div>

      <div className="bg-white/95 rounded-3xl p-4 shadow-sm border border-white">
        <form id="subForm" onSubmit={handleSubmit} className="flex gap-2">
          <input
            id="subName"
            type="text"
            required
            placeholder="Service name (e.g., iCloud+)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs outline-none focus:bg-white focus:border-blue-500"
          />
          <input
            id="subAmount"
            type="number"
            step="0.01"
            min="0.01"
            required
            placeholder="RM"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-20 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold outline-none focus:bg-white focus:border-blue-500"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shrink-0 transition"
          >
            Add
          </button>
        </form>
      </div>

      <div className="bg-white/95 rounded-3xl p-4 shadow-sm border border-white space-y-2">
        <h3 className="text-sm font-bold text-slate-900 mb-2">Recurring Bills</h3>
        <div id="subsList" className="space-y-2">
          {subs.map((sub) => (
            <div
              key={sub.id}
              className={`flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-100 ${sub.active ? '' : 'opacity-55'}`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{sub.name}</p>
                <p className="text-[11px] font-semibold text-blue-700">
                  {formatRM(sub.amount)} / month
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleSub(sub.id)}
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition ${
                    sub.active
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-500 border-slate-300'
                  }`}
                >
                  {sub.active ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSub(sub.id)}
                  className="p-1 text-slate-300 hover:text-red-500 transition"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
