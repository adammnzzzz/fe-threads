import { Link, useLocation } from "react-router-dom";
import "./Navbar.css"; // We'll create this to modularize specific styles

/**
 * Komponen Navbar
 * Digunakan sebagai navigasi utama pada Dashboard, Profile, dll.
 * @param {Object} props
 * @param {Function} props.onLogout Fungsi untuk menjalankan proses logout
 * @param {Object} props.user Data user saat ini
 */
const Navbar = ({ onLogout, user }) => {
  const location = useLocation();

  return (
    <nav className="navbar glass">
      <div className="navbar-container">
        <div className="navbar-logo">
          <h2>Digidaw</h2>
        </div>

        <ul className="navbar-links">
          <li>
            <Link
              to="/dashboard"
              className={location.pathname === "/dashboard" ? "active" : ""}
            >
              Beranda
            </Link>
          </li>
          <li>
            <Link
              to="/profile"
              className={location.pathname === "/profile" ? "active" : ""}
            >
              Profil
            </Link>
          </li>
        </ul>

        <div className="navbar-actions">
          {user && (
            <div className="user-info">
              {user.avatar ? (
                <img src={user.avatar} alt="Avatar" className="nav-avatar" />
              ) : (
                <div className="nav-avatar text-avatar">
                  {user.username?.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="navbar-username">@{user.username}</span>
            </div>
          )}
          <button className="btn-danger btn-logout" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
