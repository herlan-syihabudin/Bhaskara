
export default function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur-md sm:px-8">
      <div>
        <p className="text-xs text-slate-400">
          PT Bhaskara Buana Mulya
        </p>
        <h1 className="text-sm font-semibold text-slate-800">
          Management Workspace
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 md:flex">
          <span className="text-xs text-slate-400">
            Search workspace...
          </span>
          <span className="ml-8 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
            ⌘ K
          </span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
        >
          <span aria-hidden="true">♧</span>
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </button>

        <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800">
            BB
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-800">
              Administrator
            </p>
            <p className="text-[11px] text-slate-400">
              Management
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
