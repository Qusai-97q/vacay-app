import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/AuthContext";
import { User } from "lucide-react";
import Logo from "./Logo";

export default function Navbar({ transparent = false }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <header
      className={`absolute top-0 left-0 right-0 z-30 ${transparent ? "" : "bg-white shadow-soft"}`}
    >
      <div className="max-w-full mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/">
          <Logo />
        </Link>
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 bg-tan/90 text-white px-4 py-2 rounded-md">
              <User size={16} />
              <span className="font-medium">{user.name}</span>
              {user.role === "system_admin" && (
                <button
                  onClick={() => nav("/admin")}
                  className="text-xs bg-white/20 px-2 py-0.5 rounded"
                >
                  Admin
                </button>
              )}
              {user.role === "hotel_admin" && (
                <button
                  onClick={() => nav("/hotel-admin")}
                  className="text-xs bg-white/20 px-2 py-0.5 rounded"
                >
                  Hotel
                </button>
              )}
              {user.role === "guest" && (
                <button
                  onClick={() => nav("/profile")}
                  className="text-xs bg-white/20 px-2 py-0.5 rounded"
                >
                  Profile
                </button>
              )}
              <button
                onClick={() => {
                  logout();
                  nav("/");
                }}
                className="text-xs bg-white/20 px-2 py-0.5 rounded"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-2 bg-tan text-white px-4 py-2 rounded-md font-medium hover:bg-tan/90"
            >
              <User size={16} /> Login / Sign-up
            </Link>
          )}
        </div>
      </div>
      <nav className="max-w-7xl mx-auto px-6 pb-4 flex justify-center -mt-4">
        <div className="bg-tan-light/95 backdrop-blur-sm rounded-md flex items-center pr-0 overflow-hidden shadow-soft">
          {[
            { to: "/", label: "Home" },
            { to: "/explore", label: "Top Destinations" },
            { to: "/deals", label: "Deals" },
            { to: "/about", label: "About" },
            { to: "/contact", label: "Contact" },
          ].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `px-6 py-3 font-display italic text-lg transition ${
                  isActive ? "text-navy" : "text-white hover:text-navy"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/explore"
            className="bg-navy text-white px-8 py-3 font-display italic text-lg hover:bg-navy-dark"
          >
            Book Now
          </Link>
        </div>
      </nav>
    </header>
  );
}
