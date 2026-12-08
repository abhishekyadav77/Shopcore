import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useMatch, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/authSlice";
import SearchBar from "../components/SearchBar";
import CartIcon from "../components/CartIcon";
import WishlistIcon from "../components/WishlistIcon";
import ThemeToggle from "../components/ThemeToggle";
import SiteFooter from "../components/SiteFooter";

export default function MainLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const searchText = pathname === "/products" ? new URLSearchParams(search).get("search") ?? "" : "";
  const inCategory = Boolean(useMatch("/category/:slug"));
  const inAccount = useMatch("/account");
  const inOrders = useMatch("/orders/*");
  const { user } = useSelector((state) => state.auth);
  const accountName = user?.name?.trim() || "Account";
  const [signOut, setSignOut] = useState({ pending: false, error: "" });
  const accountMenu = useRef(null);

  function closeMenu() {
    if (accountMenu.current) accountMenu.current.open = false;
  }

  useEffect(() => {
    function dismissOutside(event) {
      const menu = accountMenu.current;
      if (menu?.open && !menu.contains(event.target)) menu.open = false;
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, []);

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
      <header id="site-top" className="site-header">
        <div className="site-header-inner page-width">
          <Link to="/" className="site-brand"><span className="brand-mark" aria-hidden="true" />ShopCore</Link>
          <nav className="site-nav site-primary-nav" aria-label="Storefront">
            <NavLink to="/" end className="nav-link">Home</NavLink>
            <NavLink to="/products" data-section-active={inCategory || undefined} className="nav-link">Products</NavLink>
          </nav>
          <SearchBar key={pathname + search} initialQuery={searchText} className="site-search" />
          <nav className="site-nav site-actions" aria-label="Shopping">
            <WishlistIcon />
            <CartIcon />
          </nav>
          <div className="site-account">
            {user ? (
              <details ref={accountMenu} className="account-menu" onKeyDown={(event) => {
                if (event.key === "Escape") {
                  closeMenu();
                  event.currentTarget.querySelector("summary")?.focus();
                }
              }}>
                <summary className="nav-link account-trigger" data-section-active={Boolean(inAccount || inOrders) || undefined}>
                  <span className="account-name" title={accountName}>{accountName}</span>
                  <span className="account-chevron" aria-hidden="true">⌄</span>
                </summary>
                <div className="account-links surface">
                  <NavLink to="/account" className="nav-link" onClick={closeMenu}>Your account</NavLink>
                  <NavLink to="/orders" className="nav-link" onClick={closeMenu}>Your orders</NavLink>
                  {user.role === "admin" && <NavLink to="/admin" className="nav-link" onClick={closeMenu}>Admin dashboard</NavLink>}
                  <button type="button" onClick={handleLogout} disabled={signOut.pending} className="nav-link disabled:opacity-50">
                    {signOut.pending ? "Logging out…" : "Log out"}
                  </button>
                  {signOut.error && <p role="alert" className="p-2 text-sm text-red-700">{signOut.error}</p>}
                </div>
              </details>
            ) : <NavLink to="/login" className="nav-link login-link">Log in</NavLink>}
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="site-main page-width">
        <Outlet />
      </main>

      <SiteFooter />
    </div>
  );
}
