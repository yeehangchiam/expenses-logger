import { useState } from 'react';
import { TABS } from '../constants';

const SIM_BUTTONS = [
  {
    type: 'tng',
    label: 'TNG RM 18.50',
    classes: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
  },
  {
    type: 'shopee',
    label: 'ShopeePay RM 45.00',
    classes: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100'
  },
  {
    type: 'dup',
    label: 'Duplicate RM 18.50',
    classes: 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
  },
  {
    type: 'jpy',
    label: 'JPY ¥3,200 Foreign',
    classes: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
  }
];

export default function Header({ activeTab, onTabChange, onSimulate }) {
  const [showSim, setShowSim] = useState(false);

  return (
    <header className="px-4 pt-5 pb-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm shadow-blue-600/30 font-bold text-sm">
            RM
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">QuickLog</h1>
            <p className="text-[11px] text-slate-500 leading-tight">iOS Shortcut Companion</p>
          </div>
        </div>
        <button
          id="toggleSimBtn"
          type="button"
          onClick={() => setShowSim((open) => !open)}
          className="text-[11px] font-semibold px-2.5 py-1.5 rounded-full bg-white/80 hover:bg-white text-blue-700 border border-blue-200/80 shadow-sm transition flex items-center gap-1"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Simulate
        </button>
      </div>

      {showSim && (
        <div
          id="simBar"
          className="mb-3 p-2.5 rounded-2xl bg-white/75 backdrop-blur-sm border border-blue-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Simulate iOS Notification Payload
            </span>
            <button
              id="closeSimBtn"
              type="button"
              onClick={() => setShowSim(false)}
              className="text-[10px] text-slate-400 hover:text-slate-600"
            >
              Hide
            </button>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {SIM_BUTTONS.map((button) => (
              <button
                key={button.type}
                type="button"
                onClick={() => onSimulate(button.type)}
                className={`shrink-0 text-[11px] font-medium px-2.5 py-1.5 rounded-xl border transition ${button.classes}`}
              >
                {button.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <nav className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-blue-100/70 backdrop-blur-sm border border-white/60">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-tab={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={
              activeTab === tab.id
                ? 'py-2 px-1 rounded-xl text-[11px] font-semibold bg-white text-blue-700 shadow-sm transition'
                : 'py-2 px-1 rounded-xl text-[11px] font-semibold text-slate-600 hover:text-slate-900 transition'
            }
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
