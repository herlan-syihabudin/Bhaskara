import { Bell, Search } from "lucide-react";
import Link from "next/link";

type HeaderProps = {
  user?: { name: string; role: string; initials: string };
  hasUnreadNotifications?: boolean;
};

const DEFAULT_USER = {
  name: "Administrator",
  role: "Management",
  initials: "BB",
};

export default function Header({
  user = DEFAULT_USER,
  hasUnreadNotifications = false,
}: HeaderProps) {
  return (
    <header className="flex min-h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 backdrop-blur-md sm:px-8 lg:sticky lg:top-0 lg:z-20">
      {/* ... isi header ... */}
    </header>
  );
}
