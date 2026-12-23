// components/dashboard/Header.tsx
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
  // ... rest
}
