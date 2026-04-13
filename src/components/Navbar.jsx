import { Link, useLocation } from "react-router-dom";
import { Home, User, LogOut } from "lucide-react";

const Navbar = ({ onLogout, user }) => {
  const location = useLocation();

  const navLinks = [
    { path: "/dashboard", icon: Home, label: "Beranda" },
    { path: "/profile", icon: User, label: "Profil" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="text-base font-semibold text-gray-900 tracking-tight hover:opacity-70 transition-opacity">
          ThreadsClone
        </Link>

        {/* Center Links */}
        <div className="flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
            return (
              <Link
                key={link.path}
                to={link.path}
                title={link.label}
                className={`p-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-gray-100 text-gray-900"
                    : "text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                }`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
              </Link>
            );
          })}
        </div>

        {/* User & Logout */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-xs font-bold overflow-hidden text-gray-700">
                {user.avatar ? (
                  <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  user.username?.charAt(0).toUpperCase()
                )}
              </div>
              <span className="text-sm text-gray-500 font-medium">@{user.username}</span>
            </div>
          )}

          <button
            onClick={onLogout}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
            title="Keluar"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
