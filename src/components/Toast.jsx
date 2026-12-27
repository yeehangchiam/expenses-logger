export default function Toast({ message }) {
  return (
    <div
      id="toast"
      className="fixed sm:absolute bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2 whitespace-nowrap animate-toast"
    >
      <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
      <span id="toastText">{message}</span>
    </div>
  );
}
