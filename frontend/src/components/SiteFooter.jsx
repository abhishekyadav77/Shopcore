import { Link } from "react-router-dom";

export default function SiteFooter({ signedIn }) {
  return (
    <footer className="site-footer">
      <div className="page-width">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="site-brand"><span className="brand-mark" aria-hidden="true" />ShopCore</Link>
            <p>Books, home goods, fashion, and tech.</p>
          </div>
          <nav aria-label="Shop links">
            <h2>Shop</h2>
            <ul>
              <li><Link to="/products">All products</Link></li>
              <li><Link to="/wishlist">Wishlist</Link></li>
              <li><Link to="/cart">Cart</Link></li>
            </ul>
          </nav>
          <nav aria-label="Account links">
            <h2>Account</h2>
            <ul>
              <li><Link to="/account">Your account</Link></li>
              <li><Link to="/orders">Order history</Link></li>
              {!signedIn && <li><Link to="/register">Create an account</Link></li>}
            </ul>
          </nav>
        </div>
        <div className="footer-bottom">
          <small>© {new Date().getFullYear()} ShopCore</small>
          <a href="#site-top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
