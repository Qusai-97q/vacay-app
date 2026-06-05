import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/AuthContext";
import Logo from "../components/Logo";
import {
  LayoutDashboard,
  Hotel,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Bed,
  CalendarCheck,
  UserCircle,
  FileBarChart,
} from "lucide-react";

export default function AdminLayout({ variant = "system" }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const systemLinks = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/hotels", label: "Hotel Verification", icon: Hotel },
    { to: "/admin/users", label: "User Management", icon: Users },
    { to: "/admin/analytics", label: "Platform Analytics", icon: BarChart3 },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ];

  const hotelLinks = [
    {
      to: "/hotel-admin",
      label: "Dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: "/hotel-admin/reservations",
      label: "Reservations",
      icon: CalendarCheck,
    },
    { to: "/hotel-admin/rooms", label: "Rooms", icon: Bed },
    { to: "/hotel-admin/guests", label: "Guests", icon: UserCircle },
    {
      to: "/hotel-admin/reports",
      label: "Reports & Analytics",
      icon: FileBarChart,
    },
    { to: "/hotel-admin/settings", label: "Settings", icon: Settings },
  ];

  const links = variant === "hotel" ? hotelLinks : systemLinks;
  const initials = (user?.name || "A")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-[#e5e5e5]">
      <aside className="w-64 bg-[#293142] text-white flex flex-col">
        <div className="p-5">
          <Logo />
          <p className="text-xs text-white/60 mt-1">
            {variant === "hotel" ? "Hotel Admin" : "System Admin"}
          </p>
        </div>

        <nav className="flex-1 py-4">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 text-sm transition ${
                  isActive
                    ? "bg-[#5b4a3f] text-white font-medium"
                    : "text-white/60 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <l.icon size={16} />
              {l.label}
            </NavLink>
          ))}

          <button
            onClick={() => {
              logout();
              nav("/");
            }}
            className="w-full flex items-center gap-3 px-5 py-3 text-sm text-white/60 hover:bg-white/10 hover:text-white"
          >
            <LogOut size={16} />
            Logout
          </button>
        </nav>

        <div className="p-4 mt-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-tan text-white rounded-full flex items-center justify-center text-xs font-semibold">
            {initials}
          </div>
          <div>
            <div className="text-sm font-semibold text-white">{user?.name}</div>
            <div className="text-xs text-white/50">
              {variant === "hotel" ? "Hotel Admin" : "Platform Admin"}
            </div>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
