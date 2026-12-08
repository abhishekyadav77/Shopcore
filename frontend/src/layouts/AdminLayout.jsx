import { Suspense, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../store/authSlice";
import ThemeToggle from "../components/ThemeToggle";
import LoadingSkeleton from "../components/LoadingSkeleton";

const sections = [
  ["products", "Products"],
  ["categories", "Categories"],
  ["coupons", "Coupons"],
  ["orders", "Orders"],
  ["reviews", "Reviews"],
  ["customers", "Customers"],
  ["change-password", "Change password"],
];

export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [signOut, setSignOut] = useState({ pending: false, error: "" });
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    setSignOut({ pending: true, error: "" });
    try {
      await dispatch(logout()).unwrap();
      navigate("/login", { replace: true });
    } catch (err) {
      setSignOut({ pending: false, error: err.message || "Could not log out. Please try again." });
    }
  }

  return (
    <div className="admin-shell">
      <a href="#admin-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:top-2 focus:left-2 button">
        Skip to content
      </a>
      <aside className="admin-sidebar" data-menu-open={menuOpen} onKeyDown={(event) => {
        if (event.key === "Escape" && menuOpen) {
          closeMenu();
          menuButton.current?.focus();
        }
      }}>
        <div className="admin-header">
          <Link to="/" className="site-brand admin-brand" aria-label="ShopCore storefront home">
            <span className="brand-mark" aria-hidden="true" />ShopCore <small>Admin</small>
          </Link>
          <button ref={menuButton} type="button" className="admin-menu-toggle nav-link"
            aria-controls="admin-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            Menu <span aria-hidden="true">{menuOpen ? "−" : "+"}</span>
          </button>
        </div>
        <nav id="admin-navigation" className="admin-nav" aria-label="Admin">
          <Link to="/" className="nav-link" onClick={closeMenu}>Storefront home</Link>
          <NavLink to="/admin" end className="nav-link" onClick={closeMenu}>Dashboard</NavLink>
          {sections.map(([path, label]) => (
            <NavLink key={path} to={`/admin/${path}`} className="nav-link" onClick={closeMenu}>{label}</NavLink>
          ))}
          <div className="admin-actions">
            <button type="button" onClick={handleLogout} disabled={signOut.pending} className="nav-link disabled:opacity-50">
              {signOut.pending ? "Logging out…" : "Log out"}
            </button>
            <ThemeToggle />
          </div>
        </nav>
        {signOut.error && <p role="alert" className="mt-2 text-sm text-red-700">{signOut.error}</p>}
      </aside>
      <main id="admin-content" tabIndex={-1} className="admin-content">
        <Suspense fallback={<LoadingSkeleton label="Loading admin page…" className="surface panel" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
