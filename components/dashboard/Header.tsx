import { Bell, Search } from "lucide-react";
import Link from "next/link";

type HeaderProps = {
  user: { name: string; role: string; initials: string };
  hasUnreadNotifications?: boolean;
};

export default function Header({
  user,
  hasUnreadNotifications = false,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 backdrop-blur-md sm:px-8">
      <div className="min-w-0">
        <p className="text-xs text-slate-500">PT Bhaskara Buana Mulya</p>
        <p className="truncate text-sm font-semibold text-slate-800">
          Management Workspace
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="hidden min-w-[220px] items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left transition-colors hover:bg-slate-100 md:flex"
          aria-label="Search workspace"
        >
          <span className="flex items-center gap-2 text-xs text-slate-500">
            <Search className="h-4 w-4" aria-hidden="true" />
            Search workspace...
          </span>
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
            ⌘ K
          </kbd>
        </button>

        <Link
          href="/dashboard/notifications"
          aria-label={
            hasUnreadNotifications
              ? "Notifications (unread)"
              : "Notifications"
          }
          className="relative rounded-lg border border-slate-200 p-2.5 text-slate-600 transition-colors hover:bg-slate-50 min-h-11 min-w-11 inline-flex items-center justify-center"
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {hasUnreadNotifications && (
            <span
              className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"
              aria-hidden="true"
            />
          )}
        </Link>

        <Link
          href="/dashboard/profile"
          className="flex items-center gap-2 border-l border-slate-200 pl-3"
        >
          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-800"
            aria-hidden="true"
          >
            {user.initials}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-800">{user.name}</p>
            <p className="text-[11px] text-slate-500">{user.role}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
