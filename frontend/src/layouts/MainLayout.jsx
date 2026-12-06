import { useState } from "react";
import { Link, NavLink, Outlet, useMatch, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import SearchBar from "../components/SearchBar";
import CartIcon from "../components/CartIcon";
import WishlistIcon from "../components/WishlistIcon";

export default function MainLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const inCategory = Boolean(useMatch("/category/:slug"));
  const { user } = useSelector((state) => state.auth);
  const [signOut, setSignOut] = useState({ pending: false, error: "" });

  async function handleLogout() {
    setSignOut({ pending: true, error: "" });
    try {
      await dispatch(logout()).unwrap();
      setSignOut({ pending: false, error: "" });
      navigate("/");
    } catch (err) {
      setSignOut({ pending: false, error: err.message || "Could not log out. Please try again." });
    }
  }

  return (
    <div className="site-shell">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:top-2 focus:left-2 button">
        Skip to content
      </a>
      <header className="site-header">
        <div className="page-width">
          <div className="site-header-top">
            <Link to="/" className="site-brand">ShopCore</Link>
            <SearchBar className="site-search" />
          </div>
          <nav className="site-nav" aria-label="Storefront">
            <NavLink to="/" end className="nav-link">Home</NavLink>
            <NavLink to="/products" data-section-active={inCategory || undefined} className="nav-link">Products</NavLink>
            <WishlistIcon />
            <CartIcon />
            {user ? (
              <>
                <NavLink to="/orders" className="nav-link">Orders</NavLink>
                <NavLink to="/account" className="nav-link">Account</NavLink>
                {user.role === "admin" && <NavLink to="/admin" className="nav-link">Admin</NavLink>}
                <button type="button" onClick={handleLogout} disabled={signOut.pending} className="nav-link disabled:opacity-50">
                  {signOut.pending ? "Logging out…" : "Log out"}
                </button>
              </>
            ) : <NavLink to="/login" className="nav-link">Log in</NavLink>}
          </nav>
          {signOut.error && <p role="alert" className="mb-3 text-sm text-red-700">{signOut.error}</p>}
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="site-main page-width">
        <Outlet />
      </main>

      <footer className="site-footer">© {new Date().getFullYear()} ShopCore</footer>
    </div>
  );
}
